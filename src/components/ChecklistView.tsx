import React from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  Minus,
  Plus,
  Sparkles,
  Target,
} from 'lucide-react';
import { CATEGORIES, DAILY_QUOTES } from '../data/defaults';
import { AmalanItem, DayRecord, EntryValue, PrayerQuality } from '../types';
import {
  addDays,
  formatHijriDate,
  formatIndonesianDate,
  getTodayKey,
  parseDateKey,
} from '../utils/dates';
import {
  computeDaySummary,
  getEntryRatio,
  getScheduledItems,
  PRAYER_QUALITY_META,
  StreakInfo,
} from '../utils/metrics';

interface ChecklistViewProps {
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
  items: AmalanItem[];
  record: DayRecord | undefined;
  streak: StreakInfo;
  onUpdateEntry: (dateKey: string, itemId: string, value: EntryValue) => void;
  onUpdateNote: (dateKey: string, note: string) => void;
}

const PRAYER_OPTIONS: PrayerQuality[] = ['jamaah', 'ontime', 'late', 'none'];

export const ChecklistView: React.FC<ChecklistViewProps> = ({
  selectedDate,
  onSelectDate,
  items,
  record,
  streak,
  onUpdateEntry,
  onUpdateNote,
}) => {
  const todayKey = getTodayKey();
  const isToday = selectedDate === todayKey;
  const isFutureBlocked = selectedDate >= todayKey;

  const scheduledItems = getScheduledItems(items, selectedDate);
  const summary = computeDaySummary(items, record, selectedDate);

  const dayOfYear = Math.floor(
    (parseDateKey(selectedDate).getTime() -
      new Date(parseDateKey(selectedDate).getFullYear(), 0, 0).getTime()) /
      86400000
  );
  const quote = DAILY_QUOTES[Math.abs(dayOfYear) % DAILY_QUOTES.length];

  // SVG Score Ring math
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (summary.score / 100) * circumference;

  const hijriLabel = formatHijriDate(selectedDate);

  return (
    <div className="section-stack">
      {/* Hero Summary */}
      <section className="hero-card">
        <div className="hero-pattern" />
        <div className="hero-grid">
          <div>
            <div className="hero-bismillah arabic-text">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>
            <div className="date-nav">
              <button
                type="button"
                className="date-nav-btn"
                aria-label="Hari sebelumnya"
                onClick={() => onSelectDate(addDays(selectedDate, -1))}
              >
                <ChevronLeft size={18} />
              </button>
              <h1 className="hero-date-title">{formatIndonesianDate(selectedDate)}</h1>
              <button
                type="button"
                className="date-nav-btn"
                aria-label="Hari berikutnya"
                disabled={isFutureBlocked}
                onClick={() => onSelectDate(addDays(selectedDate, 1))}
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <div className="hero-hijri">
              {hijriLabel && <span>{hijriLabel} H</span>}
              {!isToday && (
                <button
                  type="button"
                  className="today-jump-btn"
                  onClick={() => onSelectDate(todayKey)}
                >
                  Kembali ke Hari Ini
                </button>
              )}
            </div>

            <div className="hero-pills">
              <div className="hero-pill gold">
                <Flame size={15} />
                <span>Streak {streak.currentStreak} hari</span>
              </div>
              <div className="hero-pill">
                <Target size={15} />
                <span>
                  Sholat Wajib {summary.prayerCompleted}/{summary.prayerTotal}
                </span>
              </div>
              <div className="hero-pill">
                <Check size={15} />
                <span>
                  Amalan Tuntas {summary.completedCount}/{summary.totalCount}
                </span>
              </div>
            </div>
          </div>

          <div className="score-ring-wrap">
            <div className="score-ring-box">
              <svg width="118" height="118" viewBox="0 0 118 118">
                <circle
                  cx="59"
                  cy="59"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="9"
                />
                <circle
                  cx="59"
                  cy="59"
                  r={radius}
                  fill="none"
                  stroke={summary.score >= streak.threshold ? '#F3D98C' : '#7EE2BE'}
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  transform="rotate(-90 59 59)"
                  style={{ transition: 'stroke-dashoffset 0.35s ease' }}
                />
              </svg>
              <div className="score-ring-center">
                <div className="score-ring-val">{summary.score}%</div>
                <div className="score-ring-label">Skor Harian</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Daily Motivation */}
      <div className="quote-strip">
        <Sparkles size={18} className="quote-strip-icon" />
        <div>
          <p className="quote-text">“{quote.text}”</p>
          <div className="quote-source">{quote.source}</div>
        </div>
      </div>

      {/* Category Sections */}
      {CATEGORIES.map((category) => {
        const catItems = scheduledItems.filter((item) => item.category === category.id);
        if (catItems.length === 0) return null;

        const doneInCat = catItems.filter(
          (item) => getEntryRatio(item, record?.entries?.[item.id]) >= 0.85
        ).length;
        const allDone = doneInCat === catItems.length;

        return (
          <section key={category.id} className="category-card">
            <div className="category-header">
              <div className="category-title-wrap">
                <span className="category-dot" style={{ backgroundColor: category.accent }} />
                <div>
                  <h2 className="category-title">{category.label}</h2>
                  <p className="category-desc">{category.description}</p>
                </div>
              </div>
              <span className={`category-badge ${allDone ? 'complete' : ''}`}>
                {doneInCat}/{catItems.length} tercapai
              </span>
            </div>

            <div className="item-list">
              {catItems.map((item) => {
                const value = record?.entries?.[item.id];
                const ratio = getEntryRatio(item, value);
                const isDone = ratio >= 0.85;

                if (item.type === 'prayer') {
                  const quality = (typeof value === 'string' ? value : 'none') as PrayerQuality;
                  return (
                    <div
                      key={item.id}
                      className={`amalan-row ${quality === 'jamaah' || quality === 'ontime' ? 'done' : ''}`}
                    >
                      <div className="amalan-info">
                        <div>
                          <div className={`amalan-name ${isDone ? 'done-text' : ''}`}>
                            {item.name}
                          </div>
                          {item.subtitle && <div className="amalan-sub">{item.subtitle}</div>}
                        </div>
                      </div>
                      <div className="prayer-selector" role="group" aria-label={item.name}>
                        {PRAYER_OPTIONS.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            className={`prayer-opt ${quality === opt ? `active-${opt}` : ''}`}
                            onClick={() => onUpdateEntry(selectedDate, item.id, opt)}
                          >
                            {PRAYER_QUALITY_META[opt].shortLabel}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                }

                if (item.type === 'counter') {
                  const currentVal = typeof value === 'number' ? value : 0;
                  const target = item.target ?? 1;
                  const step = item.step ?? 1;
                  const percent = Math.min(100, Math.round((currentVal / target) * 100));

                  return (
                    <div key={item.id} className={`amalan-row ${isDone ? 'done' : ''}`}>
                      <div className="amalan-info">
                        <div style={{ flex: 1 }}>
                          <div className={`amalan-name ${isDone ? 'done-text' : ''}`}>
                            {item.name}
                            {item.schedule !== 'daily' && (
                              <span className="schedule-tag">
                                {item.schedule === 'jumat' ? 'Jumat' : 'Senin/Kamis'}
                              </span>
                            )}
                          </div>
                          {item.subtitle && <div className="amalan-sub">{item.subtitle}</div>}
                          <div className="mini-progress">
                            <div
                              className="mini-progress-fill"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="counter-controls">
                        <button
                          type="button"
                          className="counter-btn"
                          aria-label={`Kurangi ${item.name}`}
                          onClick={() =>
                            onUpdateEntry(selectedDate, item.id, Math.max(0, currentVal - step))
                          }
                        >
                          <Minus size={14} />
                        </button>
                        <div className="counter-readout">
                          {currentVal}/{target}{' '}
                          <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>
                            {item.unit}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="counter-btn"
                          aria-label={`Tambah ${item.name}`}
                          onClick={() => onUpdateEntry(selectedDate, item.id, currentVal + step)}
                        >
                          <Plus size={14} />
                        </button>
                        {currentVal < target && (
                          <button
                            type="button"
                            className="counter-target-btn"
                            onClick={() => onUpdateEntry(selectedDate, item.id, target)}
                          >
                            Target
                          </button>
                        )}
                      </div>
                    </div>
                  );
                }

                // Boolean item
                const checked = value === true;
                return (
                  <div key={item.id} className={`amalan-row ${checked ? 'done' : ''}`}>
                    <div
                      className="amalan-info"
                      style={{ cursor: 'pointer' }}
                      onClick={() => onUpdateEntry(selectedDate, item.id, !checked)}
                    >
                      <button
                        type="button"
                        className={`check-toggle ${checked ? 'checked' : ''}`}
                        aria-pressed={checked}
                        aria-label={`Tandai ${item.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateEntry(selectedDate, item.id, !checked);
                        }}
                      >
                        <Check size={15} strokeWidth={3} />
                      </button>
                      <div>
                        <div className={`amalan-name ${checked ? 'done-text' : ''}`}>
                          {item.name}
                          {item.tag && <span className="schedule-tag">{item.tag}</span>}
                          {item.schedule !== 'daily' && (
                            <span className="schedule-tag">
                              {item.schedule === 'jumat' ? 'Jumat' : 'Senin/Kamis'}
                            </span>
                          )}
                        </div>
                        {item.subtitle && <div className="amalan-sub">{item.subtitle}</div>}
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        color: checked ? 'var(--primary)' : 'var(--text-muted)',
                      }}
                    >
                      +{item.weight} poin
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* Muhasabah Harian */}
      <section className="card">
        <div className="card-header-row" style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <BookOpen size={18} style={{ color: 'var(--primary)' }} />
            <div>
              <h2 className="card-title">Catatan Muhasabah & Syukur</h2>
              <p className="card-subtitle">
                Tuliskan nikmat hari ini atau evaluasi singkat untuk besok
              </p>
            </div>
          </div>
        </div>
        <textarea
          className="note-textarea"
          placeholder="Alhamdulillah hari ini... / Hal yang ingin diperbaiki besok..."
          value={record?.note ?? ''}
          onChange={(e) => onUpdateNote(selectedDate, e.target.value)}
        />
      </section>
    </div>
  );
};
