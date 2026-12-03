import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Flame,
  Heart,
  Minus,
  Plus,
  Sparkles,
  Target,
} from 'lucide-react';
import { CATEGORIES, DAILY_QUOTES } from '../data/defaults';
import { AmalanItem, DayRecord, EntryValue, PrayerQuality } from '../types';
import {
  addDays,
  formatGregorianDate,
  formatHijriFullWithWeekday,
  getTodayKey,
  isAfterMaghribNow,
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
  const [niatExpanded, setNiatExpanded] = useState<boolean>(() => {
    try {
      return localStorage.getItem('istiqamah_niat_collapsed') !== '1';
    } catch {
      return true;
    }
  });

  const toggleNiat = () => {
    setNiatExpanded((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('istiqamah_niat_collapsed', next ? '0' : '1');
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const scheduledItems = getScheduledItems(items, selectedDate);
  const summary = computeDaySummary(items, record, selectedDate);

  const dayOfYear = Math.floor(
    (parseDateKey(selectedDate).getTime() -
      new Date(parseDateKey(selectedDate).getFullYear(), 0, 0).getTime()) /
      86400000
  );
  const quote = DAILY_QUOTES[Math.abs(dayOfYear) % DAILY_QUOTES.length];

  // SVG Score Ring math
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (summary.score / 100) * circumference;

  const hijriFullLabel = formatHijriFullWithWeekday(selectedDate);
  const gregorianLabel = formatGregorianDate(selectedDate);
  const isEveningCycle = isToday && isAfterMaghribNow();

  const motivationText =
    summary.score >= 90
      ? 'MasyaAllah, hari yang sangat produktif dalam ibadah!'
      : summary.score >= streak.threshold
      ? 'Alhamdulillah, target istiqamah hari ini tercapai!'
      : summary.score > 0
      ? `Sedikit lagi menuju target ${streak.threshold}% hari ini`
      : 'Awali hari dengan niat ikhlas dan sholat tepat waktu';

  return (
    <div className="section-stack">
      {/* Compact, Balanced Hero Summary */}
      <section className="hero-card">
        <div className="hero-glow" aria-hidden="true" />
        <svg
          className="hero-ornament"
          viewBox="0 0 120 120"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="22"
            y="22"
            width="76"
            height="76"
            rx="6"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          <rect
            x="22"
            y="22"
            width="76"
            height="76"
            rx="6"
            stroke="currentColor"
            strokeWidth="2.5"
            transform="rotate(45 60 60)"
          />
          <circle cx="60" cy="60" r="22" stroke="currentColor" strokeWidth="2" />
        </svg>

        <div className="hero-content">
          <div className="hero-top-header">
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
              <div className="date-nav-center">
                <h1 className="hero-date-title">{hijriFullLabel}</h1>
                <div className="hero-hijri">
                  <span>{gregorianLabel} M</span>
                  {isEveningCycle && (
                    <span className="maghrib-badge">Masuk Hari Baru (Ba’da Maghrib)</span>
                  )}
                  {!isToday && (
                    <button
                      type="button"
                      className="today-jump-btn"
                      onClick={() => onSelectDate(todayKey)}
                    >
                      Hari Ini
                    </button>
                  )}
                </div>
              </div>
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
          </div>

          {/* Glass Summary Panel (Always Side-by-Side) */}
          <div className="hero-glass-panel">
            <div className="score-ring-box">
              <svg width="92" height="92" viewBox="0 0 92 92">
                <circle
                  cx="46"
                  cy="46"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="8"
                />
                <circle
                  cx="46"
                  cy="46"
                  r={radius}
                  fill="none"
                  stroke={summary.score >= streak.threshold ? '#FFE599' : '#FFFFFF'}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  transform="rotate(-90 46 46)"
                  style={{ transition: 'stroke-dashoffset 0.35s ease' }}
                />
              </svg>
              <div className="score-ring-center">
                <div className="score-ring-val">{summary.score}%</div>
                <div className="score-ring-label">Skor</div>
              </div>
            </div>

            <div className="hero-metrics-col">
              <div className="hero-status-line">{motivationText}</div>
              <div className="hero-stat-grid">
                <div className="hero-mini-stat gold">
                  <div className="hero-mini-top">
                    <Flame size={13} />
                    <span>Streak</span>
                  </div>
                  <strong>{streak.currentStreak} hari</strong>
                </div>
                <div className="hero-mini-stat">
                  <div className="hero-mini-top">
                    <Target size={13} />
                    <span>Sholat</span>
                  </div>
                  <strong>
                    {summary.prayerCompleted}/{summary.prayerTotal}
                  </strong>
                </div>
                <div className="hero-mini-stat">
                  <div className="hero-mini-top">
                    <Check size={13} />
                    <span>Tuntas</span>
                  </div>
                  <strong>
                    {summary.completedCount}/{summary.totalCount}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Daily Motivation */}
      <div className="quote-strip">
        <Sparkles size={16} className="quote-strip-icon" />
        <p className="quote-text">
          “{quote.text}” <span className="quote-source">— {quote.source}</span>
        </p>
      </div>

      {/* Pengingat Niat & Semangat Beramal */}
      <section className="niat-card">
        <button
          type="button"
          className="niat-header-btn"
          aria-expanded={niatExpanded}
          onClick={toggleNiat}
        >
          <span className="niat-title-wrap">
            <Heart size={15} className="niat-icon" />
            <span className="niat-title">Pengingat Niat — Bukan untuk Riya</span>
          </span>
          <span className="niat-toggle-hint">
            {niatExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
        </button>

        {niatExpanded && (
          <div className="niat-body">
            <p className="niat-desc">
              Catatan ini tersimpan <strong>privat hanya di perangkat Anda</strong> — bukan untuk
              riya atau pamer, melainkan sebagai cermin muhasabah agar kita terus berproses,
              menjaga semangat beramal, dan tidak kendor ketika melihat jejak kebaikan yang telah
              dijalani sebelumnya.
            </p>
            <div className="niat-hadith-list">
              <div className="niat-hadith-item">
                “Bersemangatlah atas hal-hal yang bermanfaat bagimu, mintalah pertolongan kepada
                Allah, dan janganlah engkau lemah (patah semangat).”{' '}
                <strong>(HR. Muslim no. 2664)</strong>
              </div>
              <div className="niat-hadith-item">
                “Amalan yang paling dicintai Allah adalah amalan yang paling kontinu (rutin),
                walaupun sedikit.” <strong>(HR. Bukhari no. 6465 & Muslim no. 783)</strong>
              </div>
            </div>
          </div>
        )}
      </section>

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
                          {item.isOptional && <span className="optional-tag">Opsional</span>}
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
                      {item.isOptional ? (checked ? 'Tercatat ✓' : 'Opsional') : `+${item.weight} poin`}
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
