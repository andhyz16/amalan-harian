import React, { useState } from 'react';
import { BookOpen, ExternalLink, Sparkles, Type } from 'lucide-react';
import { BACAAN_SHOLAT_STEPS, SHOLAT_REFERENCE_URL } from '../data/bacaanSholat';

interface SholatViewProps {
  onOpenDzikirSholat: () => void;
  onOpenQuranFatihah: () => void;
}

export const SholatView: React.FC<SholatViewProps> = ({
  onOpenDzikirSholat,
  onOpenQuranFatihah,
}) => {
  const [showLatin, setShowLatin] = useState(true);
  const [showMeaning, setShowMeaning] = useState(true);
  const [arabicScale, setArabicScale] = useState(1);

  return (
    <div className="section-stack">
      <section className="dzikir-header-card">
        <div className="dzikir-top-row">
          <div>
            <h1 className="dzikir-main-title">Bacaan Sholat Sesuai Sunnah</h1>
            <p className="dzikir-time-hint">
              Urutan bacaan lengkap dari Takbiratul Ihram hingga Salam berdasarkan hadits shahih
            </p>
          </div>
          <a
            href={SHOLAT_REFERENCE_URL}
            target="_blank"
            rel="noreferrer"
            className="btn btn-outline btn-sm"
          >
            Sumber Muslim.or.id <ExternalLink size={13} />
          </a>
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
              Arti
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

          <button type="button" className="btn btn-primary btn-sm" onClick={onOpenDzikirSholat}>
            <Sparkles size={14} />
            Lanjut Dzikir Setelah Sholat
          </button>
        </div>
      </section>

      <div className="section-stack" style={{ gap: 14 }}>
        {BACAAN_SHOLAT_STEPS.map((step) => (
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

            <div className="section-stack" style={{ gap: 12 }}>
              {step.variants.map((variant, idx) => (
                <div key={idx} className="sholat-variant-box">
                  {variant.label && <div className="sholat-variant-label">{variant.label}</div>}
                  <div
                    className="dzikir-arabic arabic-text"
                    dir="rtl"
                    lang="ar"
                    style={{
                      fontSize: `calc(1.48rem * var(--arabic-scale, 1) * ${arabicScale})`,
                      marginBottom: 10,
                    }}
                  >
                    {variant.arabic}
                  </div>
                  {showLatin && <p className="dzikir-latin" style={{ marginBottom: 6 }}>{variant.latin}</p>}
                  {showMeaning && (
                    <p className="dzikir-translation" style={{ margin: 0 }}>
                      <strong>Artinya:</strong> {variant.meaning}
                    </p>
                  )}
                  {variant.note && (
                    <p className="dzikir-faedah" style={{ marginTop: 6 }}>
                      {variant.note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>

      {/* Quick jump to Dzikir Setelah Sholat */}
      <section className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h3 className="card-title">Selesai Sholat?</h3>
          <p className="card-subtitle">Lanjutkan dengan bacaan Dzikir Setelah Sholat sesuai sunnah</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={onOpenDzikirSholat}>
          <Sparkles size={16} />
          Buka Dzikir Setelah Sholat
        </button>
      </section>
    </div>
  );
};
