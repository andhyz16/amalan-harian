import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Github,
  Moon,
  RefreshCw,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { ChecklistView } from './components/ChecklistView';
import { GitHubSyncView } from './components/GitHubSyncView';
import { ManageView } from './components/ManageView';
import { StatsView } from './components/StatsView';
import { DEFAULT_AMALAN_ITEMS } from './data/defaults';
import {
  AmalanItem,
  AppData,
  EntryValue,
  GitHubSyncConfig,
  SyncStatus,
  TabId,
} from './types';
import { getTodayKey } from './utils/dates';
import {
  createSyncGist,
  findExistingSyncGist,
  pullDataFromGist,
  pushDataToGist,
  verifyGitHubToken,
} from './utils/githubSync';
import { computeStreaks } from './utils/metrics';
import {
  createInitialAppData,
  generateDemoData,
  loadAppData,
  loadGitHubConfig,
  loadTheme,
  mergeAppData,
  saveAppData,
  saveGitHubConfig,
  saveTheme,
  validateImportedData,
} from './utils/storage';

const NAV_ITEMS: { id: TabId; label: string; icon: React.FC<{ size?: number }> }[] = [
  { id: 'today', label: 'Hari Ini', icon: ClipboardCheck },
  { id: 'stats', label: 'Statistik', icon: BarChart3 },
  { id: 'manage', label: 'Amalan', icon: SlidersHorizontal },
  { id: 'github', label: 'GitHub', icon: Github },
];

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayKey);
  const [data, setData] = useState<AppData>(loadAppData);
  const [theme, setTheme] = useState<'light' | 'dark'>(loadTheme);
  const [ghConfig, setGhConfig] = useState<GitHubSyncConfig>(loadGitHubConfig);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [syncError, setSyncError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; isError?: boolean } | null>(null);

  const autoSyncTimerRef = useRef<number | null>(null);
  const skipNextAutoSyncRef = useRef(false);

  const showToast = useCallback((message: string, isError = false) => {
    setToast({ message, isError });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Apply & save theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  // Persist app data locally
  useEffect(() => {
    saveAppData(data);
  }, [data]);

  // Persist GitHub config locally
  useEffect(() => {
    saveGitHubConfig(ghConfig);
  }, [ghConfig]);

  // Debounced auto-sync when enabled
  useEffect(() => {
    if (!ghConfig.autoSync || !ghConfig.token || !ghConfig.gistId) return;
    if (skipNextAutoSyncRef.current) {
      skipNextAutoSyncRef.current = false;
      return;
    }

    if (autoSyncTimerRef.current) {
      window.clearTimeout(autoSyncTimerRef.current);
    }

    autoSyncTimerRef.current = window.setTimeout(async () => {
      try {
        setSyncStatus('syncing');
        setSyncError(null);
        await pushDataToGist(ghConfig.token, ghConfig.gistId, data);
        setGhConfig((prev) => ({ ...prev, lastSyncedAt: new Date().toISOString() }));
        setSyncStatus('success');
      } catch (err) {
        setSyncStatus('error');
        setSyncError(err instanceof Error ? err.message : 'Gagal auto-sync ke GitHub.');
      }
    }, 2200);

    return () => {
      if (autoSyncTimerRef.current) {
        window.clearTimeout(autoSyncTimerRef.current);
      }
    };
  }, [data, ghConfig.autoSync, ghConfig.token, ghConfig.gistId]);

  const streak = useMemo(() => computeStreaks(data, getTodayKey()), [data]);

  const handleUpdateEntry = useCallback((dateKey: string, itemId: string, value: EntryValue) => {
    const now = new Date().toISOString();
    setData((prev) => {
      const existing = prev.records[dateKey] ?? {
        date: dateKey,
        entries: {},
        updatedAt: now,
      };
      return {
        ...prev,
        updatedAt: now,
        records: {
          ...prev.records,
          [dateKey]: {
            ...existing,
            entries: {
              ...existing.entries,
              [itemId]: value,
            },
            updatedAt: now,
          },
        },
      };
    });
  }, []);

  const handleUpdateNote = useCallback((dateKey: string, note: string) => {
    const now = new Date().toISOString();
    setData((prev) => {
      const existing = prev.records[dateKey] ?? {
        date: dateKey,
        entries: {},
        updatedAt: now,
      };
      return {
        ...prev,
        updatedAt: now,
        records: {
          ...prev.records,
          [dateKey]: {
            ...existing,
            note,
            updatedAt: now,
          },
        },
      };
    });
  }, []);

  const handleAddItem = useCallback(
    (item: AmalanItem) => {
      setData((prev) => ({
        ...prev,
        items: [...prev.items, item],
        updatedAt: new Date().toISOString(),
      }));
      showToast(`Amalan "${item.name}" ditambahkan.`);
    },
    [showToast]
  );

  const handleToggleItem = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === id ? { ...item, active: !item.active } : item
      ),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const handleUpdateTarget = useCallback((id: string, target: number) => {
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, target } : item)),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const handleDeleteItem = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        items: prev.items.filter((item) => item.id !== id),
        updatedAt: new Date().toISOString(),
      }));
      showToast('Amalan custom dihapus.');
    },
    [showToast]
  );

  const handleResetDefaults = useCallback(() => {
    setData((prev) => ({
      ...prev,
      items: DEFAULT_AMALAN_ITEMS.map((item) => ({ ...item })),
      updatedAt: new Date().toISOString(),
    }));
    showToast('Daftar amalan dikembalikan ke setelan bawaan.');
  }, [showToast]);

  const handleChangeThreshold = useCallback((threshold: number) => {
    setData((prev) => ({
      ...prev,
      streakThreshold: threshold,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  // GitHub sync handlers
  const handleConnectGitHub = useCallback(
    async (token: string, providedGistId: string) => {
      setSyncStatus('syncing');
      setSyncError(null);
      try {
        const user = await verifyGitHubToken(token);
        let gistId = providedGistId;
        let gistUrl = '';
        let nextData = data;

        if (gistId) {
          const pulled = await pullDataFromGist(token, gistId);
          gistUrl = pulled.gistUrl;
          nextData = mergeAppData(data, pulled.data);
          await pushDataToGist(token, gistId, nextData);
        } else {
          const existing = await findExistingSyncGist(token);
          if (existing) {
            gistId = existing.id;
            const pulled = await pullDataFromGist(token, gistId);
            gistUrl = pulled.gistUrl;
            nextData = mergeAppData(data, pulled.data);
            await pushDataToGist(token, gistId, nextData);
          } else {
            const created = await createSyncGist(token, data);
            gistId = created.id;
            gistUrl = created.html_url;
          }
        }

        skipNextAutoSyncRef.current = true;
        setData(nextData);
        setGhConfig({
          token,
          gistId,
          gistUrl,
          username: user.login,
          autoSync: true,
          lastSyncedAt: new Date().toISOString(),
        });
        setSyncStatus('success');
        showToast(`Terhubung ke GitHub (@${user.login}) dan tersinkron.`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Gagal terhubung ke GitHub.';
        setSyncStatus('error');
        setSyncError(msg);
        showToast(msg, true);
      }
    },
    [data, showToast]
  );

  const handleSyncNow = useCallback(async () => {
    if (!ghConfig.token || !ghConfig.gistId) return;
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      const pulled = await pullDataFromGist(ghConfig.token, ghConfig.gistId);
      const merged = mergeAppData(data, pulled.data);
      const updated = await pushDataToGist(ghConfig.token, ghConfig.gistId, merged);
      skipNextAutoSyncRef.current = true;
      setData(merged);
      setGhConfig((prev) => ({
        ...prev,
        gistUrl: updated.html_url,
        lastSyncedAt: new Date().toISOString(),
      }));
      setSyncStatus('success');
      showToast('Data berhasil digabungkan & disinkronkan ke GitHub.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sinkronisasi gagal.';
      setSyncStatus('error');
      setSyncError(msg);
      showToast(msg, true);
    }
  }, [data, ghConfig.token, ghConfig.gistId, showToast]);

  const handlePullOnly = useCallback(async () => {
    if (!ghConfig.token || !ghConfig.gistId) return;
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      const pulled = await pullDataFromGist(ghConfig.token, ghConfig.gistId);
      skipNextAutoSyncRef.current = true;
      setData(pulled.data);
      setGhConfig((prev) => ({
        ...prev,
        gistUrl: pulled.gistUrl,
        lastSyncedAt: new Date().toISOString(),
      }));
      setSyncStatus('success');
      showToast('Data terbaru berhasil diambil dari GitHub.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal mengambil data.';
      setSyncStatus('error');
      setSyncError(msg);
      showToast(msg, true);
    }
  }, [ghConfig.token, ghConfig.gistId, showToast]);

  const handleDisconnect = useCallback(() => {
    setGhConfig({ token: '', gistId: '', autoSync: false, lastSyncedAt: null });
    setSyncStatus('idle');
    setSyncError(null);
    showToast('Koneksi GitHub diputuskan dari perangkat ini.');
  }, [showToast]);

  const handleExportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `istiqamah-backup-${getTodayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('File backup JSON berhasil diunduh.');
  }, [data, showToast]);

  const handleImportJson = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = validateImportedData(JSON.parse(String(reader.result)));
          if (!parsed) {
            showToast('Format file JSON tidak sesuai.', true);
            return;
          }
          setData((prev) => mergeAppData(prev, parsed));
          showToast('Data backup berhasil diimpor & digabungkan.');
        } catch {
          showToast('Gagal membaca file JSON.', true);
        }
      };
      reader.readAsText(file);
    },
    [showToast]
  );

  const handleLoadDemoData = useCallback(() => {
    setData(generateDemoData(DEFAULT_AMALAN_ITEMS));
    showToast('Data contoh 70 hari dimuat. Buka tab Statistik untuk melihat heatmap!');
  }, [showToast]);

  const handleClearAllData = useCallback(() => {
    setData(createInitialAppData());
    showToast('Seluruh catatan lokal telah direset.');
  }, [showToast]);

  const isConnected = Boolean(ghConfig.token && ghConfig.gistId);

  return (
    <div className="app-shell">
      {/* Top Bar */}
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <Moon size={20} fill="currentColor" />
            </div>
            <div>
              <div className="brand-title">Istiqamah</div>
              <div className="brand-sub">Checklist Amalan Harian</div>
            </div>
          </div>

          <nav className="desktop-nav" aria-label="Navigasi utama">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className={`nav-btn ${activeTab === id ? 'active' : ''}`}
                onClick={() => setActiveTab(id)}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </nav>

          <div className="topbar-actions">
            <button
              type="button"
              className={`sync-pill ${
                syncStatus === 'error' ? 'error' : isConnected ? 'connected' : ''
              }`}
              onClick={() => (isConnected ? handleSyncNow() : setActiveTab('github'))}
              title={isConnected ? 'Klik untuk sinkronkan ke GitHub' : 'Hubungkan ke GitHub'}
            >
              {syncStatus === 'syncing' ? (
                <RefreshCw size={14} className="spin" />
              ) : (
                <Github size={14} />
              )}
              <span>
                {syncStatus === 'syncing'
                  ? 'Sync...'
                  : isConnected
                  ? ghConfig.username
                    ? `@${ghConfig.username}`
                    : 'Tersinkron'
                  : 'Sync GitHub'}
              </span>
            </button>

            <button
              type="button"
              className="icon-btn"
              aria-label="Ubah tema terang atau gelap"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            >
              {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="main-container">
        {activeTab === 'today' && (
          <ChecklistView
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            items={data.items}
            record={data.records[selectedDate]}
            streak={streak}
            onUpdateEntry={handleUpdateEntry}
            onUpdateNote={handleUpdateNote}
          />
        )}

        {activeTab === 'stats' && (
          <StatsView
            data={data}
            onJumpToDate={(dateKey) => {
              setSelectedDate(dateKey);
              setActiveTab('today');
            }}
            onChangeThreshold={handleChangeThreshold}
          />
        )}

        {activeTab === 'manage' && (
          <ManageView
            items={data.items}
            onAddItem={handleAddItem}
            onToggleItem={handleToggleItem}
            onUpdateTarget={handleUpdateTarget}
            onDeleteItem={handleDeleteItem}
            onResetDefaults={handleResetDefaults}
          />
        )}

        {activeTab === 'github' && (
          <GitHubSyncView
            config={ghConfig}
            syncStatus={syncStatus}
            syncError={syncError}
            data={data}
            onConnect={handleConnectGitHub}
            onSyncNow={handleSyncNow}
            onPullOnly={handlePullOnly}
            onToggleAutoSync={(enabled) =>
              setGhConfig((prev) => ({ ...prev, autoSync: enabled }))
            }
            onDisconnect={handleDisconnect}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
            onLoadDemoData={handleLoadDemoData}
            onClearAllData={handleClearAllData}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-nav" aria-label="Navigasi bawah">
        <div className="mobile-nav-grid">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`mobile-nav-btn ${activeTab === id ? 'active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={19} />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div className={`toast ${toast.isError ? 'error' : ''}`} role="status">
          <CheckCircle2 size={16} />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
};
