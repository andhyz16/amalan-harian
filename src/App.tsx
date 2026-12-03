import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  BookHeart,
  BookOpen,
  BookText,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Menu,
  Moon,
  Palette,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { ChecklistView } from './components/ChecklistView';
import { DzikirView } from './components/DzikirView';
import { ManageView } from './components/ManageView';
import { QuranView } from './components/QuranView';
import { SholatView } from './components/SholatView';
import { StatsView } from './components/StatsView';
import { DEFAULT_AMALAN_ITEMS } from './data/defaults';
import { DzikirPeriod } from './data/dzikir';
import { AmalanItem, AppData, EntryValue, TabId, ThemeId } from './types';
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

const DESKTOP_NAV_ITEMS: { id: TabId; label: string; icon: React.FC<{ size?: number }> }[] = [
  { id: 'today', label: 'Hari Ini', icon: ClipboardCheck },
  { id: 'quran', label: 'Al-Qur’an', icon: BookOpen },
  { id: 'dzikir', label: 'Dzikir', icon: BookHeart },
  { id: 'sholat', label: 'Sholat', icon: BookText },
  { id: 'stats', label: 'Statistik', icon: BarChart3 },
  { id: 'manage', label: 'Pengaturan', icon: SlidersHorizontal },
];

interface MobileMenuItem {
  key: string;
  tab: TabId;
  dzikirMode?: DzikirPeriod;
  label: string;
  desc: string;
  icon: React.FC<{ size?: number }>;
}

const MOBILE_MENU_ITEMS: MobileMenuItem[] = [
  {
    key: 'today',
    tab: 'today',
    label: 'Hari Ini',
    desc: 'Checklist amalan harian',
    icon: ClipboardCheck,
  },
  {
    key: 'quran',
    tab: 'quran',
    label: 'Al-Qur’an 30 Juz',
    desc: '30 Juz & 114 Surah lengkap',
    icon: BookOpen,
  },
  {
    key: 'dzikir-pp',
    tab: 'dzikir',
    dzikirMode: new Date().getHours() >= 15 ? 'petang' : 'pagi',
    label: 'Dzikir Pagi & Petang',
    desc: 'Bacaan harian & penghitung',
    icon: BookHeart,
  },
  {
    key: 'dzikir-sholat',
    tab: 'dzikir',
    dzikirMode: 'sholat',
    label: 'Dzikir Setelah Sholat',
    desc: 'Bacaan ba’da sholat fardhu',
    icon: Sparkles,
  },
  {
    key: 'sholat',
    tab: 'sholat',
    label: 'Bacaan Sholat',
    desc: 'Tuntunan sesuai sunnah Nabi ﷺ',
    icon: BookText,
  },
  {
    key: 'stats',
    tab: 'stats',
    label: 'Statistik',
    desc: 'Kalender bulanan & heatmap',
    icon: BarChart3,
  },
  {
    key: 'manage',
    tab: 'manage',
    label: 'Pengaturan',
    desc: 'Tambah amalan opsional & backup',
    icon: SlidersHorizontal,
  },
];

