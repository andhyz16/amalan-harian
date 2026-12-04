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

interface MushafLineItem {
  lineNumber: number;
  text: string;
  surahStartsBefore?: { chapterId: number; showBismillah: boolean }[];
}

interface MushafPageData {
  page: number;
  juz: number;
  surahIds: number[];
  lines: MushafLineItem[]; // 15-line layout when available
  fallbackParagraphs?: { surahId: number; surahName: string; showBismillah: boolean; text: string }[];
}

interface QuranViewProps {
  initialSurah?: number | null;
  onConsumeInitialSurah?: () => void;
  onAddTilawahPage: () => void;
}

const SURAH_LIST_CACHE_KEY = 'istiqamah_quran_surah_list_v1';
const BOOKMARK_KEY = 'istiqamah_quran_bookmark_v1';
const MUSHAF_BOOKMARK_KEY = 'istiqamah_mushaf_page_v1';
const QURAN_MODE_KEY = 'istiqamah_quran_mode_v1';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
function toArabicNum(n: number): string {
  return String(n).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)] ?? d);
}

function loadBookmark(): BookmarkState | null {
  try {
    const raw = localStorage.getItem(BOOKMARK_KEY);
    return raw ? (JSON.parse(raw) as BookmarkState) : null;
  } catch {
    return null;
  }
}

