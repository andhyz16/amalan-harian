import { DEFAULT_AMALAN_ITEMS } from '../data/defaults';
import { AppData, DayRecord, FontSettings, PrayerQuality, ThemeId } from '../types';
import { addDays, getTodayKey, isItemScheduledForDate } from './dates';

const DATA_STORAGE_KEY = 'istiqamah_app_data_v1';
const THEME_STORAGE_KEY = 'istiqamah_theme_v3';
const FONT_STORAGE_KEY = 'istiqamah_font_v1';

const CURRENT_DATA_VERSION = 5;

export function createInitialAppData(): AppData {
  return {
    version: CURRENT_DATA_VERSION,
    items: DEFAULT_AMALAN_ITEMS.map((item) => ({ ...item })),
    records: {},
    streakThreshold: 60,
    updatedAt: new Date().toISOString(),
  };
}

function migrateAppData(data: AppData): AppData {
  const prevVersion = data.version ?? 1;
  if (prevVersion >= CURRENT_DATA_VERSION) {
    return data;
  }

  // v1 -> v2 -> v3 -> v4 -> v5:
  // - v2: Remove subtitles on default 5 daily prayers; replace generic 'sunnah-rawatib' with 5 explicit Rawatib Muakkad items (12 rakaat)
  // - v3: Order prayers & sunnah starting from Maghrib (Islamic day)
  // - v4: Separate Qiyamul Lail / Tahajud and Sholat Witir into distinct items
  // - v5: Remove Al-Mulk and streamline default active items for new/migrated users
  const existingById = new Map(data.items.map((item) => [item.id, item]));
  const customItems = data.items.filter((item) => item.isCustom);

  const migratedDefaults = DEFAULT_AMALAN_ITEMS.map((defItem) => {
    const prev = existingById.get(defItem.id);
    if (!prev) return { ...defItem };
    // On v5 migration, streamline non-core defaults to inactive (can be re-enabled anytime in Pengaturan)
    const active = prevVersion < 5 && !defItem.active ? false : prev.active;
    return {
      ...defItem,
      active,
      ...(defItem.type === 'counter' && prev.target ? { target: prev.target } : {}),
    };
  });

  return {
    ...data,
    version: CURRENT_DATA_VERSION,
    items: [...migratedDefaults, ...customItems],
    updatedAt: new Date().toISOString(),
  };
}

export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(DATA_STORAGE_KEY);
    if (!raw) return createInitialAppData();
    const parsed = JSON.parse(raw) as Partial<AppData>;
    if (!parsed || !Array.isArray(parsed.items) || typeof parsed.records !== 'object') {
      return createInitialAppData();
    }
    return migrateAppData({
      version: parsed.version ?? 1,
      items: parsed.items,
      records: parsed.records ?? {},
      streakThreshold: typeof parsed.streakThreshold === 'number' ? parsed.streakThreshold : 60,
      updatedAt: parsed.updatedAt ?? new Date().toISOString(),
    });
  } catch {
    return createInitialAppData();
  }
}

export function saveAppData(data: AppData): void {
  try {
    localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadTheme(): ThemeId {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore
  }
  return 'light';
}

export function saveTheme(theme: ThemeId): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore
  }
}

export const DEFAULT_FONT_SETTINGS: FontSettings = {
  uiScale: 1,
  arabicScale: 1,
  arabicFont: 'amiri',
};

