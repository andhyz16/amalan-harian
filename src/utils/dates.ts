import { ScheduleMode } from '../types';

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

export function getTodayKey(): string {
  return formatDateKey(new Date());
}

export function addDays(dateKey: string, delta: number): string {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + delta);
  return formatDateKey(d);
}

export function isItemScheduledForDate(schedule: ScheduleMode, dateKey: string): boolean {
  if (schedule === 'daily') return true;
  const day = parseDateKey(dateKey).getDay(); // 0=Sun, 1=Mon, ..., 4=Thu, 5=Fri
  if (schedule === 'senin_kamis') return day === 1 || day === 4;
  if (schedule === 'jumat') return day === 5;
  return true;
}

export function formatIndonesianDate(dateKey: string): string {
  const date = parseDateKey(dateKey);
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatShortDate(dateKey: string): string {
  const date = parseDateKey(dateKey);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function formatHijriDate(dateKey: string): string {
  const date = parseDateKey(dateKey);
  try {
    const formatted = new Intl.DateTimeFormat('id-ID-u-ca-islamic', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
    return /\bH\.?$/i.test(formatted.trim()) ? formatted.trim() : `${formatted.trim()} H`;
  } catch {
    return '';
  }
}

export function getLastNDates(endDateKey: string, count: number): string[] {
  const result: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    result.push(addDays(endDateKey, -i));
  }
  return result;
}
