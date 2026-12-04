import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileText,
  List,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Type,
  X,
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

interface MushafPageMeta {
  juz: number;
  surahName: string;
}

interface QuranViewProps {
  initialSurah?: number | null;
  onConsumeInitialSurah?: () => void;
  onAddTilawahPage: () => void;
}

const SURAH_LIST_CACHE_KEY = 'istiqamah_quran_surah_list_v1';
const BOOKMARK_KEY = 'istiqamah_quran_bookmark_v1';
const MUSHAF_BOOKMARK_KEY = 'istiqamah_mushaf_bookmark_v2';
const MUSHAF_LAST_PAGE_KEY = 'istiqamah_mushaf_last_page_v2';
const QURAN_MODE_KEY = 'istiqamah_quran_mode_v1';

function pad3(n: number): string {
  return String(n).padStart(3, '0');
}

function getMushafImageUrl(page: number): string {
  return `https://cdn.jsdelivr.net/gh/GovarJabbar/Quran-PNG@master/${pad3(page)}.png`;
}

function getJuzForPage(page: number): number {
  let juz = 1;
  for (const j of JUZ_LIST) {
    if (page >= j.mushafPage) juz = j.juz;
    else break;
  }
  return juz;
}

function loadBookmark(): BookmarkState | null {
  try {
    const raw = localStorage.getItem(BOOKMARK_KEY);
    return raw ? (JSON.parse(raw) as BookmarkState) : null;
  } catch {
    return null;
  }
}

function loadMushafBookmark(): number | null {
  try {
    const raw = localStorage.getItem(MUSHAF_BOOKMARK_KEY);
    if (!raw) return null;
    const val = Number(raw);
    return val >= 1 && val <= 604 ? val : null;
  } catch {
    return null;
  }
}

function loadMushafLastPage(): number {
  try {
    const val = Number(localStorage.getItem(MUSHAF_LAST_PAGE_KEY));
    if (val >= 1 && val <= 604) return val;
    const bm = loadMushafBookmark();
    return bm ?? 1;
  } catch {
    return 1;
  }
}