const THEME_OPTIONS: { id: ThemeId; label: string; swatch: string; bgPreview: string }[] = [
  { id: 'emerald', label: 'Zamrud Cerah', swatch: '#0D8A65', bgPreview: '#F3FAF7' },
  { id: 'sky', label: 'Langit Pagi', swatch: '#1D6FD8', bgPreview: '#F2F8FF' },
  { id: 'warm', label: 'Krem Hangat', swatch: '#C47A1E', bgPreview: '#FDF9F1' },
  { id: 'rose', label: 'Sakura Cerah', swatch: '#C84B78', bgPreview: '#FEF5F8' },
  { id: 'dark', label: 'Malam Tenang', swatch: '#24B486', bgPreview: '#111B19' },
];

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [dzikirInitialMode, setDzikirInitialMode] = useState<DzikirPeriod | undefined>(undefined);
  const [quranInitialSurah, setQuranInitialSurah] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(getTodayKey);
  const [data, setData] = useState<AppData>(loadAppData);
  const [theme, setTheme] = useState<ThemeId>(loadTheme);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; isError?: boolean } | null>(null);

  const themePickerRef = useRef<HTMLDivElement>(null);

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

  // Close theme dropdown when clicking outside
  useEffect(() => {
    if (!themeMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (themePickerRef.current && !themePickerRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [themeMenuOpen]);

  const todayKey = getTodayKey();
  const streak = useMemo(() => computeStreaks(data, todayKey), [data, todayKey]);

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

  const handleMarkDzikirChecklist = useCallback(
    (period: 'pagi' | 'petang', done: boolean) => {
      const itemId = period === 'pagi' ? 'dzikir-pagi' : 'dzikir-petang';
      handleUpdateEntry(getTodayKey(), itemId, done);
      showToast(
        done
          ? `Dzikir ${period === 'pagi' ? 'Pagi' : 'Petang'} ditandai selesai di checklist hari ini.`
          : `Status Dzikir ${period === 'pagi' ? 'Pagi' : 'Petang'} dibatalkan.`
      );
    },
    [handleUpdateEntry, showToast]
  );

  const handleAddTilawahPage = useCallback(() => {
    const dateKey = getTodayKey();
    const now = new Date().toISOString();
    setData((prev) => {
      const existing = prev.records[dateKey] ?? {
        date: dateKey,
        entries: {},
        updatedAt: now,
      };
      const currentVal = existing.entries['tilawah-halaman'];
      const nextVal = (typeof currentVal === 'number' ? currentVal : 0) + 1;
      return {
        ...prev,
        updatedAt: now,
        records: {
          ...prev.records,
          [dateKey]: {
            ...existing,
            entries: {
              ...existing.entries,
              'tilawah-halaman': nextVal,
            },
            updatedAt: now,
          },
        },
      };
    });
    showToast('+1 halaman Tilawah ditambahkan ke checklist hari ini.');
  }, [showToast]);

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

  const activeThemeMeta = THEME_OPTIONS.find((t) => t.id === theme) ?? THEME_OPTIONS[0];
  const todayEntries = data.records[todayKey]?.entries;
  const todayDzikirPagiDone = todayEntries?.['dzikir-pagi'] === true;
  const todayDzikirPetangDone = todayEntries?.['dzikir-petang'] === true;

  const selectTab = (id: TabId, dzikirMode?: DzikirPeriod) => {
    if (dzikirMode) {
      setDzikirInitialMode(dzikirMode);
    }
    setActiveTab(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-shell">
      {/* Top Bar */}
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand" onClick={() => selectTab('today')} style={{ cursor: 'pointer' }}>
            <div className="brand-mark" aria-hidden="true">
              <Moon size={19} fill="currentColor" />
            </div>
            <div>
              <div className="brand-title">Istiqamah</div>
              <div className="brand-sub">Amalan Harian</div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="desktop-nav" aria-label="Navigasi utama">
            {DESKTOP_NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className={`nav-btn ${activeTab === id ? 'active' : ''}`}
                onClick={() => selectTab(id)}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </nav>

          {/* Mobile Centered Hamburger Button (Baris Tiga di Tengah) */}
          <button
            type="button"
            className={`mobile-menu-trigger ${mobileMenuOpen ? 'open' : ''}`}
            aria-expanded={mobileMenuOpen}
            aria-label="Buka menu navigasi"
            onClick={() => {
              setMobileMenuOpen((v) => !v);
              setThemeMenuOpen(false);
            }}
          >
            {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>

          {/* Theme Color Picker */}
          <div className="topbar-actions" ref={themePickerRef}>
            <button
              type="button"
              className="theme-picker-btn"
              aria-expanded={themeMenuOpen}
              aria-label="Pilih tema warna"
              onClick={() => {
                setThemeMenuOpen((v) => !v);
                setMobileMenuOpen(false);
              }}
            >
              <span
                className="theme-dot"
                style={{ backgroundColor: activeThemeMeta.swatch }}
              />
              <Palette size={16} />
              <span className="theme-picker-label">Warna</span>
            </button>

            {themeMenuOpen && (
              <div className="theme-popover" role="menu" aria-label="Pilihan warna tema">
                <div className="theme-popover-title">Pilih Warna Tampilan</div>
                {THEME_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    role="menuitem"
                    className={`theme-option ${theme === opt.id ? 'active' : ''}`}
                    onClick={() => {
                      setTheme(opt.id);
                      setThemeMenuOpen(false);
                    }}
                  >
                    <span
                      className="theme-swatch-pair"
                      style={{ backgroundColor: opt.bgPreview, borderColor: opt.swatch }}
                    >
                      <span
                        className="theme-swatch-inner"
                        style={{ backgroundColor: opt.swatch }}
                      />
                    </span>
                    <span className="theme-option-name">{opt.label}</span>
                    {theme === opt.id && <Check size={15} className="theme-check" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Centered Dropdown Menu Sheet */}
        {mobileMenuOpen && (
          <>
            <div
              className="mobile-menu-backdrop"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <nav className="mobile-menu-sheet" aria-label="Menu utama ponsel">
              {MOBILE_MENU_ITEMS.map(({ key, tab, dzikirMode, label, desc, icon: Icon }) => {
                const isActive =
                  activeTab === tab &&
                  (tab !== 'dzikir' ||
                    (dzikirMode === 'sholat'
                      ? dzikirInitialMode === 'sholat'
                      : dzikirInitialMode !== 'sholat'));

                return (
                  <button
                    key={key}
                    type="button"
                    className={`mobile-sheet-item ${isActive ? 'active' : ''}`}
                    onClick={() => selectTab(tab, dzikirMode)}
                  >
                    <span className="mobile-sheet-icon">
                      <Icon size={18} />
                    </span>
                    <span className="mobile-sheet-text">
                      <span className="mobile-sheet-title">{label}</span>
                      <span className="mobile-sheet-desc">{desc}</span>
                    </span>
                    {isActive && <Check size={16} style={{ color: 'var(--primary)' }} />}
                  </button>
                );
              })}
            </nav>
          </>
        )}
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

        {activeTab === 'quran' && (
          <QuranView
            initialSurah={quranInitialSurah}
            onConsumeInitialSurah={() => setQuranInitialSurah(null)}
            onAddTilawahPage={handleAddTilawahPage}
          />
        )}

        {activeTab === 'dzikir' && (
          <DzikirView
            initialPeriod={dzikirInitialMode}
            todayDzikirPagiDone={todayDzikirPagiDone}
            todayDzikirPetangDone={todayDzikirPetangDone}
            onMarkChecklistDone={handleMarkDzikirChecklist}
          />
        )}

        {activeTab === 'sholat' && (
          <SholatView
            onOpenDzikirSholat={() => selectTab('dzikir', 'sholat')}
            onOpenQuranFatihah={() => {
              setQuranInitialSurah(1);
              selectTab('quran');
            }}
          />
        )}

        {activeTab === 'stats' && (
          <StatsView
            data={data}
            onJumpToDate={(dateKey) => {
              setSelectedDate(dateKey);
              selectTab('today');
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
