import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Flame,
  Heart,
  Lock,
  Minus,
  Plus,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { CATEGORIES, DAILY_QUOTES } from '../data/defaults';
import { AmalanItem, DayRecord, EntryValue, PrayerQuality } from '../types';
import {
  addDays,
  formatGregorianDate,
  formatHijriFullWithWeekday,
  getPrayerTimeLockInfo,
  getTodayKey,
  isAfterMaghribNow,
  parseDateKey,
} from '../utils/dates';
import {
  computeDaySummary,
  getEntryRatio,
  getScheduledItems,
  isEntryMissed,
  PRAYER_MISSED_PENALTY,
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

const PRAYER_OPTIONS: PrayerQuality[] = ['jamaah', 'ontime', 'late', 'none', 'missed'];

export const ChecklistView: React.FC<ChecklistViewProps> = ({
  selectedDate,
  onSelectDate,
  items,
  record,
  streak,
  onUpdateEntry,
  onUpdateNote,
}) => {
  const [now, setNow] = useState<Date>(() => new Date());
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    setExpandedItemId(null);
  }, [selectedDate]);

  const todayKey = getTodayKey(now);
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

  // SVG Score Ring math (visual arc clamped 0..100, text shows real signed score & points)
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const clampedRingScore = Math.max(0, Math.min(100, summary.score));
  const strokeDashoffset = circumference - (clampedRingScore / 100) * circumference;

  const hijriFullLabel = formatHijriFullWithWeekday(selectedDate);
  const gregorianLabel = formatGregorianDate(selectedDate);
  const isEveningCycle = isToday && isAfterMaghribNow(now);

  const motivationText =
    summary.prayerMissed > 0
      ? `Ada ${summary.prayerMissed} sholat wajib terlewat (${summary.prayerMissed * PRAYER_MISSED_PENALTY} poin) — segera bertaubat & jaga waktu berikutnya`
      : summary.score < 0
      ? `Skor sementara ${summary.earnedWeight} poin — kejar dengan amalan berikutnya`
      : summary.score >= 90
      ? 'MasyaAllah, hari yang sangat produktif dalam ibadah!'
      : summary.score >= streak.threshold
      ? 'Alhamdulillah, target istiqamah hari ini tercapai!'
      : summary.score > 0
      ? `Poin ${summary.earnedWeight}/${summary.totalWeight} · sedikit lagi menuju target ${streak.threshold}%`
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
                  stroke={
                    summary.score < 0
                      ? '#FCA5A5'
                      : summary.score >= streak.threshold
                      ? '#FFE599'
                      : '#FFFFFF'
                  }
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
                <div className="score-ring-label">
                  {summary.earnedWeight < 0 ? `${summary.earnedWeight} pt` : 'Skor'}
                </div>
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
                const missed = isEntryMissed(value);
                const ratio = getEntryRatio(item, value);
                const isDone = ratio >= 0.85;
                const lockInfo = getPrayerTimeLockInfo(item, selectedDate, now);
                const isLocked = lockInfo.locked;
                const isExpanded = !isLocked && expandedItemId === item.id;

                const toggleExpand = () => {
                  if (isLocked) return;
                  setExpandedItemId((curr) => (curr === item.id ? null : item.id));
                };

                if (item.type === 'prayer') {
                  const quality = (typeof value === 'string' ? value : 'none') as PrayerQuality;
                  const statusLabel =
                    quality === 'jamaah'
                      ? 'Jamaah'
                      : quality === 'ontime'
                      ? 'Tepat'
                      : quality === 'late'
                      ? 'Telat'
                      : quality === 'missed'
                      ? `Tidak (${PRAYER_MISSED_PENALTY})`
                      : 'Pilih';
                  const statusTone =
                    quality === 'jamaah' || quality === 'ontime'
                      ? 'done'
                      : quality === 'late'
                      ? 'warn'
                      : quality === 'missed'
                      ? 'missed'
                      : 'idle';

                  return (
                    <div
                      key={item.id}
                      className={`amalan-row expandable ${
                        isLocked
                          ? 'locked'
                          : quality === 'missed'
                          ? 'missed'
                          : quality === 'jamaah' || quality === 'ontime'
                          ? 'done'
                          : ''
                      } ${isExpanded ? 'expanded' : ''}`}
                    >
                      <button
                        type="button"
                        className="amalan-row-trigger"
                        disabled={isLocked}
                        aria-expanded={isExpanded}
                        onClick={toggleExpand}
                      >
                        <div className="amalan-info">
                          <div>
                            <div
                              className={`amalan-name ${
                                !isLocked && quality === 'missed'
                                  ? 'missed-text'
                                  : !isLocked && isDone
                                  ? 'done-text'
                                  : ''
                              }`}
                            >
                              {item.name}
                            </div>
                            {isLocked ? (
                              <div className="amalan-sub locked-hint">
                                Belum masuk waktu ({lockInfo.unlockLabel})
                              </div>
                            ) : (
                              item.subtitle && <div className="amalan-sub">{item.subtitle}</div>
                            )}
                          </div>
                        </div>

                        {isLocked ? (
                          <span className="status-chip locked">
                            <Lock size={12} />
                            <span>Belum waktunya</span>
                          </span>
                        ) : (
                          <span className={`status-chip ${statusTone}`}>
                            {(quality === 'jamaah' || quality === 'ontime') && <Check size={13} />}
                            {quality === 'missed' && <X size={13} />}
                            <span>{statusLabel}</span>
                            {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                          </span>
                        )}
                      </button>

                      {isExpanded && (
                        <div className="amalan-action-drawer">
                          <div
                            className="prayer-selector five-opt"
                            role="group"
                            aria-label={item.name}
                          >
                            {PRAYER_OPTIONS.map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                className={`prayer-opt ${quality === opt ? `active-${opt}` : ''}`}
                                onClick={() => {
                                  onUpdateEntry(selectedDate, item.id, opt);
                                  setExpandedItemId(null);
                                }}
                              >
                                {opt === 'missed'
                                  ? `Tidak (${PRAYER_MISSED_PENALTY})`
                                  : PRAYER_QUALITY_META[opt].shortLabel}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                if (item.type === 'counter') {
                  const currentVal = typeof value === 'number' ? value : 0;
                  const target = item.target ?? 1;
                  const step = item.step ?? 1;
                  const percent = missed ? 0 : Math.min(100, Math.round((currentVal / target) * 100));
                  const statusTone = missed ? 'missed' : isDone ? 'done' : currentVal > 0 ? 'warn' : 'idle';
                  const statusLabel = missed
                    ? item.isOptional
                      ? 'Tidak'
                      : `Tidak (-${item.weight})`
                    : `${currentVal}/${target} ${item.unit ?? ''}`.trim();

                  return (
                    <div
                      key={item.id}
                      className={`amalan-row expandable ${
                        missed ? 'missed' : isDone ? 'done' : ''
                      } ${isExpanded ? 'expanded' : ''}`}
                    >
                      <button
                        type="button"
                        className="amalan-row-trigger"
                        aria-expanded={isExpanded}
                        onClick={toggleExpand}
                      >
                        <div className="amalan-info">
                          <div style={{ flex: 1 }}>
                            <div
                              className={`amalan-name ${
                                missed ? 'missed-text' : isDone ? 'done-text' : ''
                              }`}
                            >
                              {item.name}
                              {item.schedule !== 'daily' && (
                                <span className="schedule-tag">
                                  {item.schedule === 'jumat' ? 'Jumat' : 'Senin/Kamis'}
                                </span>
                              )}
                            </div>
                            {item.subtitle && <div className="amalan-sub">{item.subtitle}</div>}
                            {!missed && (
                              <div className="mini-progress">
                                <div
                                  className="mini-progress-fill"
                                  style={{ width: `${percent}%` }}
                                />
                              </div>
                            )}
                          </div>
                        </div>

                        <span className={`status-chip ${statusTone}`}>
                          {isDone && !missed && <Check size={13} />}
                          {missed && <X size={13} />}
                          <span>{statusLabel}</span>
                          {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        </span>
                      </button>

                      {isExpanded && (
                        <div className="amalan-action-drawer">
                          <div className="counter-controls drawer-counter">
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
                            {!missed && currentVal < target && (
                              <button
                                type="button"
                                className="counter-target-btn"
                                onClick={() => {
                                  onUpdateEntry(selectedDate, item.id, target);
                                  setExpandedItemId(null);
                                }}
                              >
                                Target
                              </button>
                            )}
                            <button
                              type="button"
                              className={`bool-pill missed-btn ${missed ? 'active' : ''}`}
                              onClick={() => {
                                onUpdateEntry(selectedDate, item.id, missed ? 0 : 'missed');
                                setExpandedItemId(null);
                              }}
                              title={`Tandai tidak melaksanakan (${item.isOptional ? '0' : `-${item.weight}`} poin)`}
                            >
                              <X size={13} />
                              {item.isOptional ? 'Tidak' : `Tidak (-${item.weight})`}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                // Boolean item: collapsed shows clean status chip; tap row to choose Ya / Tidak
                const checked = value === true;
                const statusTone = checked ? 'done' : missed ? 'missed' : 'idle';
                const statusLabel = checked
                  ? item.isOptional
                    ? 'Ya'
                    : `Ya (+${item.weight})`
                  : missed
                  ? item.isOptional
                    ? 'Tidak'
                    : `Tidak (-${item.weight})`
                  : 'Pilih';

                return (
                  <div
                    key={item.id}
                    className={`amalan-row expandable ${
                      isLocked ? 'locked' : missed ? 'missed' : checked ? 'done' : ''
                    } ${isExpanded ? 'expanded' : ''}`}
                  >
                    <button
                      type="button"
                      className="amalan-row-trigger"
                      disabled={isLocked}
                      aria-expanded={isExpanded}
                      onClick={toggleExpand}
                    >
                      <div className="amalan-info">
                        <div>
                          <div
                            className={`amalan-name ${
                              !isLocked && missed
                                ? 'missed-text'
                                : !isLocked && checked
                                ? 'done-text'
                                : ''
                            }`}
                          >
                            {item.name}
                            {item.isOptional && <span className="optional-tag">Opsional</span>}
                            {item.tag && <span className="schedule-tag">{item.tag}</span>}
                            {item.schedule !== 'daily' && (
                              <span className="schedule-tag">
                                {item.schedule === 'jumat' ? 'Jumat' : 'Senin/Kamis'}
                              </span>
                            )}
                          </div>
                          <div className={`amalan-sub ${isLocked ? 'locked-hint' : ''}`}>
                            {isLocked
                              ? `Belum masuk waktu (${lockInfo.unlockLabel})`
                              : item.subtitle || (item.isOptional ? 'Amalan opsional' : `${item.weight} poin`)}
                          </div>
                        </div>
                      </div>

                      {isLocked ? (
                        <span className="status-chip locked">
                          <Lock size={12} />
                          <span>Belum waktunya</span>
                        </span>
                      ) : (
                        <span className={`status-chip ${statusTone}`}>
                          {checked && <Check size={13} />}
                          {missed && <X size={13} />}
                          <span>{statusLabel}</span>
                          {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        </span>
                      )}
                    </button>

                    {isExpanded && (
                      <div className="amalan-action-drawer">
                        <div className="boolean-actions drawer-actions" role="group" aria-label={item.name}>
                          <button
                            type="button"
                            className={`bool-pill yes-btn ${checked ? 'active' : ''}`}
                            aria-pressed={checked}
                            onClick={() => {
                              onUpdateEntry(selectedDate, item.id, true);
                              setExpandedItemId(null);
                            }}
                          >
                            <Check size={14} strokeWidth={2.75} />
                            {item.isOptional ? 'Ya, Dilaksanakan' : `Ya (+${item.weight} poin)`}
                          </button>
                          <button
                            type="button"
                            className={`bool-pill missed-btn ${missed ? 'active' : ''}`}
                            aria-pressed={missed}
                            onClick={() => {
                              onUpdateEntry(selectedDate, item.id, 'missed');
                              setExpandedItemId(null);
                            }}
                          >
                            <X size={14} strokeWidth={2.5} />
                            {item.isOptional ? 'Tidak' : `Tidak (-${item.weight} poin)`}
                          </button>
                          {(checked || missed) && (
                            <button
                              type="button"
                              className="bool-pill reset-btn"
                              onClick={() => {
                                onUpdateEntry(selectedDate, item.id, false);
                                setExpandedItemId(null);
                              }}
                            >
                              Belum
                            </button>
                          )}
                        </div>
                      </div>
                    )}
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