export const QuranView: React.FC<QuranViewProps> = ({
  initialSurah,
  onConsumeInitialSurah,
  onAddTilawahPage,
}) => {
  const [readMode, setReadMode] = useState<'ayat' | 'mushaf'>(() => {
    try {
      return localStorage.getItem(QURAN_MODE_KEY) === 'mushaf' ? 'mushaf' : 'ayat';
    } catch {
      return 'ayat';
    }
  });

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

  // Per-Ayat Reader State
  const [activeSurah, setActiveSurah] = useState<SurahDetail | null>(null);
  const [surahLoading, setSurahLoading] = useState(false);
  const [surahError, setSurahError] = useState<string | null>(null);
  const [pendingScrollAyat, setPendingScrollAyat] = useState<number | null>(null);

  const [showLatin, setShowLatin] = useState(false);
  const [showTranslation, setShowTranslation] = useState(true);
  const [arabicScale, setArabicScale] = useState(1);
  const [bookmark, setBookmark] = useState<BookmarkState | null>(loadBookmark);

  // Mushaf 15-Line Page State (1..604)
  const [mushafPage, setMushafPage] = useState<number>(loadMushafLastPage);
  const [mushafBookmark, setMushafBookmark] = useState<number | null>(loadMushafBookmark);
  const [mushafImgLoaded, setMushafImgLoaded] = useState(false);
  const [mushafImgError, setMushafImgError] = useState(false);
  const [mushafMenuOpen, setMushafMenuOpen] = useState(false);
  const [pageJumpInput, setPageJumpInput] = useState(String(loadMushafLastPage()));
  const [pageMeta, setPageMeta] = useState<MushafPageMeta>({
    juz: getJuzForPage(loadMushafLastPage()),
    surahName: '',
  });

  const surahCacheRef = useRef<Map<number, SurahDetail>>(new Map());
  const pageMetaCacheRef = useRef<Map<number, MushafPageMeta>>(new Map());
  const touchStartXRef = useRef<number | null>(null);

  const surahMap = useMemo(() => {
    const map = new Map<number, SurahSummary>();
    for (const s of surahs) map.set(s.nomor, s);
    return map;
  }, [surahs]);

  const switchReadMode = (next: 'ayat' | 'mushaf') => {
    setReadMode(next);
    setMushafMenuOpen(false);
    try {
      localStorage.setItem(QURAN_MODE_KEY, next);
    } catch {
      // Ignore
    }
  };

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

  const goToMushafPage = (pageNum: number) => {
    const clamped = Math.max(1, Math.min(604, pageNum));
    if (clamped !== mushafPage) {
      setMushafImgLoaded(false);
      setMushafImgError(false);
    }
    setMushafPage(clamped);
    setPageJumpInput(String(clamped));
    try {
      localStorage.setItem(MUSHAF_LAST_PAGE_KEY, String(clamped));
    } catch {
      // Ignore
    }
  };

  // Fetch Surah header metadata & preload adjacent pages smoothly
  useEffect(() => {
    if (readMode !== 'mushaf') return;

    // Preload next & previous page images silently
    if (mushafPage < 604) {
      const nextImg = new Image();
      nextImg.src = getMushafImageUrl(mushafPage + 1);
    }
    if (mushafPage > 1) {
      const prevImg = new Image();
      prevImg.src = getMushafImageUrl(mushafPage - 1);
    }

    const cached = pageMetaCacheRef.current.get(mushafPage);
    if (cached) {
      setPageMeta(cached);
      return;
    }

    setPageMeta({ juz: getJuzForPage(mushafPage), surahName: '' });

    let cancelled = false;
    fetch(`https://api.quran.com/api/v4/verses/by_page/${mushafPage}?per_page=1&fields=chapter_id,juz_number`)
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          json: {
            verses?: { verse_key: string; juz_number: number }[];
          } | null
        ) => {
          if (cancelled || !json?.verses?.[0]) return;
          const v = json.verses[0];
          const chId = Number(v.verse_key.split(':')[0]);
          const surahName = surahMap.get(chId)?.namaLatin ?? '';
          const meta: MushafPageMeta = {
            juz: v.juz_number || getJuzForPage(mushafPage),
            surahName,
          };
          pageMetaCacheRef.current.set(mushafPage, meta);
          setPageMeta(meta);
        }
      )
      .catch(() => {
        // Ignore non-critical header metadata failure
      });

    return () => {
      cancelled = true;
    };
  }, [readMode, mushafPage, surahMap]);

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

  useEffect(() => {
    if (initialSurah) {
      switchReadMode('ayat');
      void openSurah(initialSurah);
      onConsumeInitialSurah?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSurah]);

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

  // Toggleable Per-Ayat Bookmark (ketuk lagi untuk menghilangkan)
  const toggleAyatBookmark = (surahNomor: number, surahNama: string, ayatNomor: number) => {
    const isSame = bookmark?.surahNomor === surahNomor && bookmark?.ayatNomor === ayatNomor;
    if (isSame) {
      setBookmark(null);
      try {
        localStorage.removeItem(BOOKMARK_KEY);
      } catch {
        // Ignore
      }
      return;
    }
    const next: BookmarkState = { surahNomor, surahNama, ayatNomor };
    setBookmark(next);
    try {
      localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const clearAyatBookmark = () => {
    setBookmark(null);
    try {
      localStorage.removeItem(BOOKMARK_KEY);
    } catch {
      // Ignore
    }
  };

  // Toggleable Mushaf Page Bookmark (ketuk lagi untuk menghilangkan)
  const toggleMushafBookmark = (pageNum: number) => {
    if (mushafBookmark === pageNum) {
      setMushafBookmark(null);
      try {
        localStorage.removeItem(MUSHAF_BOOKMARK_KEY);
      } catch {
        // Ignore
      }
      return;
    }
    setMushafBookmark(pageNum);
    try {
      localStorage.setItem(MUSHAF_BOOKMARK_KEY, String(pageNum));
    } catch {
      // Ignore
    }
  };

  const clearMushafBookmark = () => {
    setMushafBookmark(null);
    try {
      localStorage.removeItem(MUSHAF_BOOKMARK_KEY);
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

  // ========================================================
  // MODE 1: MUSHAF UTSMANI 15 BARIS (TAMPILAN BERSIH & PENUH)
  // ========================================================
  if (readMode === 'mushaf') {
    const isPageBookmarked = mushafBookmark === mushafPage;

    return (
      <div className="mushaf-clean-shell">
        <article
          className="mushaf-clean-page"
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
            const dx = endX - touchStartXRef.current;
            touchStartXRef.current = null;
            // RTL Mushaf swipe: swipe right -> next page, swipe left -> previous page
            if (dx > 55 && mushafPage < 604) {
              goToMushafPage(mushafPage + 1);
            } else if (dx < -55 && mushafPage > 1) {
              goToMushafPage(mushafPage - 1);
            }
          }}
        >
          {/* Minimal Top Bar (Juz · Surah · Bookmark Toggle) */}
          <div className="mushaf-clean-topbar">
            <span className="mushaf-clean-juz">Juz {pageMeta.juz}</span>
            <span className="mushaf-clean-surah">
              {pageMeta.surahName || `Halaman ${mushafPage}`}
            </span>
            <button
              type="button"
              className={`mushaf-clean-bm-btn ${isPageBookmarked ? 'active' : ''}`}
              aria-label={
                isPageBookmarked
                  ? 'Hapus tanda baca halaman ini'
                  : 'Tandai halaman ini sebagai terakhir dibaca'
              }
              title={isPageBookmarked ? 'Ketuk untuk hilangkan tanda baca' : 'Tandai halaman ini'}
              onClick={() => toggleMushafBookmark(mushafPage)}
            >
              {isPageBookmarked ? (
                <BookmarkCheck size={20} fill="currentColor" />
              ) : (
                <Bookmark size={20} />
              )}
            </button>
          </div>

          {/* Authentic 15-Line Calligraphic Madinah Mushaf Page Image */}
          <div className="mushaf-canvas-wrap">
            {!mushafImgLoaded && !mushafImgError && (
              <div className="mushaf-loading-overlay">
                <RefreshCw size={22} className="spin" style={{ color: 'var(--primary)' }} />
                <span>Memuat halaman {mushafPage}...</span>
              </div>
            )}

            {mushafImgError ? (
              <div className="mushaf-error-box">
                <p>Halaman {mushafPage} gagal dimuat. Periksa koneksi internet Anda.</p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    setMushafImgError(false);
                    setMushafImgLoaded(false);
                  }}
                >
                  Coba Muat Ulang
                </button>
              </div>
            ) : (
              <img
                key={mushafPage}
                src={getMushafImageUrl(mushafPage)}
                alt={`Mushaf Al-Qur'an Halaman ${mushafPage}`}
                className={`mushaf-page-img ${mushafImgLoaded ? 'loaded' : ''}`}
                onLoad={() => setMushafImgLoaded(true)}
                onError={() => {
                  setMushafImgError(true);
                  setMushafImgLoaded(true);
                }}
              />
            )}
          </div>

          {/* Minimal Bottom Bar (Catat +1 Hal · Page Nav · Menu Button) */}
          <div className="mushaf-clean-bottom">
            <button
              type="button"
              className="mushaf-circle-btn primary"
              onClick={onAddTilawahPage}
              title="Catat +1 halaman ke checklist Tilawah hari ini"
              aria-label="Catat +1 halaman Tilawah hari ini"
            >
              <Plus size={19} />
            </button>

            <div className="mushaf-page-stepper">
              <button
                type="button"
                className="mushaf-arrow-btn"
                disabled={mushafPage >= 604}
                onClick={() => goToMushafPage(mushafPage + 1)}
                aria-label="Halaman berikutnya"
                title="Halaman berikutnya"
              >
                <ChevronLeft size={18} />
              </button>
              <span className="mushaf-clean-pagenum">{mushafPage}</span>
              <button
                type="button"
                className="mushaf-arrow-btn"
                disabled={mushafPage <= 1}
                onClick={() => goToMushafPage(mushafPage - 1)}
                aria-label="Halaman sebelumnya"
                title="Halaman sebelumnya"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <button
              type="button"
              className={`mushaf-circle-btn ${mushafMenuOpen ? 'active' : ''}`}
              onClick={() => setMushafMenuOpen((v) => !v)}
              aria-expanded={mushafMenuOpen}
              aria-label="Buka pengaturan & navigasi Mushaf"
              title="Navigasi Juz, Halaman & Mode Baca"
            >
              {mushafMenuOpen ? <X size={19} /> : <SlidersHorizontal size={18} />}
            </button>
          </div>
        </article>

        {/* Compact Mushaf Navigation Sheet (opened from bottom-right round button) */}
        {mushafMenuOpen && (
          <section className="card mushaf-drawer-card">
            <div className="card-header-row" style={{ marginBottom: 12 }}>
              <h2 className="card-title">Navigasi Mushaf & Mode Baca</h2>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => switchReadMode('ayat')}
              >
                <List size={14} />
                Pindah ke Mode Per Ayat
              </button>
            </div>

            <div className="mushaf-toolbar" style={{ borderTop: 'none', paddingTop: 0 }}>
              <div className="mushaf-jump-group">
                <select
                  className="form-select mushaf-juz-select"
                  aria-label="Loncat ke Juz"
                  value={pageMeta.juz}
                  onChange={(e) => {
                    const juzNum = Number(e.target.value);
                    const found = JUZ_LIST.find((j) => j.juz === juzNum);
                    if (found) {
                      goToMushafPage(found.mushafPage);
                      setMushafMenuOpen(false);
                    }
                  }}
                >
                  {JUZ_LIST.map((j) => (
                    <option key={j.juz} value={j.juz}>
                      Juz {j.juz} — Hal. {j.mushafPage}
                    </option>
                  ))}
                </select>

                <form
                  className="mushaf-page-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const num = Number(pageJumpInput);
                    if (num >= 1 && num <= 604) {
                      goToMushafPage(num);
                      setMushafMenuOpen(false);
                    }
                  }}
                >
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    Hal (1–604):
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={604}
                    className="mushaf-page-input"
                    value={pageJumpInput}
                    onChange={(e) => setPageJumpInput(e.target.value)}
                  />
                  <button type="submit" className="btn btn-primary btn-sm">
                    Buka
                  </button>
                </form>
              </div>
            </div>

            {mushafBookmark !== null && (
              <div className="mushaf-bm-strip">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    goToMushafPage(mushafBookmark);
                    setMushafMenuOpen(false);
                  }}
                >
                  <BookmarkCheck size={14} />
                  Ke Halaman Ditandai (Hal. {mushafBookmark})
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={clearMushafBookmark}
                >
                  <X size={14} />
                  Hilangkan Tanda
                </button>
              </div>
            )}

            <p style={{ margin: '10px 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Tips: Geser layar ke kanan untuk halaman berikutnya, geser ke kiri untuk halaman
              sebelumnya, atau ketuk tombol <strong>+</strong> di kiri bawah untuk mencatat +1
              halaman Tilawah hari ini.
            </p>
          </section>
        )}
      </div>
    );
  }

  // ========================================================
  // MODE 2: PER AYAT (DENGAN TERJEMAHAN) — READER VIEW
  // ========================================================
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
                          toggleAyatBookmark(activeSurah.nomor, activeSurah.namaLatin, ayat.nomorAyat)
                        }
                        title={
                          isBookmarked
                            ? 'Ketuk untuk menghilangkan tanda baca'
                            : 'Tandai terakhir dibaca'
                        }
                      >
                        {isBookmarked ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                        <span>{isBookmarked ? 'Ditandai · Hapus' : 'Tandai'}</span>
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

            <div
              className="card"
              style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}
            >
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

  // ========================================================
  // MODE 2: PER AYAT — INDEX VIEW (30 JUZ & 114 SURAH)
  // ========================================================
  return (
    <div className="section-stack">
      <section className="dzikir-header-card">
        <div className="dzikir-top-row">
          <div>
            <h1 className="dzikir-main-title">Al-Qur’an 30 Juz</h1>
            <p className="dzikir-time-hint">
              Pilih mode <strong>Per Ayat</strong> (dengan terjemahan) atau{' '}
              <strong>Mushaf 15 Baris</strong> (tampilan mushaf penuh 604 halaman)
            </p>
          </div>

          <div className="dzikir-period-switch" role="tablist" aria-label="Mode baca Al-Qur'an">
            <button
              type="button"
              role="tab"
              aria-selected={true}
              className="dzikir-tab active"
              onClick={() => switchReadMode('ayat')}
            >
              <List size={15} />
              Per Ayat
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={false}
              className="dzikir-tab"
              onClick={() => switchReadMode('mushaf')}
            >
              <FileText size={15} />
              Mushaf 15 Baris
            </button>
          </div>
        </div>

        {/* Sub-switch: 30 Juz vs 114 Surah */}
        <div className="dzikir-controls-bar">
          <div className="pill-toggle">
            <button
              type="button"
              className={browseMode === 'juz' ? 'active' : ''}
              onClick={() => setBrowseMode('juz')}
            >
              30 Juz
            </button>
            <button
              type="button"
              className={browseMode === 'surah' ? 'active' : ''}
              onClick={() => setBrowseMode('surah')}
            >
              114 Surah
            </button>
          </div>

          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              if (mushafBookmark) goToMushafPage(mushafBookmark);
              switchReadMode('mushaf');
            }}
          >
            <FileText size={14} />
            {mushafBookmark ? `Buka Mushaf Hal. ${mushafBookmark}` : 'Buka Mushaf 15 Baris'}
          </button>
        </div>

        {bookmark && (
          <div className="quran-last-read-row">
            <button
              type="button"
              className="quran-last-read-banner"
              onClick={() => void openSurah(bookmark.surahNomor, bookmark.ayatNomor)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <BookmarkCheck size={18} style={{ color: 'var(--primary)' }} />
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    Terakhir Dibaca (Per Ayat)
                  </div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text)' }}>
                    QS. {bookmark.surahNama} · Ayat {bookmark.ayatNomor}
                  </div>
                </div>
              </div>
              <ChevronRight size={18} style={{ color: 'var(--primary)' }} />
            </button>
            <button
              type="button"
              className="quran-clear-bm-btn"
              onClick={clearAyatBookmark}
              title="Hilangkan tanda terakhir dibaca"
              aria-label="Hilangkan tanda terakhir dibaca"
            >
              <X size={16} />
            </button>
          </div>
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
              <span className="juz-start-label">{j.label}</span>
              <span className="juz-page-hint">Mushaf Hal. {j.mushafPage}</span>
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
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => void fetchSurahList()}
              >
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
