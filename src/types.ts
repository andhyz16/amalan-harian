export type PrayerQuality = 'none' | 'late' | 'ontime' | 'jamaah';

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
}

export type EntryValue = PrayerQuality | boolean | number;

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

export interface GitHubSyncConfig {
  token: string;
  gistId: string;
  autoSync: boolean;
  lastSyncedAt: string | null;
  username?: string;
  gistUrl?: string;
}

export type SyncStatus = 'idle' | 'syncing' | 'success' | 'error';

export type TabId = 'today' | 'stats' | 'manage' | 'github';
