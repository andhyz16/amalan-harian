import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Moon,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { ChecklistView } from './components/ChecklistView';
import { ManageView } from './components/ManageView';
import { StatsView } from './components/StatsView';
import { DEFAULT_AMALAN_ITEMS } from './data/defaults';
import { AmalanItem, AppData, EntryValue, TabId } from './types';
import { getTodayKey } from './utils/dates';
import { computeStreaks } from './utils/metrics';
import {
  createInitialAppData,
  loadAppData,
  loadTheme,
  mergeAppData,
  saveAppData,
  saveTheme,
  validateImportedData,
} from './utils/storage';

const NAV_ITEMS: { id: TabId; label: string; icon: React.FC<{ size?: number }> }[] = [
  { id: 'today', label: 'Hari Ini', icon: ClipboardCheck },
  { id: 'stats', label: 'Statistik', icon: BarChart3 },
  { id: 'manage', label: 'Amalan', icon: SlidersHorizontal },
];

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayKey);
  const [data, setData] = useState<AppData>(loadAppData);
  const [theme, setTheme] = useState<'light' | 'dark'>(loadTheme);
  const [toast, setToast] = useState<{ message: string; isError?: boolean } | null>(null);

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

  const handleClearAllData = useCallback(() => {
    setData(createInitialAppData());
    showToast('Seluruh catatan lokal telah direset.');
  }, [showToast]);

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
            totalRecords={Object.keys(data.records).length}
            onAddItem={handleAddItem}
            onToggleItem={handleToggleItem}
            onUpdateTarget={handleUpdateTarget}
            onDeleteItem={handleDeleteItem}
            onResetDefaults={handleResetDefaults}
            onExportJson={handleExportJson}
            onImportJson={handleImportJson}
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
