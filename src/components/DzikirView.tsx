import React, { useState } from 'react';
import {
  BookHeart,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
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

export type DzikirTabMode = 'pagi' | 'petang' | 'doa';

interface DzikirViewProps {
  todayDzikirPagiDone: boolean;
  todayDzikirPetangDone: boolean;
  onMarkChecklistDone: (period: 'pagi' | 'petang', done: boolean) => void;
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

  // Optional by default so reading & scrolling stays clean and fast
  const [showLatin, setShowLatin] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [arabicScale, setArabicScale] = useState<number>(1);

  const toggleCardDetail = (id: string) => {
    setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isDoaTab = activeMode === 'doa';
  const list = activeMode === 'pagi' ? DZIKIR_PAGI : DZIKIR_PETANG;
  const meta = activeMode === 'pagi' ? DZIKIR_META.pagi : DZIKIR_META.petang;
  const isChecklistDone = activeMode === 'pagi' ? todayDzikirPagiDone : todayDzikirPetangDone;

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

        {/* Source / Filter Strip */}
        {!isDoaTab ? (
          <div className="dzikir-progress-meta">
            <span>
              Total <strong>{list.length} bacaan</strong> sesuai sunnah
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
            <button
              type="button"
              className={`btn btn-sm ${isChecklistDone ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => onMarkChecklistDone(activeMode, !isChecklistDone)}
            >
              <CheckCircle2 size={15} />
              {isChecklistDone ? 'Tercatat di Checklist' : 'Tandai Selesai di Checklist'}
            </button>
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
                    style={{ marginBottom: displayLatin || displayTrans ? 10 : 0 }}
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
              const isCardExpanded = Boolean(expandedCards[item.id]);
              const displayLatin = showLatin || isCardExpanded;
              const displayTrans = showTranslation || isCardExpanded;

              return (
                <article key={item.id} className="dzikir-card">
                  <div className="dzikir-card-head-v2">
                    <div className="dzikir-card-meta-row">
                      <span className="dzikir-num">{idx + 1}</span>
                      <span className="dzikir-count-badge">{item.countLabel}</span>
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
                      style={{ marginBottom: displayLatin || displayTrans ? 10 : 0 }}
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
                    <div className="dzikir-translation-box" style={{ marginBottom: 0 }}>
                      <p className="dzikir-translation">
                        <strong>Artinya:</strong> {item.translation}
                      </p>
                      <p className="dzikir-faedah">
                        <strong>Keutamaan:</strong> {item.faedah}
                      </p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          <section
            className="card"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <h3 className="card-title">Selesai Membaca {meta.title}?</h3>
              <p className="card-subtitle">
                Tandai di checklist hari ini untuk mencatat konsistensi ibadah Anda
              </p>
            </div>
            <button
              type="button"
              className={`btn ${isChecklistDone ? 'btn-outline' : 'btn-primary'}`}
              onClick={() => onMarkChecklistDone(activeMode, !isChecklistDone)}
            >
              <CheckCircle2 size={16} />
              {isChecklistDone ? 'Sudah Tercatat ✓' : 'Tandai Selesai di Checklist'}
            </button>
          </section>
        </>
      )}
    </div>
  );
};
