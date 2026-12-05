export type PrayerQuality = 'none' | 'late' | 'ontime' | 'jamaah' | 'missed';

export type CategoryId =
  | 'sholat_wajib'
  | 'sholat_sunnah'
  | 'tilawah'
  | 'dzikir'
  | 'amal';

export type AmalanType = 'prayer' | 'boolean' | 'counter';

export type ScheduleMode = 'daily' | 'senin_kamis' | 'jumat';

export interface AmalanItem {
  id: string;
  name: string;
  subtitle?: string;
  tag?: string;
  category: CategoryId;
  type: AmalanType;
  weight: number;
  target?: number;
  unit?: string;
  step?: number;
  schedule: ScheduleMode;
  active: boolean;
  isCustom?: boolean;
  isOptional?: boolean;
}

export type EntryValue = PrayerQuality | boolean | number | 'missed';

export interface DayRecord {
  date: string; // YYYY-MM-DD
  entries: Record<string, EntryValue>;
  note?: string;
  updatedAt: string;
}

export interface AppData {
  version: number;
  items: AmalanItem[];
  records: Record<string, DayRecord>;
  streakThreshold: number;
  updatedAt: string;
}

export type TabId = 'today' | 'quran' | 'dzikir' | 'sholat' | 'stats' | 'manage';

export type ThemeId = 'light' | 'dark';

export type ArabicFontId = 'amiri' | 'scheherazade' | 'noto';

export interface FontSettings {
  uiScale: number; // 0.92 | 1 | 1.08
  arabicScale: number; // 0.9 | 1 | 1.15 | 1.32
  arabicFont: ArabicFontId;
}

export interface IslamicCalendarSettings {
  maghribTime: string; // HH:MM, default '18:00'
  hijriOffset: number; // -2..+2 days adjustment for rukyat/local hilal
}