function loadMushafBookmark(): number {
  try {
    const val = Number(localStorage.getItem(MUSHAF_BOOKMARK_KEY));
    return val >= 1 && val <= 604 ? val : 1;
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
  const [mushafPage, setMushafPage] = useState<number>(loadMushafBookmark);
  const [mushafBookmarkedPage, setMushafBookmarkedPage] = useState<number>(loadMushafBookmark);
  const [mushafData, setMushafData] = useState<MushafPageData | null>(null);
  const [mushafLoading, setMushafLoading] = useState(false);
  const [mushafError, setMushafError] = useState<string | null>(null);
  const [pageJumpInput, setPageJumpInput] = useState(String(loadMushafBookmark()));

  const surahCacheRef = useRef<Map<number, SurahDetail>>(new Map());
  const mushafCacheRef = useRef<Map<number, MushafPageData>>(new Map());

  const surahMap = useMemo(() => {
    const map = new Map<number, SurahSummary>();
    for (const s of surahs) map.set(s.nomor, s);
    return map;
  }, [surahs]);

  const switchReadMode = (next: 'ayat' | 'mushaf') => {
    setReadMode(next);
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

  const fetchMushafPage = async (pageNum: number) => {
    const clamped = Math.max(1, Math.min(604, pageNum));
    setMushafPage(clamped);
    setPageJumpInput(String(clamped));
    setMushafError(null);

    const cached = mushafCacheRef.current.get(clamped);
    if (cached) {
      setMushafData(cached);
      return;
    }

    setMushafLoading(true);
    try {
      // Primary: Quran.com v4 API provides exact King Fahd 15-line Madinah Mushaf line numbers
      const res = await fetch(
        `https://api.quran.com/api/v4/verses/by_page/${clamped}?words=true&word_fields=text_uthmani,line_number&fields=chapter_id,verse_key,juz_number&per_page=100`
      );
      if (!res.ok) throw new Error('Quran.com API error');
      const json = (await res.json()) as {
        verses?: {
          verse_key: string;
          juz_number: number;
          words: {
            text_uthmani: string;
            line_number: number;
            char_type_name: string;
          }[];
        }[];
      };

      if (!Array.isArray(json.verses) || json.verses.length === 0) {
        throw new Error('Empty page');
      }

      const lineBuckets = new Map<number, string[]>();
      const lineStarts = new Map<number, { chapterId: number; showBismillah: boolean }[]>();
      const surahIdSet = new Set<number>();
      let juz = json.verses[0].juz_number || 1;

      for (const verse of json.verses) {
        const [chStr, ayahStr] = verse.verse_key.split(':');
        const chapterId = Number(chStr);
        const ayahNum = Number(ayahStr);
        surahIdSet.add(chapterId);
        if (verse.juz_number) juz = verse.juz_number;

        if (ayahNum === 1 && verse.words?.length > 0) {
          const firstLine = verse.words[0].line_number;
          const arr = lineStarts.get(firstLine) ?? [];
          arr.push({
            chapterId,
            showBismillah: chapterId !== 1 && chapterId !== 9,
          });
          lineStarts.set(firstLine, arr);
        }

        for (const w of verse.words || []) {
          const ln = w.line_number;
          const bucket = lineBuckets.get(ln) ?? [];
          if (w.char_type_name === 'end') {
            bucket.push(`﴿${w.text_uthmani}﴾`);
          } else {
            bucket.push(w.text_uthmani);
          }
          lineBuckets.set(ln, bucket);
        }
      }

      const sortedLineNums = Array.from(lineBuckets.keys()).sort((a, b) => a - b);
      const lines: MushafLineItem[] = sortedLineNums.map((ln) => ({
        lineNumber: ln,
        text: (lineBuckets.get(ln) ?? []).join(' '),
        surahStartsBefore: lineStarts.get(ln),
      }));

      const pageObj: MushafPageData = {
        page: clamped,
        juz,
        surahIds: Array.from(surahIdSet),
        lines,
      };
      mushafCacheRef.current.set(clamped, pageObj);
      setMushafData(pageObj);
    } catch {
      // Fallback: AlQuran.cloud Uthmani Madinah page endpoint
      try {
        const fbRes = await fetch(
          `https://api.alquran.cloud/v1/page/${clamped}/quran-uthmani`
        );
        if (!fbRes.ok) throw new Error('Fallback error');
        const fbJson = (await fbRes.json()) as {
          data?: {
            ayahs?: {
              numberInSurah: number;
              text: string;
              juz: number;
              surah: { number: number; name: string };
            }[];
          };
        };
        const ayahs = fbJson.data?.ayahs ?? [];
        if (ayahs.length === 0) throw new Error('Empty fallback');

        const grouped: {
          surahId: number;
          surahName: string;
          showBismillah: boolean;
          parts: string[];
        }[] = [];
        const surahIdSet = new Set<number>();

        for (const a of ayahs) {
          surahIdSet.add(a.surah.number);
          const last = grouped[grouped.length - 1];
          const cleanText =
            a.numberInSurah === 1 && a.surah.number !== 1
              ? a.text.replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ\s*/, '')
              : a.text;

          if (!last || last.surahId !== a.surah.number) {
            grouped.push({
              surahId: a.surah.number,
              surahName: a.surah.name,
              showBismillah: a.numberInSurah === 1 && a.surah.number !== 1 && a.surah.number !== 9,
              parts: [`${cleanText} ﴿${toArabicNum(a.numberInSurah)}﴾`],
            });
          } else {
            last.parts.push(`${cleanText} ﴿${toArabicNum(a.numberInSurah)}﴾`);
          }
        }

        const pageObj: MushafPageData = {
          page: clamped,
          juz: ayahs[0].juz || 1,
          surahIds: Array.from(surahIdSet),
          lines: [],
          fallbackParagraphs: grouped.map((g) => ({
            surahId: g.surahId,
            surahName: g.surahName,
            showBismillah: g.showBismillah,
            text: g.parts.join(' '),
          })),
        };
        mushafCacheRef.current.set(clamped, pageObj);
        setMushafData(pageObj);
      } catch {
        setMushafError(
          'Gagal memuat halaman Mushaf. Pastikan perangkat terhubung ke internet lalu coba lagi.'
        );
      }
    } finally {
      setMushafLoading(false);
    }
  };

  // Load Mushaf page whenever user switches into Mushaf mode
  useEffect(() => {
    if (readMode === 'mushaf') {
      void fetchMushafPage(mushafPage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readMode]);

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

  const saveBookmark = (surahNomor: number, surahNama: string, ayatNomor: number) => {
    const next: BookmarkState = { surahNomor, surahNama, ayatNomor };
    setBookmark(next);
    try {
      localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const saveMushafBookmark = (pageNum: number) => {
    setMushafBookmarkedPage(pageNum);
    try {
      localStorage.setItem(MUSHAF_BOOKMARK_KEY, String(pageNum));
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
  // MODE 1: MUSHAF UTSMANI 15 BARIS (1 HALAMAN · 604 HALAMAN)
  // ========================================================
  if (readMode === 'mushaf') {
    const pageSurahNames = (mushafData?.surahIds ?? [])
      .map((id) => surahMap.get(id)?.namaLatin ?? `Surah ${id}`)
      .join(' · ');

    return (
      <div className="section-stack">
        <section className="dzikir-header-card">
          <div className="dzikir-top-row">
            <div>
              <h1 className="dzikir-main-title">Mushaf Utsmani 15 Baris</h1>
              <p className="dzikir-time-hint">
                Tampilan 1 halaman penuh (Standar Madinah 604 halaman) · 20 halaman per Juz
              </p>
            </div>

            <div className="dzikir-period-switch" role="tablist" aria-label="Mode baca Al-Qur'an">
              <button
                type="button"
                role="tab"
                aria-selected={false}
                className="dzikir-tab"
                onClick={() => switchReadMode('ayat')}
              >
                <List size={15} />
                Per Ayat
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={true}
                className="dzikir-tab active"
                onClick={() => switchReadMode('mushaf')}
              >
                <FileText size={15} />
                Mushaf 15 Baris
              </button>
            </div>
          </div>

          {/* Mushaf Navigation Controls */}
          <div className="mushaf-toolbar">
            <div className="mushaf-jump-group">
              <select
                className="form-select mushaf-juz-select"
                aria-label="Loncat ke Juz"
                value={mushafData?.juz ?? 1}
                onChange={(e) => {
                  const juzNum = Number(e.target.value);
                  const found = JUZ_LIST.find((j) => j.juz === juzNum);
                  if (found) void fetchMushafPage(found.mushafPage);
                }}
              >
                {JUZ_LIST.map((j) => (
                  <option key={j.juz} value={j.juz}>
                    Juz {j.juz} (Hal. {j.mushafPage})
                  </option>
                ))}
              </select>

              <form
                className="mushaf-page-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  const num = Number(pageJumpInput);
                  if (num >= 1 && num <= 604) {
                    void fetchMushafPage(num);
                  }
                }}
              >
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Hal:
                </span>
                <input
                  type="number"
                  min={1}
                  max={604}
                  className="mushaf-page-input"
                  value={pageJumpInput}
                  onChange={(e) => setPageJumpInput(e.target.value)}
                />
                <button type="submit" className="btn btn-outline btn-sm">
                  Buka
                </button>
              </form>
            </div>

            <div className="dzikir-controls-group">
              <div className="font-size-stepper" aria-label="Ukuran huruf Mushaf">
                <Type size={14} />
                <button
                  type="button"
                  onClick={() =>
                    setArabicScale((s) => Math.max(0.75, Number((s - 0.08).toFixed(2))))
                  }
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setArabicScale((s) => Math.min(1.4, Number((s + 0.08).toFixed(2))))
                  }
                >
                  A+
                </button>
              </div>

              <button
                type="button"
                className={`btn btn-sm ${
                  mushafBookmarkedPage === mushafPage ? 'btn-primary' : 'btn-outline'
                }`}
                onClick={() => saveMushafBookmark(mushafPage)}
              >
                {mushafBookmarkedPage === mushafPage ? (
                  <BookmarkCheck size={14} />
                ) : (
                  <Bookmark size={14} />
                )}
                {mushafBookmarkedPage === mushafPage ? 'Ditandai' : 'Tandai Hal.'}
              </button>
            </div>
          </div>
        </section>

        {/* Mushaf 1-Page Sheet */}
        {mushafLoading && (
          <div className="card" style={{ textAlign: 'center', padding: 48 }}>
            <RefreshCw size={22} className="spin" style={{ color: 'var(--primary)' }} />
            <p style={{ marginTop: 10, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              Memuat Halaman {mushafPage} Mushaf Utsmani...
            </p>
          </div>
        )}

        {mushafError && !mushafLoading && (
          <div className="card" style={{ textAlign: 'center' }}>
            <p style={{ color: 'var(--danger)', marginBottom: 12 }}>{mushafError}</p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => void fetchMushafPage(mushafPage)}
            >
              Coba Muat Ulang
            </button>
          </div>
        )}

        {!mushafLoading && !mushafError && mushafData && (
          <article className="mushaf-sheet">
            <div className="mushaf-sheet-inner">
              {/* Top Running Header */}
              <div className="mushaf-running-header">
                <span>Juz {mushafData.juz}</span>
                <span>{pageSurahNames || `Halaman ${mushafData.page}`}</span>
              </div>

              {/* 15-Line Uthmani Body */}
              {mushafData.lines.length > 0 ? (
                <div
                  className="mushaf-lines-body arabic-text"
                  dir="rtl"
                  lang="ar"
                  style={{
                    fontSize: `calc(1.38rem * var(--arabic-scale, 1) * ${arabicScale})`,
                  }}
                >
                  {mushafData.lines.map((line) => (
                    <React.Fragment key={line.lineNumber}>
                      {line.surahStartsBefore?.map((st) => {
                        const info = surahMap.get(st.chapterId);
                        return (
                          <div key={`head-${st.chapterId}`} className="mushaf-surah-ornament">
                            <div className="mushaf-surah-title-banner">
                              <span>{info?.nama ?? `سورة ${st.chapterId}`}</span>
                            </div>
                            {st.showBismillah && (
                              <div className="mushaf-bismillah-line">
                                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                              </div>
                            )}
                          </div>
                        );
                      })}
                      <div className="mushaf-line">{line.text}</div>
                    </React.Fragment>
                  ))}
                </div>
              ) : (
                <div
                  className="mushaf-fallback-body arabic-text"
                  dir="rtl"
                  lang="ar"
                  style={{
                    fontSize: `calc(1.38rem * var(--arabic-scale, 1) * ${arabicScale})`,
                  }}
                >
                  {mushafData.fallbackParagraphs?.map((p) => (
                    <div key={p.surahId}>
                      <div className="mushaf-surah-title-banner">
                        <span>{p.surahName}</span>
                      </div>
                      {p.showBismillah && (
                        <div className="mushaf-bismillah-line">
                          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                        </div>
                      )}
                      <p className="mushaf-continuous-text">{p.text}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Bottom Page Number */}
              <div className="mushaf-page-footer">
                <span className="mushaf-page-num-pill">
                  {toArabicNum(mushafData.page)} · Hal. {mushafData.page} / 604
                </span>
              </div>
            </div>
          </article>
        )}

        {/* Bottom Mushaf Navigation & Tilawah Log */}
        <div className="mushaf-bottom-nav">
          <button
            type="button"
            className="btn btn-outline"
            disabled={mushafPage >= 604 || mushafLoading}
            onClick={() => {
              void fetchMushafPage(mushafPage + 1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <ChevronLeft size={16} />
            Hal. Berikutnya ({Math.min(604, mushafPage + 1)})
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onAddTilawahPage();
              saveMushafBookmark(mushafPage);
            }}
          >
            <Plus size={16} />
            Catat +1 Hal.
          </button>

          <button
            type="button"
            className="btn btn-outline"
            disabled={mushafPage <= 1 || mushafLoading}
            onClick={() => {
              void fetchMushafPage(mushafPage - 1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            Hal. Sebelumnya ({Math.max(1, mushafPage - 1)})
            <ChevronRight size={16} />
          </button>
        </div>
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
              Pilih tampilan baca <strong>Per Ayat</strong> (dengan terjemahan) atau{' '}
              <strong>Mushaf Utsmani 15 Baris</strong> (1 halaman penuh)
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
              setMushafPage(mushafBookmarkedPage);
              switchReadMode('mushaf');
            }}
          >
            <FileText size={14} />
            Lanjut Mushaf Hal. {mushafBookmarkedPage}
          </button>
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
                  Terakhir Dibaca (Per Ayat)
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