export function loadFontSettings(): FontSettings {
  try {
    const raw = localStorage.getItem(FONT_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_FONT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<FontSettings>;
    return {
      uiScale: typeof parsed.uiScale === 'number' ? parsed.uiScale : 1,
      arabicScale: typeof parsed.arabicScale === 'number' ? parsed.arabicScale : 1,
      arabicFont:
        parsed.arabicFont === 'scheherazade' || parsed.arabicFont === 'noto'
          ? parsed.arabicFont
          : 'amiri',
    };
  } catch {
    return { ...DEFAULT_FONT_SETTINGS };
  }
}

export function saveFontSettings(settings: FontSettings): void {
  try {
    localStorage.setItem(FONT_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}

export function mergeAppData(local: AppData, remote: AppData): AppData {
  const mergedRecords: Record<string, DayRecord> = { ...local.records };

  for (const [dateKey, remoteRec] of Object.entries(remote.records || {})) {
    const localRec = mergedRecords[dateKey];
    if (!localRec) {
      mergedRecords[dateKey] = remoteRec;
    } else {
      const remoteTime = Date.parse(remoteRec.updatedAt || '') || 0;
      const localTime = Date.parse(localRec.updatedAt || '') || 0;
      mergedRecords[dateKey] = remoteTime >= localTime ? remoteRec : localRec;
    }
  }

  const remoteUpdated = Date.parse(remote.updatedAt || '') || 0;
  const localUpdated = Date.parse(local.updatedAt || '') || 0;

  return {
    version: Math.max(local.version || 1, remote.version || 1),
    items: remoteUpdated > localUpdated && remote.items?.length ? remote.items : local.items,
    records: mergedRecords,
    streakThreshold:
      remoteUpdated > localUpdated ? remote.streakThreshold ?? 60 : local.streakThreshold ?? 60,
    updatedAt: new Date().toISOString(),
  };
}

export function validateImportedData(raw: unknown): AppData | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<AppData>;
  if (!Array.isArray(candidate.items) || typeof candidate.records !== 'object' || !candidate.records) {
    return null;
  }
  return migrateAppData({
    version: typeof candidate.version === 'number' ? candidate.version : 1,
    items: candidate.items,
    records: candidate.records,
    streakThreshold: typeof candidate.streakThreshold === 'number' ? candidate.streakThreshold : 60,
    updatedAt: new Date().toISOString(),
  });
}

export function generateDemoData(baseItems = DEFAULT_AMALAN_ITEMS): AppData {
  const today = getTodayKey();
  const records: Record<string, DayRecord> = {};

  // Deterministic pseudo-random generator for clean realistic demo history (70 days)
  let seed = 1447;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const sampleNotes = [
    'Alhamdulillah hari ini lebih tenang menjaga awal waktu sholat.',
    'Subuh berjamaah terasa sangat menyegarkan untuk memulai hari.',
    'Target tilawah tercapai sebelum tidur, semoga istiqamah.',
    'Hari yang sibuk, masih sempat menjaga dzikir petang di perjalanan.',
    'Evaluasi: perlu tidur lebih awal agar lebih mudah bangun Tahajud.',
  ];

  for (let i = 70; i >= 0; i--) {
    const dateKey = addDays(today, -i);
    // Gradual consistency improvement over time
    const consistencyBoost = (70 - i) / 220;
    const isOffDay = i > 12 && rand() < 0.08;
    const entries: DayRecord['entries'] = {};

    for (const item of baseItems) {
      if (!item.active || !isItemScheduledForDate(item.schedule, dateKey)) continue;

      if (item.type === 'prayer') {
        if (isOffDay && rand() < 0.35) {
          entries[item.id] = 'late';
        } else {
          const r = rand() + consistencyBoost;
          let quality: PrayerQuality = 'ontime';
          if (r > 0.78) quality = 'jamaah';
          else if (r > 0.32) quality = 'ontime';
          else if (r > 0.12) quality = 'late';
          else quality = 'none';
          entries[item.id] = quality;
        }
      } else if (item.type === 'boolean') {
        const prob =
          item.id === 'sunnah-tahajud'
            ? 0.42 + consistencyBoost
            : item.id === 'sunnah-witir'
            ? 0.58 + consistencyBoost
            : item.id === 'amal-puasa-sunnah'
            ? 0.5 + consistencyBoost
            : 0.62 + consistencyBoost;
        entries[item.id] = !isOffDay && rand() < prob;
      } else if (item.type === 'counter') {
        const target = item.target ?? 4;
        if (isOffDay) {
          entries[item.id] = Math.floor(target * 0.25);
        } else {
          const ratio = Math.min(1.25, Math.max(0, rand() + consistencyBoost));
          const step = item.step ?? 1;
          const rawVal = Math.round((target * ratio) / step) * step;
          entries[item.id] = rawVal;
        }
      }
    }

    records[dateKey] = {
      date: dateKey,
      entries,
      note: i % 9 === 0 ? sampleNotes[i % sampleNotes.length] : undefined,
      updatedAt: new Date(Date.now() - i * 86400000).toISOString(),
    };
  }

  return {
    version: CURRENT_DATA_VERSION,
    items: baseItems.map((item) => ({ ...item })),
    records,
    streakThreshold: 60,
    updatedAt: new Date().toISOString(),
  };
}
