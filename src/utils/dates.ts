import { AmalanItem, IslamicCalendarSettings, ScheduleMode } from '../types';

const CALENDAR_SETTINGS_KEY = 'istiqamah_islamic_cal_v1';

export const DEFAULT_CALENDAR_SETTINGS: IslamicCalendarSettings = {
  maghribTime: '18:00',
  hijriOffset: 0,
};

export function loadCalendarSettings(): IslamicCalendarSettings {
  try {
    const raw = localStorage.getItem(CALENDAR_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_CALENDAR_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<IslamicCalendarSettings>;
    return {
      maghribTime:
        typeof parsed.maghribTime === 'string' && /^\d{2}:\d{2}$/.test(parsed.maghribTime)
          ? parsed.maghribTime
          : '18:00',
      hijriOffset:
        typeof parsed.hijriOffset === 'number' && parsed.hijriOffset >= -2 && parsed.hijriOffset <= 2
          ? parsed.hijriOffset
          : 0,
    };
  } catch {
    return { ...DEFAULT_CALENDAR_SETTINGS };
  }
}

export function saveCalendarSettings(settings: IslamicCalendarSettings): void {
  try {
    localStorage.setItem(CALENDAR_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}

export const HIJRI_MONTH_NAMES = [
  'Muharram',
  'Safar',
  'Rabiul Awal',
  'Rabiul Akhir',
  'Jumadil Awal',
  'Jumadil Akhir',
  'Rajab',
  'Sya’ban',
  'Ramadhan',
  'Syawal',
  'Dzulqa’dah',
  'Dzulhijjah',
];

export const HIJRI_MONTH_SHORT = [
  'Muh',
  'Saf',
  'R.Aw',
  'R.Ak',
  'J.Aw',
  'J.Ak',
  'Raj',
  'Sya',
  'Ram',
  'Syw',
  'D.Qa',
  'D.Hj',
];

const INDONESIAN_DAYS = [
  'Ahad',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(dateKey: string, delta: number): string {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + delta);
  return formatDateKey(d);
}

/**
 * Checks whether the current local time has passed the configured Maghrib time.
 */
export function isAfterMaghribNow(now: Date = new Date()): boolean {
  const settings = loadCalendarSettings();
  const [mh, mm] = settings.maghribTime.split(':').map(Number);
  const maghribMinutes = (mh || 18) * 60 + (mm || 0);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  return currentMinutes >= maghribMinutes;
}

/**
 * Returns the active Islamic day key (YYYY-MM-DD of the daylight portion of that Islamic day).
 * Because an Islamic day starts at Maghrib, once local time >= Maghrib,
 * today's Islamic day advances to tomorrow's Gregorian dateKey.
 */
export function getTodayKey(now: Date = new Date()): string {
  const base = formatDateKey(now);
  return isAfterMaghribNow(now) ? addDays(base, 1) : base;
}

export interface PrayerTimeLockInfo {
  locked: boolean;
  unlockLabel?: string;
}

function formatClockMinutes(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const hh = String(Math.floor(normalized / 60)).padStart(2, '0');
  const mm = String(normalized % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * Determines whether a Sholat Wajib or Sholat Sunnah item is still locked
 * because its prayer time has not yet arrived on the selected Islamic day.
 * Past Islamic days are always unlocked so users can review or complete records.
 */
export function getPrayerTimeLockInfo(
  item: Pick<AmalanItem, 'id' | 'category'>,
  selectedDate: string,
  now: Date = new Date()
): PrayerTimeLockInfo {
  if (item.category !== 'sholat_wajib' && item.category !== 'sholat_sunnah') {
    return { locked: false };
  }

  const todayKey = getTodayKey(now);
  if (selectedDate < todayKey) {
    return { locked: false };
  }
  if (selectedDate > todayKey) {
    return { locked: true, unlockLabel: 'Hari belum tiba' };
  }

  const settings = loadCalendarSettings();
  const [mh, mm] = settings.maghribTime.split(':').map(Number);
  const maghribMinutes = (mh || 18) * 60 + (mm || 0);
  const toIslamicMinutes = (clockMinutes: number) =>
    ((clockMinutes - maghribMinutes) % 1440 + 1440) % 1440;

  const nowIslamic = toIslamicMinutes(now.getHours() * 60 + now.getMinutes());

  let unlockClockMinutes: number | null = null;
  switch (item.id) {
    case 'sholat-maghrib':
    case 'sunnah-badiyah-maghrib':
      // Starts immediately at Maghrib (start of Islamic day)
      return { locked: false };
    case 'sholat-isya':
    case 'sunnah-badiyah-isya':
    case 'sunnah-tahajud':
    case 'sunnah-witir':
      // Enters at Isya (~1 hour after configured Maghrib)
      unlockClockMinutes = maghribMinutes + 60;
      break;
    case 'sholat-subuh':
    case 'sunnah-qabliyah-subuh':
      unlockClockMinutes = 3 * 60 + 50; // ~03:50 (earliest Subuh across Indonesia)
      break;
    case 'sunnah-dhuha':
      unlockClockMinutes = 5 * 60 + 45; // ~05:45 (after Syuruq)
      break;
    case 'sholat-dzuhur':
    case 'sunnah-qabliyah-dzuhur':
    case 'sunnah-badiyah-dzuhur':
      unlockClockMinutes = 11 * 60 + 30; // ~11:30
      break;
    case 'sholat-ashar':
      unlockClockMinutes = 14 * 60 + 45; // ~14:45
      break;
    default:
      return { locked: false };
  }

  const requiredIslamic = toIslamicMinutes(unlockClockMinutes);
  if (nowIslamic < requiredIslamic) {
    return {
      locked: true,
      unlockLabel: `~${formatClockMinutes(unlockClockMinutes)}`,
    };
  }
  return { locked: false };
}

export function isItemScheduledForDate(schedule: ScheduleMode, dateKey: string): boolean {
  if (schedule === 'daily') return true;
  const day = parseDateKey(dateKey).getDay(); // 0=Sun, 1=Mon, ..., 4=Thu, 5=Fri
  if (schedule === 'senin_kamis') return day === 1 || day === 4;
  if (schedule === 'jumat') return day === 5;
  return true;
}

export interface HijriParts {
  day: number;
  month: number; // 1..12
  year: number;
  monthName: string;
  monthShort: string;
  weekdayName: string;
}

function getRawHijriNumericParts(date: Date): { day: number; month: number; year: number } {
  const locales = ['en-u-ca-islamic-umalqura', 'en-u-ca-islamic'];
  for (const loc of locales) {
    try {
      const parts = new Intl.DateTimeFormat(loc, {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
      }).formatToParts(date);

      const day = Number(parts.find((p) => p.type === 'day')?.value);
      const month = Number(parts.find((p) => p.type === 'month')?.value);
      const year = Number(parts.find((p) => p.type === 'year')?.value);
      if (day >= 1 && day <= 30 && month >= 1 && month <= 12 && year > 1000) {
        return { day, month, year };
      }
    } catch {
      // Try next locale
    }
  }
  return { day: 1, month: 1, year: 1448 };
}

export function getHijriParts(dateKey: string): HijriParts {
  const settings = loadCalendarSettings();
  const baseDate = parseDateKey(dateKey);
  const adjustedDate = parseDateKey(addDays(dateKey, settings.hijriOffset));
  const raw = getRawHijriNumericParts(adjustedDate);
  const monthIdx = Math.max(0, Math.min(11, raw.month - 1));

  return {
    day: raw.day,
    month: raw.month,
    year: raw.year,
    monthName: HIJRI_MONTH_NAMES[monthIdx],
    monthShort: HIJRI_MONTH_SHORT[monthIdx],
    weekdayName: INDONESIAN_DAYS[baseDate.getDay()],
  };
}

export function formatHijriFullWithWeekday(dateKey: string): string {
  const h = getHijriParts(dateKey);
  return `${h.weekdayName}, ${h.day} ${h.monthName} ${h.year} H`;
}

export function formatHijriDate(dateKey: string): string {
  const h = getHijriParts(dateKey);
  return `${h.day} ${h.monthName} ${h.year} H`;
}

export function formatHijriShort(dateKey: string): string {
  const h = getHijriParts(dateKey);
  return `${h.day} ${h.monthShort}`;
}

export function formatGregorianDate(dateKey: string): string {
  const date = parseDateKey(dateKey);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatIndonesianDate(dateKey: string): string {
  return formatHijriFullWithWeekday(dateKey);
}

export function formatShortDate(dateKey: string): string {
  const date = parseDateKey(dateKey);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function getLastNDates(endDateKey: string, count: number): string[] {
  const result: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    result.push(addDays(endDateKey, -i));
  }
  return result;
}

export interface HijriMonthDay {
  dateKey: string;
  hijriDay: number;
  hijriMonth: number;
  hijriYear: number;
  weekday: number; // 0=Ahad..6=Sabtu
  gregorianShort: string;
}

/**
 * Builds the exact list of days for a given Hijri month & year (29 or 30 days)
 * by scanning from an anchor dateKey and stepping cleanly into the requested Hijri month.
 */
export function getHijriMonthDays(
  targetMonth: number,
  targetYear: number,
  anchorDateKey: string = getTodayKey()
): {
  days: HijriMonthDay[];
  monthName: string;
  year: number;
  gregorianRange: string;
} {
  // Estimate day offset from anchor's Hijri month/year (average lunar month = 29.53 days)
  const anchorH = getHijriParts(anchorDateKey);
  const monthDiff = (targetYear - anchorH.year) * 12 + (targetMonth - anchorH.month);
  let cursor = addDays(anchorDateKey, Math.round(monthDiff * 29.53));

  // Walk cursor until we land inside targetMonth & targetYear
  for (let guard = 0; guard < 120; guard++) {
    const h = getHijriParts(cursor);
    const cmp = (h.year - targetYear) * 12 + (h.month - targetMonth);
    if (cmp === 0) break;
    cursor = addDays(cursor, cmp < 0 ? 10 : -10);
  }

  // Rewind to Hijri day 1 of targetMonth
  for (let guard = 0; guard < 35; guard++) {
    const prevKey = addDays(cursor, -1);
    const prevH = getHijriParts(prevKey);
    if (prevH.month === targetMonth && prevH.year === targetYear) {
      cursor = prevKey;
    } else {
      break;
    }
  }

  // Collect all days belonging to targetMonth & targetYear
  const days: HijriMonthDay[] = [];
  for (let guard = 0; guard < 32; guard++) {
    const h = getHijriParts(cursor);
    if (h.month !== targetMonth || h.year !== targetYear) break;
    const dObj = parseDateKey(cursor);
    days.push({
      dateKey: cursor,
      hijriDay: h.day,
      hijriMonth: h.month,
      hijriYear: h.year,
      weekday: dObj.getDay(),
      gregorianShort: formatShortDate(cursor),
    });
    cursor = addDays(cursor, 1);
  }

  const monthName = HIJRI_MONTH_NAMES[Math.max(0, Math.min(11, targetMonth - 1))];
  const firstG = days.length > 0 ? formatShortDate(days[0].dateKey) : '';
  const lastG = days.length > 0 ? formatGregorianDate(days[days.length - 1].dateKey) : '';
  const gregorianRange = firstG && lastG ? `${firstG} – ${lastG} M` : '';

  return { days, monthName, year: targetYear, gregorianRange };
}

export function shiftHijriMonth(
  month: number,
  year: number,
  delta: number
): { month: number; year: number } {
  const zeroIdx = year * 12 + (month - 1) + delta;
  const nextYear = Math.floor(zeroIdx / 12);
  const nextMonth = ((zeroIdx % 12) + 12) % 12 + 1;
  return { month: nextMonth, year: nextYear };
}
