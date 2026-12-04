import React, { useEffect, useState } from 'react';
import {
  BookHeart,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  RotateCcw,
  Search,
  Sun,
  Sunset,
  Type,
} from 'lucide-react';
import {
  DOA_GROUP_LABELS,
  DOA_HARIAN_LINKS,
  DOA_HARIAN_LIST,
  DoaGroup,
} from '../data/doaHarian';
import { DZIKIR_META, DZIKIR_PAGI, DZIKIR_PETANG } from '../data/dzikir';
import { getTodayKey } from '../utils/dates';

export type DzikirTabMode = 'pagi' | 'petang' | 'doa';

interface DzikirViewProps {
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
  todayDzikirPagiDone,
  todayDzikirPetangDone,
  onMarkChecklistDone,
}) => {
  const autoTab: DzikirTabMode = new Date().getHours() >= 15 ? 'petang' : 'pagi';
  const [activeMode, setActiveMode] = useState<DzikirTabMode>(autoTab);
  const [doaFilter, setDoaFilter] = useState<DoaGroup>('semua');
  const [doaQuery, setDoaQuery] = useState('');
  const [counts, setCounts] = useState<Record<string, number>>(loadTodayDzikirCounts);

  // Default OFF so reading & scrolling stays compact; user can toggle globally or per card!
  const [showLatin, setShowLatin] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [arabicScale, setArabicScale] = useState<number>(1);

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_KEY_PREFIX + getTodayKey(), JSON.stringify(counts));
    } catch {
      // Ignore storage quota errors
    }
  }, [counts]);

  const toggleCardDetail = (id: string) => {
    setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isDoaTab = activeMode === 'doa';
  const list = activeMode === 'pagi' ? DZIKIR_PAGI : DZIKIR_PETANG;
  const meta = activeMode === 'pagi' ? DZIKIR_META.pagi : DZIKIR_META.petang;
  const isChecklistDone = activeMode === 'pagi' ? todayDzikirPagiDone : todayDzikirPetangDone;

  const completedCount = !isDoaTab
    ? list.filter((d) => (counts[d.id] ?? 0) >= d.count).length
    : 0;
  const allCompleted = !isDoaTab && completedCount === list.length && list.length > 0;
  const progressPercent = !isDoaTab
    ? Math.round((completedCount / Math.max(1, list.length)) * 100)
    : 0;

  const filteredDoa = DOA_HARIAN_LIST.filter((d) => {
    if (doaFilter !== 'semua' && d.group !== doaFilter) return false;
    const q = doaQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      d.title.toLowerCase().includes(q) ||
      d.meaning.toLowerCase().includes(q) ||
      d.latin.toLowerCase().includes(q)
    );
  });

  const incrementItem = (id: string, target: number, delta = 1) => {
    if (activeMode !== 'pagi' && activeMode !== 'petang') return;
    setCounts((prev) => {
      const current = prev[id] ?? 0;
      const next = Math.min(target, current + delta);
      const updated = { ...prev, [id]: next };

      const nowAllDone = list.every((item) => (updated[item.id] ?? 0) >= item.count);
      if (nowAllDone && !isChecklistDone) {
        onMarkChecklistDone(activeMode, true);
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
            <h1 className="dzikir-main-title">
              {isDoaTab ? 'Doa & Dzikir Sehari-hari' : meta.title}
            </h1>
            <p className="dzikir-time-hint">
              {isDoaTab
                ? 'Kumpulan doa-doa shahih Nabi ﷺ untuk kebaikan hati dan aktivitas harian'
                : meta.timeHint}
            </p>
          </div>

          <div
            className="dzikir-period-switch three-col"
            role="tablist"
            aria-label="Pilih kategori dzikir dan doa"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'pagi'}
              className={`dzikir-tab ${activeMode === 'pagi' ? 'active' : ''}`}
              onClick={() => setActiveMode('pagi')}
            >
              <Sun size={15} />
              Pagi
              {todayDzikirPagiDone && <Check size={13} />}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'petang'}
              className={`dzikir-tab ${activeMode === 'petang' ? 'active' : ''}`}
              onClick={() => setActiveMode('petang')}
            >
              <Sunset size={15} />
              Petang
              {todayDzikirPetangDone && <Check size={13} />}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeMode === 'doa'}
              className={`dzikir-tab ${activeMode === 'doa' ? 'active' : ''}`}
              onClick={() => setActiveMode('doa')}
            >
              <BookHeart size={15} />
              Doa Harian
            </button>
          </div>
        </div>

        {/* Progress Bar (Pagi & Petang) OR Search & Category Filters (Doa Harian) */}
        {!isDoaTab ? (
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
        ) : (
          <div className="section-stack" style={{ gap: 10 }}>
            <div className="quran-search-wrap">
              <Search size={16} className="quran-search-icon" />
              <input
                type="search"
                className="form-input quran-search-input"
                placeholder="Cari doa (misal: wudhu, hujan, sakit, tidur, adzan, utang)..."
                value={doaQuery}
                onChange={(e) => setDoaQuery(e.target.value)}
              />
            </div>

            <div className="doa-filter-chips">
              {(Object.keys(DOA_GROUP_LABELS) as DoaGroup[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`doa-chip ${doaFilter === g ? 'active' : ''}`}
                  onClick={() => setDoaFilter(g)}
                >
                  {DOA_GROUP_LABELS[g]}
                </button>
              ))}
            </div>

            <div className="dzikir-progress-meta">
              <span>
                Menampilkan <strong>{filteredDoa.length}</strong> dari {DOA_HARIAN_LIST.length} doa
              </span>
              <span style={{ display: 'inline-flex', gap: 10, flexWrap: 'wrap' }}>
                {DOA_HARIAN_LINKS.map((link) => (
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
          </div>
        )}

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
              {isDoaTab ? 'Arti' : 'Arti & Faedah'}
            </button>
            <div className="font-size-stepper" aria-label="Ukuran huruf Arab">
              <Type size={14} />
              <button
                type="button"
                onClick={() =>
                  setArabicScale((s) => Math.max(0.85, Number((s - 0.1).toFixed(2))))
                }
                aria-label="Perkecil teks Arab"
              >
                A-
              </button>
              <button
                type="button"
                onClick={() =>
                  setArabicScale((s) => Math.min(1.4, Number((s + 0.1).toFixed(2))))
                }
                aria-label="Perbesar teks Arab"
              >
                A+
              </button>
            </div>
          </div>

          {!isDoaTab && (
            <div className="dzikir-controls-group">
              <button
                type="button"
                className={`btn btn-sm ${isChecklistDone ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => onMarkChecklistDone(activeMode, !isChecklistDone)}
              >
                <CheckCircle2 size={15} />
                {isChecklistDone ? 'Tercatat di Checklist' : 'Tandai Selesai'}
              </button>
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
          )}
        </div>
      </section>

      {/* Content Cards */}
      {isDoaTab ? (
        <div className="section-stack" style={{ gap: 12 }}>
          {filteredDoa.map((doa, idx) => {
            const isCardExpanded = Boolean(expandedCards[doa.id]);
            const displayLatin = showLatin || isCardExpanded;
            const displayTrans = showTranslation || isCardExpanded;

            return (
              <article key={doa.id} className="dzikir-card">
                <div className="dzikir-card-head-v2">
                  <div className="dzikir-card-meta-row">
                    <span className="dzikir-num">{idx + 1}</span>
                    <span className="optional-tag">{DOA_GROUP_LABELS[doa.group]}</span>
                  </div>
                  <h2 className="dzikir-card-title">{doa.title}</h2>
                  <span className="dzikir-ref">{doa.source}</span>
                </div>

                <div
                  className="dzikir-arabic arabic-text"
                  dir="rtl"
                  lang="ar"
                  style={{ fontSize: `calc(1.5rem * var(--arabic-scale, 1) * ${arabicScale})` }}
                >
                  {doa.arabic}
                </div>

                {(!showLatin || !showTranslation) && (
                  <button
                    type="button"
                    className="card-detail-toggle"
                    onClick={() => toggleCardDetail(doa.id)}
                  >
                    <span>{isCardExpanded ? 'Sembunyikan Latin & Arti' : 'Lihat Latin & Arti'}</span>
                    {isCardExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>
                )}

                {displayLatin && <p className="dzikir-latin">{doa.latin}</p>}

                {displayTrans && (
                  <div className="dzikir-translation-box" style={{ marginBottom: 0 }}>
                    <p className="dzikir-translation">
                      <strong>Artinya:</strong> {doa.meaning}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <>
          <div className="section-stack" style={{ gap: 12 }}>
            {list.map((item, idx) => {
              const current = counts[item.id] ?? 0;
              const isDone = current >= item.count;
              const remaining = Math.max(0, item.count - current);
              const pct = Math.min(100, Math.round((current / Math.max(1, item.count)) * 100));
              const isCardExpanded = Boolean(expandedCards[item.id]);
              const displayLatin = showLatin || isCardExpanded;
              const displayTrans = showTranslation || isCardExpanded;

              return (
                <article key={item.id} className={`dzikir-card ${isDone ? 'done' : ''}`}>
                  <div className="dzikir-card-head-v2">
                    <div className="dzikir-card-meta-row">
                      <span className="dzikir-num">{idx + 1}</span>
                      <span className={`dzikir-count-badge ${isDone ? 'done' : ''}`}>
                        {isDone ? 'Selesai ✓' : item.countLabel}
                      </span>
                    </div>
                    <h2 className="dzikir-card-title">{item.title}</h2>
                    {item.source && <span className="dzikir-ref">{item.source}</span>}
                  </div>

                  <div
                    className="dzikir-arabic arabic-text"
                    dir="rtl"
                    lang="ar"
                    style={{ fontSize: `calc(1.5rem * var(--arabic-scale, 1) * ${arabicScale})` }}
                  >
                    {item.arabic}
                  </div>

                  {(!showLatin || !showTranslation) && (
                    <button
                      type="button"
                      className="card-detail-toggle"
                      onClick={() => toggleCardDetail(item.id)}
                    >
                      <span>
                        {isCardExpanded
                          ? 'Sembunyikan Latin & Arti'
                          : 'Lihat Latin, Arti & Keutamaan'}
                      </span>
                      {isCardExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
                  )}

                  {displayLatin && <p className="dzikir-latin">{item.latin}</p>}

                  {displayTrans && (
                    <div className="dzikir-translation-box">
                      <p className="dzikir-translation">
                        <strong>Artinya:</strong> {item.translation}
                      </p>
                      <p className="dzikir-faedah">
                        <strong>Keutamaan:</strong> {item.faedah}
                      </p>
                    </div>
                  )}

                  {/* Clean Symmetrical Tap Counter */}
                  <div className="dzikir-counter-stack">
                    <button
                      type="button"
                      className={`dzikir-tap-btn ${isDone ? 'done' : ''}`}
                      onClick={() =>
                        isDone ? resetItem(item.id) : incrementItem(item.id, item.count, 1)
                      }
                    >
                      {!isDone && current > 0 && (
                        <span
                          className="dzikir-tap-fill"
                          style={{ width: `${pct}%` }}
                          aria-hidden="true"
                        />
                      )}
                      <span className="dzikir-tap-label">
                        {isDone ? (
                          <>
                            <Check size={16} />
                            Selesai ({item.count}/{item.count}) · Ulang
                          </>
                        ) : (
                          <>
                            Ketuk Hitung · {current} / {item.count}
                          </>
                        )}
                      </span>
                    </button>

                    {!isDone && item.count >= 10 && (
                      <div className="dzikir-quick-row">
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() =>
                            incrementItem(item.id, item.count, item.count >= 100 ? 10 : 5)
                          }
                        >
                          +{item.count >= 100 ? 10 : 5}
                        </button>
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

          {allCompleted && (
            <div className="status-banner success">
              <CheckCircle2 size={20} style={{ color: 'var(--primary)', flexShrink: 0 }} />
              <div>
                <strong>Alhamdulillah!</strong> Seluruh bacaan {meta.title} telah selesai dibaca
                dan otomatis dicatat pada checklist hari ini.
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
