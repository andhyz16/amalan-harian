import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Plus,
  RefreshCw,
  Search,
  Type,
} from 'lucide-react';
import { JUZ_LIST } from '../data/juzList';

interface SurahSummary {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
  tempatTurun: string;
  arti: string;
}

interface AyatItem {
  nomorAyat: number;
  teksArab: string;
  teksLatin: string;
  teksIndonesia: string;
}

interface SurahDetail extends SurahSummary {
  ayat: AyatItem[];
}

interface BookmarkState {
  surahNomor: number;
  surahNama: string;
  ayatNomor: number;
}

interface QuranViewProps {
  initialSurah?: number | null;
  onConsumeInitialSurah?: () => void;
  onAddTilawahPage: () => void;
}

const SURAH_LIST_CACHE_KEY = 'istiqamah_quran_surah_list_v1';
const BOOKMARK_KEY = 'istiqamah_quran_bookmark_v1';

function loadBookmark(): BookmarkState | null {
  try {
    const raw = localStorage.getItem(BOOKMARK_KEY);
    return raw ? (JSON.parse(raw) as BookmarkState) : null;
  } catch {
    return null;
  }
}

export const QuranView: React.FC<QuranViewProps> = ({
  initialSurah,
  onConsumeInitialSurah,
  onAddTilawahPage,
}) => {
  const [browseMode, setBrowseMode] = useState<'juz' | 'surah'>('juz');
  const [surahs, setSurahs] = useState<SurahSummary[]>(() => {
    try {
      const cached = localStorage.getItem(SURAH_LIST_CACHE_KEY);
      return cached ? (JSON.parse(cached) as SurahSummary[]) : [];
    } catch {
      return [];
    }
  });
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [activeSurah, setActiveSurah] = useState<SurahDetail | null>(null);
  const [surahLoading, setSurahLoading] = useState(false);
  const [surahError, setSurahError] = useState<string | null>(null);
  const [pendingScrollAyat, setPendingScrollAyat] = useState<number | null>(null);

  const [showLatin, setShowLatin] = useState(false);
  const [showTranslation, setShowTranslation] = useState(true);
  const [arabicScale, setArabicScale] = useState(1);
  const [bookmark, setBookmark] = useState<BookmarkState | null>(loadBookmark);

  const surahCacheRef = useRef<Map<number, SurahDetail>>(new Map());

  const fetchSurahList = async () => {
    setListLoading(true);
    setListError(null);
    try {
      const res = await fetch('https://equran.id/api/v2/surat');
      if (!res.ok) throw new Error('Gagal memuat daftar surah.');
      const json = (await res.json()) as { data?: SurahSummary[] };
      if (!Array.isArray(json.data)) throw new Error('Format data surah tidak sesuai.');
      setSurahs(json.data);
      try {
        localStorage.setItem(SURAH_LIST_CACHE_KEY, JSON.stringify(json.data));
      } catch {
        // Ignore cache error
      }
    } catch {
      setListError('Tidak dapat memuat daftar surah. Periksa koneksi internet Anda lalu coba lagi.');
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    if (surahs.length === 0) {
      void fetchSurahList();
    }
  }, [surahs.length]);

  useEffect(() => {
    if (initialSurah) {
      void openSurah(initialSurah);
      onConsumeInitialSurah?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSurah]);

  const openSurah = async (surahNomor: number, scrollToAyat?: number) => {
    setSurahError(null);
    setPendingScrollAyat(scrollToAyat ?? null);

    const cached = surahCacheRef.current.get(surahNomor);
    if (cached) {
      setActiveSurah(cached);
      if (!scrollToAyat) window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSurahLoading(true);
    try {
      const res = await fetch(`https://equran.id/api/v2/surat/${surahNomor}`);
      if (!res.ok) throw new Error('Gagal memuat isi surah.');
      const json = (await res.json()) as { data?: SurahDetail };
      if (!json.data || !Array.isArray(json.data.ayat)) {
        throw new Error('Data ayat tidak ditemukan.');
      }
      surahCacheRef.current.set(surahNomor, json.data);
      setActiveSurah(json.data);
      if (!scrollToAyat) window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setSurahError('Gagal memuat isi surah. Pastikan perangkat terhubung ke internet.');
    } finally {
      setSurahLoading(false);
    }
  };

  // Scroll to target ayat when opened via Juz or Bookmark
  useEffect(() => {
    if (!activeSurah || !pendingScrollAyat) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`ayat-${activeSurah.nomor}-${pendingScrollAyat}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      setPendingScrollAyat(null);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [activeSurah, pendingScrollAyat]);

  const saveBookmark = (surahNomor: number, surahNama: string, ayatNomor: number) => {
    const next: BookmarkState = { surahNomor, surahNama, ayatNomor };
    setBookmark(next);
    try {
      localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter(
      (s) =>
        s.namaLatin.toLowerCase().includes(q) ||
        s.arti.toLowerCase().includes(q) ||
        String(s.nomor) === q
    );
  }, [surahs, searchQuery]);

  // Reader View when a Surah is selected
  if (activeSurah || surahLoading) {
    return (
      <div className="section-stack">
        <section className="dzikir-header-card">
          <div className="quran-reader-top">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setActiveSurah(null);
                setSurahError(null);
              }}
            >
              <ArrowLeft size={15} />
              Daftar Juz / Surah
            </button>

            {activeSurah && (
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={activeSurah.nomor <= 1 || surahLoading}
                  onClick={() => void openSurah(activeSurah.nomor - 1)}
                  aria-label="Surah sebelumnya"
                >
                  <ChevronLeft size={15} />
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={activeSurah.nomor >= 114 || surahLoading}
                  onClick={() => void openSurah(activeSurah.nomor + 1)}
                  aria-label="Surah berikutnya"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            )}
          </div>

          {activeSurah && (
            <>
              <div className="quran-surah-banner">
                <div className="quran-surah-ar arabic-text">{activeSurah.nama}</div>
                <h1 className="dzikir-main-title" style={{ marginTop: 2 }}>
                  {activeSurah.nomor}. {activeSurah.namaLatin}
                </h1>
                <p className="dzikir-time-hint">
                  {activeSurah.arti} · {activeSurah.tempatTurun} · {activeSurah.jumlahAyat} ayat
                </p>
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
                    className={`btn btn-sm ${showTranslation ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setShowTranslation((v) => !v)}
                  >
                    Terjemahan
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
                        setArabicScale((s) => Math.min(1.5, Number((s + 0.1).toFixed(2))))
                      }
                    >
                      A+
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={onAddTilawahPage}
                >
                  <Plus size={14} />
                  +1 Halaman Tilawah
                </button>
              </div>
            </>
          )}
        </section>

        {surahLoading && (
          <div className="card" style={{ textAlign: 'center', padding: 36 }}>
            <RefreshCw size={22} className="spin" style={{ color: 'var(--primary)' }} />
            <p style={{ marginTop: 10, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              Memuat ayat-ayat Al-Qur’an...
            </p>
          </div>
        )}

        {surahError && (
          <div className="card" style={{ textAlign: 'center' }}>
            <p style={{ color: 'var(--danger)', marginBottom: 12 }}>{surahError}</p>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setActiveSurah(null)}
            >
              Kembali ke Daftar
            </button>
          </div>
        )}

        {!surahLoading && activeSurah && (
          <>
            {activeSurah.nomor !== 1 && activeSurah.nomor !== 9 && (
              <div className="quran-bismillah arabic-text">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </div>
            )}

            <div className="section-stack" style={{ gap: 12 }}>
              {activeSurah.ayat.map((ayat) => {
                const isBookmarked =
                  bookmark?.surahNomor === activeSurah.nomor &&
                  bookmark?.ayatNomor === ayat.nomorAyat;

                return (
                  <article
                    key={ayat.nomorAyat}
                    id={`ayat-${activeSurah.nomor}-${ayat.nomorAyat}`}
                    className={`quran-ayat-card ${isBookmarked ? 'bookmarked' : ''}`}
                  >
                    <div className="quran-ayat-head">
                      <span className="quran-ayat-num">
                        {activeSurah.nomor}:{ayat.nomorAyat}
                      </span>
                      <button
                        type="button"
                        className={`quran-bookmark-btn ${isBookmarked ? 'active' : ''}`}
                        onClick={() =>
                          saveBookmark(activeSurah.nomor, activeSurah.namaLatin, ayat.nomorAyat)
                        }
                        title="Tandai terakhir dibaca"
                      >
                        {isBookmarked ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                        <span>{isBookmarked ? 'Terakhir Dibaca' : 'Tandai'}</span>
                      </button>
                    </div>

                    <div
                      className="quran-ayat-ar arabic-text"
                      dir="rtl"
                      lang="ar"
                      style={{
                        fontSize: `calc(1.6rem * var(--arabic-scale, 1) * ${arabicScale})`,
                      }}
                    >
                      {ayat.teksArab}
                    </div>

                    {showLatin && <p className="dzikir-latin">{ayat.teksLatin}</p>}
                    {showTranslation && (
                      <p className="quran-ayat-id">{ayat.teksIndonesia}</p>
                    )}
                  </article>
                );
              })}
            </div>

            <div className="card" style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-outline"
                disabled={activeSurah.nomor <= 1}
                onClick={() => void openSurah(activeSurah.nomor - 1)}
              >
                <ChevronLeft size={16} />
                Surah Sebelumnya
              </button>
              <button type="button" className="btn btn-primary" onClick={onAddTilawahPage}>
                <Plus size={16} />
                Catat +1 Halaman Tilawah
              </button>
              <button
                type="button"
                className="btn btn-outline"
                disabled={activeSurah.nomor >= 114}
                onClick={() => void openSurah(activeSurah.nomor + 1)}
              >
                Surah Berikutnya
                <ChevronRight size={16} />
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  // Index View (30 Juz & 114 Surah)
  return (
    <div className="section-stack">
      <section className="dzikir-header-card">
        <div className="dzikir-top-row">
          <div>
            <h1 className="dzikir-main-title">Al-Qur’an 30 Juz</h1>
            <p className="dzikir-time-hint">
              Lengkap 30 Juz & 114 Surah dengan terjemahan Indonesia dan penanda terakhir dibaca
            </p>
          </div>

          <div className="dzikir-period-switch" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={browseMode === 'juz'}
              className={`dzikir-tab ${browseMode === 'juz' ? 'active' : ''}`}
              onClick={() => setBrowseMode('juz')}
            >
              30 Juz
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={browseMode === 'surah'}
              className={`dzikir-tab ${browseMode === 'surah' ? 'active' : ''}`}
              onClick={() => setBrowseMode('surah')}
            >
              114 Surah
            </button>
          </div>
        </div>

        {bookmark && (
          <button
            type="button"
            className="quran-last-read-banner"
            onClick={() => void openSurah(bookmark.surahNomor, bookmark.ayatNomor)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <BookmarkCheck size={18} style={{ color: 'var(--primary)' }} />
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Lanjutkan Terakhir Dibaca
                </div>
                <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text)' }}>
                  QS. {bookmark.surahNama} · Ayat {bookmark.ayatNomor}
                </div>
              </div>
            </div>
            <ChevronRight size={18} style={{ color: 'var(--primary)' }} />
          </button>
        )}

        {browseMode === 'surah' && (
          <div className="quran-search-wrap">
            <Search size={16} className="quran-search-icon" />
            <input
              type="search"
              className="form-input quran-search-input"
              placeholder="Cari nama surah, arti, atau nomor (misal: Al-Kahfi, Yasin, 67)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        )}
      </section>

      {browseMode === 'juz' ? (
        <section className="juz-grid">
          {JUZ_LIST.map((j) => (
            <button
              key={j.juz}
              type="button"
              className="juz-card"
              onClick={() => void openSurah(j.surah, j.ayat)}
            >
              <span className="juz-badge">Juz {j.juz}</span>
              <span className="juz-start-label">Mulai {j.label}</span>
            </button>
          ))}
        </section>
      ) : (
        <>
          {listLoading && surahs.length === 0 && (
            <div className="card" style={{ textAlign: 'center', padding: 32 }}>
              <RefreshCw size={22} className="spin" style={{ color: 'var(--primary)' }} />
              <p style={{ marginTop: 10, color: 'var(--text-muted)' }}>Memuat 114 Surah...</p>
            </div>
          )}

          {listError && (
            <div className="card" style={{ textAlign: 'center' }}>
              <p style={{ color: 'var(--danger)', marginBottom: 12 }}>{listError}</p>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => void fetchSurahList()}>
                Coba Muat Ulang
              </button>
            </div>
          )}

          <section className="surah-grid">
            {filteredSurahs.map((s) => (
              <button
                key={s.nomor}
                type="button"
                className="surah-card"
                onClick={() => void openSurah(s.nomor)}
              >
                <span className="surah-num">{s.nomor}</span>
                <div className="surah-meta">
                  <div className="surah-latin">{s.namaLatin}</div>
                  <div className="surah-sub">
                    {s.arti} · {s.jumlahAyat} ayat
                  </div>
                </div>
                <span className="surah-ar arabic-text">{s.nama}</span>
              </button>
            ))}
          </section>

          {!listLoading && surahs.length > 0 && filteredSurahs.length === 0 && (
            <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
              <BookOpen size={20} style={{ marginBottom: 6 }} />
              <div>Surah tidak ditemukan untuk kata kunci “{searchQuery}”.</div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
