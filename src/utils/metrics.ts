import {
  AmalanItem,
  AppData,
  CategoryId,
  DayRecord,
  EntryValue,
  PrayerQuality,
} from '../types';
import { addDays, getLastNDates, getTodayKey, isItemScheduledForDate } from './dates';

export const PRAYER_MISSED_PENALTY = -100;

export const PRAYER_QUALITY_META: Record<
  PrayerQuality,
  { label: string; shortLabel: string; factor: number; color: string }
> = {
  jamaah: { label: 'Berjamaah', shortLabel: 'Jamaah', factor: 1.0, color: '#0F6B51' },
  ontime: { label: 'Tepat Waktu', shortLabel: 'Tepat', factor: 0.85, color: '#1E8A68' },
  late: { label: 'Munfarid / Telat', shortLabel: 'Telat', factor: 0.5, color: '#C59B38' },
  none: { label: 'Belum', shortLabel: 'Belum', factor: 0, color: '#94A3B8' },
  missed: { label: 'Tidak Sholat', shortLabel: 'Tidak', factor: 0, color: '#CC3B3B' },
};

export function isEntryMissed(value: EntryValue | undefined): boolean {
  return value === 'missed';
}

/**
 * Computes exact signed points for a single amalan entry:
 * - Sholat wajib marked 'missed' => -100 points
 * - Sunnah / boolean / counter marked 'missed' => -item.weight points
 * - Otherwise positive earned points based on completion ratio
 */
export function getEntryPoints(item: AmalanItem, value: EntryValue | undefined): number {
  if (value === undefined || value === null) return 0;

  if (value === 'missed') {
    if (item.category === 'sholat_wajib' && item.type === 'prayer') {
      return PRAYER_MISSED_PENALTY;
    }
    return item.isOptional ? 0 : -item.weight;
  }

  return item.weight * getEntryRatio(item, value);
}

export function getEntryRatio(item: AmalanItem, value: EntryValue | undefined): number {
  if (value === undefined || value === null || value === 'missed') return 0;
  if (item.type === 'prayer') {
    const quality = (typeof value === 'string' ? value : 'none') as PrayerQuality;
    return PRAYER_QUALITY_META[quality]?.factor ?? 0;
  }
  if (item.type === 'boolean') {
    return value === true ? 1 : 0;
  }
  if (item.type === 'counter') {
    const num = typeof value === 'number' ? value : 0;
    const target = Math.max(1, item.target ?? 1);
    return Math.min(1, Math.max(0, num / target));
  }
  return 0;
}

export function getScheduledItems(items: AmalanItem[], dateKey: string): AmalanItem[] {
  return items.filter((item) => item.active && isItemScheduledForDate(item.schedule, dateKey));
}

export interface DaySummary {
  date: string;
  score: number; // Can be negative when missed items (e.g. -100 for missed sholat wajib)
  earnedWeight: number;
  totalWeight: number;
  completedCount: number;
  totalCount: number;
  missedCount: number;
  prayerScore: number;
  prayerCompleted: number;
  prayerMissed: number;
  prayerTotal: number;
  hasAnyActivity: boolean;
}

export function computeDaySummary(
  items: AmalanItem[],
  record: DayRecord | undefined,
  dateKey: string
): DaySummary {
  const scheduled = getScheduledItems(items, dateKey);
  if (scheduled.length === 0) {
    return {
      date: dateKey,
      score: 0,
      earnedWeight: 0,
      totalWeight: 0,
      completedCount: 0,
      totalCount: 0,
      missedCount: 0,
      prayerScore: 0,
      prayerCompleted: 0,
      prayerMissed: 0,
      prayerTotal: 0,
      hasAnyActivity: false,
    };
  }

  let totalWeight = 0;
  let earnedWeight = 0;
  let completedCount = 0;
  let trackedCount = 0;
  let missedCount = 0;
  let prayerTotalWeight = 0;
  let prayerEarnedWeight = 0;
  let prayerCompleted = 0;
  let prayerMissed = 0;
  let prayerTotal = 0;
  let hasAnyActivity = false;

  for (const item of scheduled) {
    const val = record?.entries?.[item.id];
    const missed = isEntryMissed(val);
    const ratio = getEntryRatio(item, val);
    const pts = getEntryPoints(item, val);

    if (ratio > 0 || missed) hasAnyActivity = true;

    if (item.isOptional) {
      continue;
    }

    trackedCount += 1;
    totalWeight += item.weight;
    earnedWeight += pts;
    if (ratio >= 0.85) completedCount += 1;
    if (missed) missedCount += 1;

    if (item.category === 'sholat_wajib') {
      prayerTotal += 1;
      prayerTotalWeight += item.weight;
      prayerEarnedWeight += pts;
      if (ratio > 0) prayerCompleted += 1;
      if (missed) prayerMissed += 1;
    }
  }

  const score = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;
  const prayerScore =
    prayerTotalWeight > 0 ? Math.round((prayerEarnedWeight / prayerTotalWeight) * 100) : 0;

  return {
    date: dateKey,
    score,
    earnedWeight: Math.round(earnedWeight * 10) / 10,
    totalWeight,
    completedCount,
    totalCount: trackedCount,
    missedCount,
    prayerScore,
    prayerCompleted,
    prayerMissed,
    prayerTotal,
    hasAnyActivity,
  };
}

