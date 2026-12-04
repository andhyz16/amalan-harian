import React, { useState } from 'react';
import {
  BookOpen,
  BookText,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Sparkles,
  Type,
} from 'lucide-react';
import { BACAAN_SHOLAT_STEPS, SHOLAT_REFERENCES } from '../data/bacaanSholat';
import { DZIKIR_META, DZIKIR_SHOLAT } from '../data/dzikir';

interface SholatViewProps {
  onOpenQuranFatihah: () => void;
}

export const SholatView: React.FC<SholatViewProps> = ({ onOpenQuranFatihah }) => {
  const [subTab, setSubTab] = useState<'bacaan' | 'dzikir'>('bacaan');
  const [showLatin, setShowLatin] = useState(false);
  const [showMeaning, setShowMeaning] = useState(false);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [arabicScale, setArabicScale] = useState(1);

  const toggleCardDetail = (id: string) => {
    setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const dzikirMeta = DZIKIR_META.sholat;

  return (
    <div className="section-stack">
      <section className="dzikir-header-card">
        <div className="dzikir-top-row">
          <div>
            <h1 className="dzikir-main-title">
              {subTab === 'bacaan' ? 'Bacaan Sholat Sesuai Sunnah' : dzikirMeta.title}
            </h1>
            <p className="dzikir-time-hint">
              {subTab === 'bacaan'
                ? 'Urutan bacaan lengkap dari Takbiratul Ihram hingga Salam berdasarkan hadits shahih'
                : dzikirMeta.timeHint}
            </p>
          </div>

          <div className="dzikir-period-switch" role="tablist" aria-label="Pilih panduan sholat">
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'bacaan'}
              className={`dzikir-tab ${subTab === 'bacaan' ? 'active' : ''}`}
              onClick={() => setSubTab('bacaan')}
            >
              <BookText size={15} />
              Bacaan Sholat
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'dzikir'}
              className={`dzikir-tab ${subTab === 'dzikir' ? 'active' : ''}`}
              onClick={() => setSubTab('dzikir')}
            >
              <Sparkles size={15} />
              Dzikir Ba’da Sholat
            </button>
          </div>
        </div>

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
              className={`btn btn-sm ${showMeaning ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setShowMeaning((v) => !v)}
            >
              {subTab === 'bacaan' ? 'Arti' : 'Arti & Faedah'}
            </button>
            <div className="font-size-stepper" aria-label="Ukuran huruf Arab">
              <Type size={14} />
              <button
                type="button"
                onClick={() =>
                  setArabicScale((s) => Math.max(0.85, Number((s - 0.1).toFixed(2))))
                }
              >
                A-
              </button>
              <button
                type="button"
                onClick={() =>
                  setArabicScale((s) => Math.min(1.4, Number((s + 0.1).toFixed(2))))
                }
              >
                A+
              </button>
            </div>
          </div>
        </div>

        <div className="sholat-refs-row">
          <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            Rujukan:
          </span>
          {(subTab === 'bacaan' ? SHOLAT_REFERENCES : dzikirMeta.links).map((ref) => (
            <a
              key={ref.url}
              href={ref.url}
              target="_blank"
              rel="noreferrer"
              className="dzikir-source-link"
              style={{ fontSize: '0.75rem' }}
            >
              {ref.label} <ExternalLink size={11} />
            </a>
          ))}
        </div>
      </section>

      {subTab === 'bacaan' ? (
        <>
          <div className="section-stack" style={{ gap: 12 }}>
            {BACAAN_SHOLAT_STEPS.map((step) => {
              const isCardExpanded = Boolean(expandedCards[step.id]);
              const displayLatin = showLatin || isCardExpanded;
              const displayMeaning = showMeaning || isCardExpanded;

              return (
                <article key={step.id} className="dzikir-card">
                  <div className="dzikir-card-head-v2" style={{ marginBottom: 12 }}>
                    <div className="dzikir-card-meta-row">
                      <span className="dzikir-num">{step.stepNumber}</span>
                      <span className="dzikir-ref">Urutan ke-{step.stepNumber}</span>
                    </div>
                    <h2 className="dzikir-card-title">{step.title}</h2>
                    <p className="dzikir-time-hint" style={{ marginTop: 3 }}>
                      {step.summary}
                    </p>
                  </div>

                  {step.openFatihahLink && (
                    <div style={{ marginBottom: 12 }}>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={onOpenQuranFatihah}
                      >
                        <BookOpen size={14} />
                        Buka Surah Al-Fatihah di Menu Al-Qur’an
                      </button>
                    </div>
                  )}

                  <div className="section-stack" style={{ gap: 10 }}>
                    {step.variants.map((variant, idx) => (
                      <div key={idx} className="sholat-variant-box">
                        <div className="sholat-variant-head">
                          <div className="sholat-variant-label">{variant.label}</div>
                          {variant.source && (
                            <span className="sholat-variant-source">{variant.source}</span>
                          )}
                        </div>
                        <div
                          className="dzikir-arabic arabic-text"
                          dir="rtl"
                          lang="ar"
                          style={{
                            fontSize: `calc(1.48rem * var(--arabic-scale, 1) * ${arabicScale})`,
                            marginBottom: displayLatin || displayMeaning ? 10 : 0,
                          }}
                        >
                          {variant.arabic}
                        </div>
                        {displayLatin && (
                          <p className="dzikir-latin" style={{ marginBottom: 6 }}>
                            {variant.latin}
                          </p>
                        )}
                        {displayMeaning && (
                          <p className="dzikir-translation" style={{ margin: 0 }}>
                            <strong>Artinya:</strong> {variant.meaning}
                          </p>
                        )}
                        {displayMeaning && variant.note && (
                          <p className="dzikir-faedah" style={{ marginTop: 6 }}>
                            {variant.note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  {(!showLatin || !showMeaning) && (
                    <button
                      type="button"
                      className="card-detail-toggle"
                      style={{ marginTop: 10, marginBottom: 0 }}
                      onClick={() => toggleCardDetail(step.id)}
                    >
                      <span>{isCardExpanded ? 'Sembunyikan Latin & Arti' : 'Lihat Latin & Arti'}</span>
                      {isCardExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                    </button>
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
              <h3 className="card-title">Selesai Salam?</h3>
              <p className="card-subtitle">
                Lanjutkan dengan Dzikir Setelah Sholat sesuai tuntunan Nabi ﷺ
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setSubTab('dzikir');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <Sparkles size={16} />
              Lanjut Dzikir Ba’da Sholat
            </button>
          </section>
        </>
      ) : (
        <div className="section-stack" style={{ gap: 12 }}>
          {DZIKIR_SHOLAT.map((item, idx) => {
            const isCardExpanded = Boolean(expandedCards[item.id]);
            const displayLatin = showLatin || isCardExpanded;
            const displayMeaning = showMeaning || isCardExpanded;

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
                  style={{
                    fontSize: `calc(1.5rem * var(--arabic-scale, 1) * ${arabicScale})`,
                  }}
                >
                  {item.arabic}
                </div>

                {(!showLatin || !showMeaning) && (
                  <button
                    type="button"
                    className="card-detail-toggle"
                    style={{ marginBottom: displayLatin || displayMeaning ? 10 : 0 }}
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

                {displayMeaning && (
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
      )}
    </div>
  );
};
