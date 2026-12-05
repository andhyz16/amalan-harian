import React, { useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Flame,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { CATEGORIES } from '../data/defaults';
import { AppData } from '../types';
import {
  addDays,
  formatGregorianDate,
  formatHijriFullWithWeekday,
  formatHijriShort,
  getHijriMonthDays,
  getHijriParts,
  getLastNDates,
  getTodayKey,
  parseDateKey,
  shiftHijriMonth,
} from '../utils/dates';
import {
  computeCategoryStats,
  computeDaySummary,
  computePrayerBreakdown,
  computeStreaks,
  getScoreLevel,
  ScoreLevel,
} from '../utils/metrics';

interface StatsViewProps {
  data: AppData;
  onJumpToDate: (dateKey: string) => void;
  onChangeThreshold: (threshold: number) => void;
}

const DAY_HEADERS = ['Ahd', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export const StatsView: React.FC<StatsViewProps> = ({
  data,
  onJumpToDate,
  onChangeThreshold,
}) => {
  const todayKey = getTodayKey();
  const todayHijri = getHijriParts(todayKey);

  const [calYear, setCalYear] = useState<number>(todayHijri.year);
  const [calMonth, setCalMonth] = useState<number>(todayHijri.month);
  const [rangeDays, setRangeDays] = useState<7 | 30>(7);
  const effectiveRange = rangeDays;
  const [hoveredHeat, setHoveredHeat] = useState<{ date: string; score: number } | null>(null);
  const [hoveredBar, setHoveredBar] = useState<{ date: string; score: number } | null>(null);

  const streak = useMemo(() => computeStreaks(data, todayKey), [data, todayKey]);

  // Build Hijri monthly calendar grid & stats
  const monthlyCalendar = useMemo(() => {
    const monthInfo = getHijriMonthDays(calMonth, calYear, todayKey);
    const firstWeekday = monthInfo.days.length > 0 ? monthInfo.days[0].weekday : 0;

    const cells: (
      | null
      | {
          hijriDay: number;
          gregorianShort: string;
          dateKey: string;
          score: number;
          level: ScoreLevel;
          isToday: boolean;
          isFuture: boolean;
          meetsTarget: boolean;
          prayerCompleted: number;
          prayerTotal: number;
        }
    )[] = [];

    for (let i = 0; i < firstWeekday; i++) {
      cells.push(null);
    }

    let elapsedDays = 0;
    let sumScore = 0;
    let targetHitDays = 0;
    let activeDays = 0;
    let totalPrayersDone = 0;
    let totalPrayersPossible = 0;

    for (const dayObj of monthInfo.days) {
      const { dateKey } = dayObj;
      const isFuture = dateKey > todayKey;
      const isToday = dateKey === todayKey;
      const summary = isFuture
        ? { score: 0, hasAnyActivity: false, prayerCompleted: 0, prayerTotal: 5 }
        : computeDaySummary(data.items, data.records[dateKey], dateKey);

      if (!isFuture) {
        elapsedDays += 1;
        sumScore += summary.score;
        if (summary.hasAnyActivity) activeDays += 1;
        if (summary.score >= data.streakThreshold) targetHitDays += 1;
        totalPrayersDone += summary.prayerCompleted;
        totalPrayersPossible += summary.prayerTotal;
      }

      cells.push({
        hijriDay: dayObj.hijriDay,
        gregorianShort: dayObj.gregorianShort,
        dateKey,
        score: summary.score,
        level: isFuture ? 0 : getScoreLevel(summary.score),
        isToday,
        isFuture,
        meetsTarget: !isFuture && summary.score >= data.streakThreshold,
        prayerCompleted: summary.prayerCompleted,
        prayerTotal: summary.prayerTotal,
      });
    }

    const avgMonth = elapsedDays > 0 ? Math.round(sumScore / elapsedDays) : 0;
    return {
      monthName: monthInfo.monthName,
      year: monthInfo.year,
      gregorianRange: monthInfo.gregorianRange,
      cells,
      elapsedDays,
      avgMonth,
      targetHitDays,
      activeDays,
      totalPrayersDone,
      totalPrayersPossible,
    };
  }, [calYear, calMonth, data, todayKey]);

  const isCurrentMonth = calYear === todayHijri.year && calMonth === todayHijri.month;

  const shiftMonth = (delta: number) => {
    const next = shiftHijriMonth(calMonth, calYear, delta);
    setCalYear(next.year);
    setCalMonth(next.month);
  };

  const last7Summaries = useMemo(
    () =>
      getLastNDates(todayKey, 7).map((d) =>
        computeDaySummary(data.items, data.records[d], d)
      ),
    [data, todayKey]
  );

  const last30Summaries = useMemo(
    () =>
      getLastNDates(todayKey, 30).map((d) =>
        computeDaySummary(data.items, data.records[d], d)
      ),
    [data, todayKey]
  );

  const avg7 = Math.round(
    last7Summaries.reduce((acc, s) => acc + s.score, 0) / Math.max(1, last7Summaries.length)
  );

  const avgPrayer30 = Math.round(
    last30Summaries.reduce((acc, s) => acc + s.prayerScore, 0) /
      Math.max(1, last30Summaries.length)
  );

  const categoryStats = useMemo(
    () => computeCategoryStats(data, 30, todayKey),
    [data, todayKey]
  );

  const prayerBreakdown = useMemo(
    () => computePrayerBreakdown(data, 30, todayKey),
    [data, todayKey]
  );

  // Build 26-week GitHub-style heatmap grid (Sunday to Saturday columns)
  const heatmapData = useMemo(() => {
    const todayDate = parseDateKey(todayKey);
    const todayDow = todayDate.getDay(); // 0=Sun..6=Sat
    const totalWeeks = 26;
    const endOfWeekKey = addDays(todayKey, 6 - todayDow);
    const startKey = addDays(endOfWeekKey, -(totalWeeks * 7 - 1));

    const weeks: {
      cells: { date: string; score: number; level: ScoreLevel; isFuture: boolean }[];
      monthLabel?: string;
    }[] = [];

    let lastMonth = -1;

    for (let w = 0; w < totalWeeks; w++) {
      const cells = [];
      let monthLabel: string | undefined;

      for (let d = 0; d < 7; d++) {
        const dateKey = addDays(startKey, w * 7 + d);
        const isFuture = dateKey > todayKey;
        const summary = isFuture
          ? { score: 0 }
          : computeDaySummary(data.items, data.records[dateKey], dateKey);

        if (d === 0) {
          const h = getHijriParts(dateKey);
          if (h.month !== lastMonth) {
            monthLabel = h.monthShort;
            lastMonth = h.month;
          }
        }

        cells.push({
          date: dateKey,
          score: summary.score,
          level: isFuture ? 0 : getScoreLevel(summary.score),
          isFuture,
        });
      }
      weeks.push({ cells, monthLabel });
    }
    return weeks;
  }, [data, todayKey]);

  const chartData = effectiveRange === 30 ? last30Summaries : last7Summaries;

  return (
    <div className="section-stack">
      {/* Top KPI Cards */}
      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Rata-rata 7 Hari</span>
            <div className="kpi-icon">
              <TrendingUp size={17} />
            </div>
          </div>
          <div className="kpi-value">{avg7}%</div>
          <div className="kpi-sub">Skor konsistensi pekan ini</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Streak Istiqamah</span>
            <div className="kpi-icon gold">
              <Flame size={17} />
            </div>
          </div>
          <div className="kpi-value">{streak.currentStreak} hari</div>
          <div className="kpi-sub">Rekor terbaik: {streak.bestStreak} hari</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Sholat Wajib (30h)</span>
            <div className="kpi-icon">
              <ShieldCheck size={17} />
            </div>
          </div>
          <div className="kpi-value">{avgPrayer30}%</div>
          <div className="kpi-sub">Indeks kualitas 5 waktu</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Hari Tercatat</span>
            <div className="kpi-icon gold">
              <Calendar size={17} />
            </div>
          </div>
          <div className="kpi-value">{streak.totalActiveDays}</div>
          <div className="kpi-sub">Hari dengan amalan tercatat</div>
        </div>
      </section>

      {/* Monthly Progress Calendar (Hijriah) */}
      <section className="card">
        <div className="card-header-row">
          <div>
            <h2 className="card-title">Kalender Progres Bulanan (Hijriah)</h2>
            <p className="card-subtitle">
              {monthlyCalendar.gregorianRange
                ? `Bertepatan ${monthlyCalendar.gregorianRange} · ketuk tanggal untuk membuka checklist`
                : 'Ketuk tanggal untuk membuka checklist hari tersebut'}
            </p>
          </div>
          <div className="month-nav">
            <button
              type="button"
              className="month-nav-btn"
              aria-label="Bulan Hijriah sebelumnya"
              onClick={() => shiftMonth(-1)}
            >
              <ChevronLeft size={16} />
            </button>
            <span className="month-nav-label">
              {monthlyCalendar.monthName} {monthlyCalendar.year} H
            </span>
            <button
              type="button"
              className="month-nav-btn"
              aria-label="Bulan Hijriah berikutnya"
              disabled={isCurrentMonth}
              onClick={() => shiftMonth(1)}
            >
              <ChevronRight size={16} />
            </button>
            {!isCurrentMonth && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setCalYear(todayHijri.year);
                  setCalMonth(todayHijri.month);
                }}
              >
                Bulan Ini
              </button>
            )}
          </div>
        </div>

        {/* Monthly Mini Stats */}
        <div className="month-summary-strip">
          <div className="month-stat-pill">
            <span className="month-stat-label">Rata-rata Bulan</span>
            <strong>{monthlyCalendar.avgMonth}%</strong>
          </div>
          <div className="month-stat-pill">
            <span className="month-stat-label">Capai Target ({data.streakThreshold}%+)</span>
            <strong>
              {monthlyCalendar.targetHitDays}/{monthlyCalendar.elapsedDays} hari
            </strong>
          </div>
          <div className="month-stat-pill">
            <span className="month-stat-label">Hari Aktif</span>
            <strong>{monthlyCalendar.activeDays} hari</strong>
          </div>
          <div className="month-stat-pill">
            <span className="month-stat-label">Sholat Wajib</span>
            <strong>
              {monthlyCalendar.totalPrayersDone}/{monthlyCalendar.totalPrayersPossible}
            </strong>
          </div>
        </div>

        {/* 7-Column Calendar Grid */}
        <div className="month-cal-grid">
          {DAY_HEADERS.map((d) => (
            <div key={d} className="month-cal-dow">
              {d}
            </div>
          ))}

          {monthlyCalendar.cells.map((cell, idx) => {
            if (!cell) {
              return <div key={`empty-${idx}`} className="month-cal-empty" />;
            }
            return (
              <button
                key={cell.dateKey}
                type="button"
                disabled={cell.isFuture}
                className={`month-cal-cell heat-l${cell.level} ${cell.isToday ? 'today' : ''} ${
                  cell.isFuture ? 'future' : ''
                }`}
                onClick={() => !cell.isFuture && onJumpToDate(cell.dateKey)}
                title={
                  cell.isFuture
                    ? `${formatHijriFullWithWeekday(cell.dateKey)} (${formatGregorianDate(cell.dateKey)})`
                    : `${formatHijriFullWithWeekday(cell.dateKey)} (${formatGregorianDate(cell.dateKey)}) — Skor ${cell.score}%`
                }
              >
                <span className="month-cal-day">{cell.hijriDay}</span>
                <span className="month-cal-greg">{cell.gregorianShort}</span>
                {!cell.isFuture && cell.score !== 0 && (
                  <span className="month-cal-score">{cell.score}%</span>
                )}
                {cell.meetsTarget && <span className="month-cal-dot" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* GitHub-Style Contribution Heatmap */}
      <section className="card">
        <div className="card-header-row">
          <div>
            <h2 className="card-title">Peta Konsistensi Amalan (6 Bulan Terakhir)</h2>
            <p className="card-subtitle">
              {hoveredHeat
                ? `${formatHijriFullWithWeekday(hoveredHeat.date)} (${formatGregorianDate(hoveredHeat.date)}) — Skor ${hoveredHeat.score}%`
                : 'Arahkan kursor atau klik tanggal mana saja untuk melihat detail checklist hari tersebut'}
            </p>
          </div>
          <div className="pill-toggle" title="Target minimal skor harian agar streak terus berjalan">
            {[50, 60, 70, 80].map((th) => (
              <button
                key={th}
                type="button"
                className={data.streakThreshold === th ? 'active' : ''}
                onClick={() => onChangeThreshold(th)}
              >
                Target {th}%
              </button>
            ))}
          </div>
        </div>

        <div className="heatmap-scroll">
          <div className="heatmap-container">
            <div className="heatmap-months">
              {heatmapData.map((week, idx) => (
                <div
                  key={idx}
                  style={{
                    width: 19,
                    flexShrink: 0,
                    overflow: 'visible',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {week.monthLabel ?? ''}
                </div>
              ))}
            </div>

            <div className="heatmap-body">
              <div className="heatmap-days">
                <span />
                <span>Sen</span>
                <span />
                <span>Rab</span>
                <span />
                <span>Jum</span>
                <span />
              </div>

              <div className="heatmap-weeks">
                {heatmapData.map((week, wIdx) => (
                  <div key={wIdx} className="heatmap-col">
                    {week.cells.map((cell) => (
                      <button
                        key={cell.date}
                        type="button"
                        disabled={cell.isFuture}
                        className={`heat-cell heat-l${cell.level} ${cell.isFuture ? 'future' : ''}`}
                        aria-label={`${cell.date}: ${cell.score}%`}
                        onMouseEnter={() =>
                          !cell.isFuture &&
                          setHoveredHeat({ date: cell.date, score: cell.score })
                        }
                        onMouseLeave={() => setHoveredHeat(null)}
                        onClick={() => !cell.isFuture && onJumpToDate(cell.date)}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="heatmap-footer">
          <span>
            Streak dihitung untuk hari dengan skor minimal <strong>{data.streakThreshold}%</strong>
          </span>
          <div className="legend-row">
            <span>Kurang</span>
            <span className="legend-box heat-l0" />
            <span className="legend-box heat-l1" />
            <span className="legend-box heat-l2" />
            <span className="legend-box heat-l3" />
            <span className="legend-box heat-l4" />
            <span>Istiqamah</span>
          </div>
        </div>
      </section>

      {/* Trend Chart */}
      <section className="card">
        <div className="card-header-row">
          <div>
            <h2 className="card-title">Grafik Tren Skor Harian</h2>
            <p className="card-subtitle">
              {hoveredBar
                ? `${formatHijriFullWithWeekday(hoveredBar.date)} — Skor ${hoveredBar.score}%`
                : `Menampilkan tren ${effectiveRange} hari terakhir beserta garis target streak (${data.streakThreshold}%)`}
            </p>
          </div>
          <div className="pill-toggle">
            <button
              type="button"
              className={effectiveRange === 7 ? 'active' : ''}
              onClick={() => setRangeDays(7)}
            >
              7 Hari
            </button>
            <button
              type="button"
              className={effectiveRange === 30 ? 'active' : ''}
              onClick={() => setRangeDays(30)}
            >
              30 Hari
            </button>
          </div>
        </div>

        <div style={{ width: '100%', overflowX: 'auto' }}>
          <svg
            viewBox="0 0 640 200"
            style={{ width: '100%', minWidth: 440, height: 'auto', display: 'block' }}
            role="img"
            aria-label="Grafik tren skor amalan harian"
          >
            {/* Horizontal grid lines */}
            {[0, 25, 50, 75, 100].map((val) => {
              const y = 165 - (val / 100) * 140;
              return (
                <g key={val}>
                  <line
                    x1="36"
                    y1={y}
                    x2="626"
                    y2={y}
                    stroke="var(--border)"
                    strokeWidth="1"
                  />
                  <text
                    x="30"
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10"
                    fill="var(--text-muted)"
                  >
                    {val}%
                  </text>
                </g>
              );
            })}

            {/* Threshold line */}
            {(() => {
              const thY = 165 - (data.streakThreshold / 100) * 140;
              return (
                <line
                  x1="36"
                  y1={thY}
                  x2="626"
                  y2={thY}
                  stroke="var(--gold)"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
              );
            })()}

            {/* Bars */}
            {chartData.map((day, idx) => {
              const plotW = 580;
              const slotW = plotW / chartData.length;
              const barW = Math.max(8, Math.min(34, slotW * 0.65));
              const x = 42 + idx * slotW + (slotW - barW) / 2;
              const isNeg = day.score < 0;
              const barH = isNeg
                ? 10
                : Math.max(2, (Math.min(100, day.score) / 100) * 140);
              const y = 165 - barH;
              const meetsTarget = day.score >= data.streakThreshold;
              const showLabel =
                effectiveRange === 7 || idx % 5 === 0 || idx === chartData.length - 1;

              return (
                <g
                  key={day.date}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredBar({ date: day.date, score: day.score })}
                  onMouseLeave={() => setHoveredBar(null)}
                  onClick={() => onJumpToDate(day.date)}
                >
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={barH}
                    rx={Math.min(6, barW / 2)}
                    fill={
                      isNeg
                        ? 'var(--danger)'
                        : day.score === 0
                        ? 'var(--heat-0)'
                        : meetsTarget
                        ? 'var(--primary)'
                        : 'var(--heat-2)'
                    }
                  />
                  {showLabel && (
                    <text
                      x={x + barW / 2}
                      y="184"
                      textAnchor="middle"
                      fontSize="10"
                      fill="var(--text-muted)"
                    >
                      {formatHijriShort(day.date)}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* Two-Column Breakdown */}
      <div className="two-col-grid">
        {/* Per Category */}
        <section className="card">
          <div className="card-header-row">
            <div>
              <h2 className="card-title">Konsistensi per Kategori</h2>
              <p className="card-subtitle">Rata-rata pencapaian 30 hari terakhir</p>
            </div>
            <Award size={19} style={{ color: 'var(--gold)' }} />
          </div>

          {CATEGORIES.map((cat) => {
            const stat = categoryStats.find((s) => s.category === cat.id);
            const pct = stat?.averagePercent ?? 0;
            const visualPct = Math.max(0, Math.min(100, pct));
            return (
              <div key={cat.id} className="bar-row">
                <div className="bar-meta">
                  <span>{cat.shortLabel}</span>
                  <span style={{ color: pct < 0 ? 'var(--danger)' : 'var(--primary)' }}>
                    {pct}%
                  </span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${visualPct}%`,
                      backgroundColor: pct < 0 ? 'var(--danger)' : cat.accent,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </section>

        {/* Prayer 5 Waktu Breakdown */}
        <section className="card">
          <div className="card-header-row">
            <div>
              <h2 className="card-title">Kualitas Sholat 5 Waktu (30 Hari)</h2>
              <p className="card-subtitle">Proporsi Jamaah, Tepat Waktu, Telat, dan Tidak</p>
            </div>
          </div>

          {prayerBreakdown.map((p) => {
            const total = Math.max(1, p.jamaah + p.ontime + p.late + p.missed + p.none);
            return (
              <div key={p.id} className="bar-row">
                <div className="bar-meta">
                  <span>{p.name}</span>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    {p.jamaah} Jmh · {p.ontime} Tpt · {p.late} Tlt
                    {p.missed > 0 ? ` · ${p.missed} Tidak` : ''}
                  </span>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${(p.jamaah / total) * 100}%`,
                      backgroundColor: '#0F6B51',
                    }}
                    title={`Jamaah: ${p.jamaah} hari`}
                  />
                  <div
                    className="bar-fill"
                    style={{
                      width: `${(p.ontime / total) * 100}%`,
                      backgroundColor: '#25A57C',
                    }}
                    title={`Tepat waktu: ${p.ontime} hari`}
                  />
                  <div
                    className="bar-fill"
                    style={{
                      width: `${(p.late / total) * 100}%`,
                      backgroundColor: '#D4A138',
                    }}
                    title={`Telat/Munfarid: ${p.late} hari`}
                  />
                  <div
                    className="bar-fill"
                    style={{
                      width: `${(p.missed / total) * 100}%`,
                      backgroundColor: '#CC3B3B',
                    }}
                    title={`Tidak melaksanakan: ${p.missed} hari`}
                  />
                </div>
              </div>
            );
          })}

          <div
            style={{
              display: 'flex',
              gap: 14,
              flexWrap: 'wrap',
              marginTop: 14,
              fontSize: '0.74rem',
              color: 'var(--text-muted)',
            }}
          >
            <span className="legend-row">
              <span className="legend-box" style={{ background: '#0F6B51' }} /> Jamaah
            </span>
            <span className="legend-row">
              <span className="legend-box" style={{ background: '#25A57C' }} /> Tepat
            </span>
            <span className="legend-row">
              <span className="legend-box" style={{ background: '#D4A138' }} /> Telat
            </span>
            <span className="legend-row">
              <span className="legend-box" style={{ background: '#CC3B3B' }} /> Tidak
            </span>
            <span className="legend-row">
              <span className="legend-box" style={{ background: 'var(--bg-subtle)' }} /> Belum
            </span>
          </div>
        </section>
      </div>
    </div>
  );
};