export interface StreakInfo {
  currentStreak: number;
  bestStreak: number;
  totalActiveDays: number;
  threshold: number;
}

export function computeStreaks(data: AppData, todayKey: string = getTodayKey()): StreakInfo {
  const threshold = data.streakThreshold || 60;
  const recordDates = Object.keys(data.records).sort();

  let currentStreak = 0;
  let cursor = todayKey;
  const todaySummary = computeDaySummary(data.items, data.records[todayKey], todayKey);
  if (todaySummary.score < threshold) {
    cursor = addDays(todayKey, -1);
  }

  for (let i = 0; i < 3650; i++) {
    const rec = data.records[cursor];
    if (!rec) break;
    const summary = computeDaySummary(data.items, rec, cursor);
    if (summary.score >= threshold) {
      currentStreak += 1;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }

  let bestStreak = currentStreak;
  let running = 0;
  let prevQualifiedDate: string | null = null;
  let totalActiveDays = 0;

  for (const dateKey of recordDates) {
    const summary = computeDaySummary(data.items, data.records[dateKey], dateKey);
    if (summary.hasAnyActivity) {
      totalActiveDays += 1;
    }
    if (summary.score >= threshold) {
      if (prevQualifiedDate && addDays(prevQualifiedDate, 1) === dateKey) {
        running += 1;
      } else {
        running = 1;
      }
      if (running > bestStreak) bestStreak = running;
      prevQualifiedDate = dateKey;
    } else {
      running = 0;
      prevQualifiedDate = null;
    }
  }

  return {
    currentStreak,
    bestStreak,
    totalActiveDays,
    threshold,
  };
}

export interface CategoryStat {
  category: CategoryId;
  averagePercent: number;
  daysEvaluated: number;
}

export function computeCategoryStats(
  data: AppData,
  days: number = 30,
  todayKey: string = getTodayKey()
): CategoryStat[] {
  const dates = getLastNDates(todayKey, days);
  const categories: CategoryId[] = [
    'sholat_wajib',
    'sholat_sunnah',
    'tilawah',
    'dzikir',
    'amal',
  ];

  return categories.map((category) => {
    let earned = 0;
    let total = 0;
    let daysEvaluated = 0;

    for (const dateKey of dates) {
      const rec = data.records[dateKey];
      const scheduled = getScheduledItems(data.items, dateKey).filter(
        (i) => i.category === category && !i.isOptional
      );
      if (scheduled.length === 0) continue;

      let dayTotal = 0;
      let dayEarned = 0;
      for (const item of scheduled) {
        dayTotal += item.weight;
        dayEarned += getEntryPoints(item, rec?.entries?.[item.id]);
      }
      if (dayTotal > 0) {
        earned += dayEarned;
        total += dayTotal;
        daysEvaluated += 1;
      }
    }

    return {
      category,
      averagePercent: total > 0 ? Math.round((earned / total) * 100) : 0,
      daysEvaluated,
    };
  });
}

export interface PrayerBreakdown {
  id: string;
  name: string;
  jamaah: number;
  ontime: number;
  late: number;
  missed: number;
  none: number;
  scorePercent: number;
}

export function computePrayerBreakdown(
  data: AppData,
  days: number = 30,
  todayKey: string = getTodayKey()
): PrayerBreakdown[] {
  const dates = getLastNDates(todayKey, days);
  const prayers = data.items.filter(
    (item) => item.active && item.category === 'sholat_wajib' && item.type === 'prayer'
  );

  return prayers.map((prayer) => {
    let jamaah = 0;
    let ontime = 0;
    let late = 0;
    let missed = 0;
    let none = 0;
    let totalEarned = 0;

    for (const dateKey of dates) {
      const val = data.records[dateKey]?.entries?.[prayer.id];
      const quality = (typeof val === 'string' ? val : 'none') as PrayerQuality;
      if (quality === 'jamaah') jamaah += 1;
      else if (quality === 'ontime') ontime += 1;
      else if (quality === 'late') late += 1;
      else if (quality === 'missed') missed += 1;
      else none += 1;
      totalEarned += getEntryPoints(prayer, quality);
    }

    const totalPossible = dates.length * prayer.weight;
    return {
      id: prayer.id,
      name: prayer.name.replace(/^Sholat\s+/i, ''),
      jamaah,
      ontime,
      late,
      missed,
      none,
      scorePercent: totalPossible > 0 ? Math.round((totalEarned / totalPossible) * 100) : 0,
    };
  });
}

export type ScoreLevel = 'neg' | 0 | 1 | 2 | 3 | 4;

export function getScoreLevel(score: number): ScoreLevel {
  if (score < 0) return 'neg';
  if (score === 0) return 0;
  if (score < 40) return 1;
  if (score < 70) return 2;
  if (score < 90) return 3;
  return 4;
}
