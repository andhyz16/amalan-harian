import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  Sparkles,
  Sun,
  Sunset,
  Type,
} from 'lucide-react';
import {
  DZIKIR_META,
  DZIKIR_PAGI,
  DZIKIR_PETANG,
  DZIKIR_SHOLAT,
  DzikirPeriod,
} from '../data/dzikir';
import { getTodayKey } from '../utils/dates';

interface DzikirViewProps {
  initialPeriod?: DzikirPeriod;
  todayDzikirPagiDone: boolean;
  todayDzikirPetangDone: boolean;
  onMarkChecklistDone: (period: 'pagi' | 'petang', done: boolean) => void;
}

const PROGRESS_KEY_PREFIX = 'istiqamah_dzikir_progress_';

function loadTodayDzikirCounts(): Record<string, number> {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY_PREFIX + getTodayKey());
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export const DzikirView: React.FC<DzikirViewProps> = ({
  initialPeriod,
  todayDzikirPagiDone,
  todayDzikirPetangDone,
  onMarkChecklistDone,
}) => {
  const autoPeriod: DzikirPeriod = new Date().getHours() >= 15 ? 'petang' : 'pagi';
  const [period, setPeriod] = useState<DzikirPeriod>(initialPeriod ?? autoPeriod);
  const [counts, setCounts] = useState<Record<string, number>>(loadTodayDzikirCounts);
  const [showLatin, setShowLatin] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [arabicScale, setArabicScale] = useState<number>(1);

  useEffect(() => {
    if (initialPeriod) {
      setPeriod(initialPeriod);
    }
  }, [initialPeriod]);

  const list =
    period === 'pagi' ? DZIKIR_PAGI : period === 'petang' ? DZIKIR_PETANG : DZIKIR_SHOLAT;
  const meta = DZIKIR_META[period];
  const isChecklistDone =
    period === 'pagi' ? todayDzikirPagiDone : period === 'petang' ? todayDzikirPetangDone : false;

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_KEY_PREFIX + getTodayKey(), JSON.stringify(counts));
    } catch {
      // Ignore storage quota errors
    }
  }, [counts]);

  const completedCount = list.filter((d) => (counts[d.id] ?? 0) >= d.count).length;
  const allCompleted = completedCount === list.length && list.length > 0;
  const progressPercent = Math.round((completedCount / Math.max(1, list.length)) * 100);

  const incrementItem = (id: string, target: number, delta = 1) => {
    setCounts((prev) => {
      const current = prev[id] ?? 0;
      const next = Math.min(target, current + delta);
      const updated = { ...prev, [id]: next };

      if (period === 'pagi' || period === 'petang') {
        const nowAllDone = list.every((item) => (updated[item.id] ?? 0) >= item.count);
        if (nowAllDone && !isChecklistDone) {
          onMarkChecklistDone(period, true);
        }
      }
      return updated;
    });

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(12);
      } catch {
        // Ignore vibrate failure
      }
    }
  };

  const resetItem = (id: string) => {
    setCounts((prev) => ({ ...prev, [id]: 0 }));
  };

  const resetAllPeriod = () => {
    setCounts((prev) => {
      const next = { ...prev };
      for (const item of list) {
        next[item.id] = 0;
      }
      return next;
    });
  };

  return (
    <div className="section-stack">
      {/* Header Banner */}
      <section className="dzikir-header-card">
        <div className="dzikir-top-row">
          <div>
            <h1 className="dzikir-main-title">{meta.title}</h1>
            <p className="dzikir-time-hint">{meta.timeHint}</p>
          </div>

          <div className="dzikir-period-switch three-col" role="tablist" aria-label="Pilih jenis dzikir">
            <button
              type="button"
              role="tab"
              aria-selected={period === 'pagi'}
              className={`dzikir-tab ${period === 'pagi' ? 'active' : ''}`}
              onClick={() => setPeriod('pagi')}
            >
              <Sun size={15} />
              Pagi
              {todayDzikirPagiDone && <Check size={13} />}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={period === 'petang'}
              className={`dzikir-tab ${period === 'petang' ? 'active' : ''}`}
              onClick={() => setPeriod('petang')}
            >
              <Sunset size={15} />
              Petang
              {todayDzikirPetangDone && <Check size={13} />}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={period === 'sholat'}
              className={`dzikir-tab ${period === 'sholat' ? 'active' : ''}`}
              onClick={() => setPeriod('sholat')}
            >
              <Sparkles size={15} />
              Ba’da Sholat
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="dzikir-progress-wrap">
          <div className="dzikir-progress-meta">
            <span>
              Progres bacaan: <strong>{completedCount}/{list.length}</strong> ({progressPercent}%)
            </span>
            <span style={{ display: 'inline-flex', gap: 12, flexWrap: 'wrap' }}>
              {meta.links.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="dzikir-source-link"
                >
                  {link.label} <ExternalLink size={12} />
                </a>
              ))}
            </span>
          </div>
          <div className="dzikir-progress-track">
            <div className="dzikir-progress-fill" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>

        {/* Reader Controls */}
        <div className="dzikir-controls-bar">
          <div className="dzikir-controls-group">
            <button
              type="button"
              className={`btn btn-sm ${showLatin ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setShowLatin((v) => !v)}
            >
              Latin
            </button>
            <button
              type="button"
              className={`btn btn-sm ${showTranslation ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setShowTranslation((v) => !v)}
            >
              Arti & Faedah
            </button>
            <div className="font-size-stepper" aria-label="Ukuran huruf Arab">
              <Type size={14} />
              <button
                type="button"
                onClick={() => setArabicScale((s) => Math.max(0.85, Number((s - 0.1).toFixed(2))))}
                aria-label="Perkecil teks Arab"
              >
                A-
              </button>
              <button
                type="button"
                onClick={() => setArabicScale((s) => Math.min(1.4, Number((s + 0.1).toFixed(2))))}
                aria-label="Perbesar teks Arab"
              >
                A+
              </button>
            </div>
          </div>

          <div className="dzikir-controls-group">
            {(period === 'pagi' || period === 'petang') && (
              <button
                type="button"
                className={`btn btn-sm ${isChecklistDone ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => onMarkChecklistDone(period, !isChecklistDone)}
              >
                <CheckCircle2 size={15} />
                {isChecklistDone
                  ? `Tercatat di Checklist`
                  : `Tandai Selesai`}
              </button>
            )}
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={resetAllPeriod}
              title="Ulangi hitungan dari 0"
            >
              <RotateCcw size={14} />
              Reset
            </button>
          </div>
        </div>
      </section>

      {/* Dzikir Cards */}
      <div className="section-stack" style={{ gap: 16 }}>
        {list.map((item, idx) => {
          const current = counts[item.id] ?? 0;
          const isDone = current >= item.count;
          const remaining = Math.max(0, item.count - current);

          return (
            <article key={item.id} className={`dzikir-card ${isDone ? 'done' : ''}`}>
              <div className="dzikir-card-head">
                <div className="dzikir-card-title-row">
                  <span className="dzikir-num">{idx + 1}</span>
                  <div>
                    <h2 className="dzikir-card-title">{item.title}</h2>
                    {item.source && <span className="dzikir-ref">{item.source}</span>}
                  </div>
                </div>
                <span className={`dzikir-count-badge ${isDone ? 'done' : ''}`}>
                  {isDone ? 'Selesai ✓' : item.countLabel}
                </span>
              </div>

              <div
                className="dzikir-arabic arabic-text"
                dir="rtl"
                lang="ar"
                style={{ fontSize: `${1.55 * arabicScale}rem` }}
              >
                {item.arabic}
              </div>

              {showLatin && <p className="dzikir-latin">{item.latin}</p>}

              {showTranslation && (
                <div className="dzikir-translation-box">
                  <p className="dzikir-translation">
                    <strong>Artinya:</strong> {item.translation}
                  </p>
                  <p className="dzikir-faedah">
                    <strong>Keutamaan:</strong> {item.faedah}
                  </p>
                </div>
              )}

              <div className="dzikir-card-footer">
                <button
                  type="button"
                  className={`dzikir-tap-btn ${isDone ? 'done' : ''}`}
                  onClick={() => (isDone ? resetItem(item.id) : incrementItem(item.id, item.count, 1))}
                >
                  {isDone ? (
                    <>
                      <Check size={16} />
                      Selesai ({item.count}/{item.count}) · Ketuk untuk ulang
                    </>
                  ) : (
                    <>
                      Ketuk Hitung ({current}/{item.count}) — sisa {remaining}x
                    </>
                  )}
                </button>

                {!isDone && item.count >= 10 && (
                  <div style={{ display: 'flex', gap: 6 }}>
                    {item.count >= 33 && (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() =>
                          incrementItem(item.id, item.count, item.count >= 100 ? 10 : 5)
                        }
                      >
                        +{item.count >= 100 ? 10 : 5}
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => incrementItem(item.id, item.count, remaining)}
                    >
                      Tandai Selesai
                    </button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Completion Banner */}
      {allCompleted && (
        <div className="status-banner success">
          <CheckCircle2 size={20} style={{ color: 'var(--primary)', flexShrink: 0 }} />
          <div>
            <strong>Alhamdulillah!</strong> Seluruh bacaan {meta.title} telah selesai dibaca.
            {(period === 'pagi' || period === 'petang') &&
              ' Progres sudah otomatis dicatat pada checklist hari ini.'}
          </div>
        </div>
      )}
    </div>
  );
};
