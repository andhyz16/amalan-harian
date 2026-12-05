import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileText,
  Globe,
  Hash,
  List,
  Maximize2,
  Minimize2,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Type,
  X,
} from 'lucide-react';
import { JUZ_LIST } from '../data/juzList';
import {
  getJuzForMushafPage,
  getPrimarySurahForPage,
  SURAH_MUSHAF_PAGE,
} from '../data/surahPages';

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

interface FlipState {
  direction: 'next' | 'prev';
  fromPage: number;
  toPage: number;
  angle: number; // 0 (flat) .. 100 (flipped into right spine)
  transitionMs: number;
  isDragging: boolean;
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

  const [browseMode, setBrowseMode] = useState<'juz' | 'surah'>('surah');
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

  // Floating Glass Overlay Menu & Surah/Juz Picker Modal (matching user reference!)
  const [mushafOverlayOpen, setMushafOverlayOpen] = useState(false);
  const [pickerModalOpen, setPickerModalOpen] = useState(false);
  const [pickerTab, setPickerTab] = useState<'surah' | 'juz'>('surah');
  const [pickerSearch, setPickerSearch] = useState('');
  const [pageJumpOpen, setPageJumpOpen] = useState(false);
  const [pageJumpInput, setPageJumpInput] = useState(String(loadMushafLastPage()));

  // Fullscreen & 3D Paper Page-Flip State
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenBarsHidden, setFullscreenBarsHidden] = useState(false);
  const [flipState, setFlipState] = useState<FlipState | null>(null);

  const surahCacheRef = useRef<Map<number, SurahDetail>>(new Map());
  const bookStageRef = useRef<HTMLDivElement | null>(null);
  const flipTimerRef = useRef<number | null>(null);
  const flipRafRef = useRef<number | null>(null);
  const flipStateRef = useRef<FlipState | null>(null);
  const dragStartRef = useRef<{
    x: number;
    y: number;
    time: number;
    locked: 'h' | 'v' | null;
  } | null>(null);
  const didSwipeRef = useRef(false);

  useEffect(() => {
    flipStateRef.current = flipState;
  }, [flipState]);

  const surahMap = useMemo(() => {
    const map = new Map<number, SurahSummary>();
    for (const s of surahs) map.set(s.nomor, s);
    return map;
  }, [surahs]);

  const currentMushafJuz = getJuzForMushafPage(mushafPage);
  const currentMushafSurahNum = getPrimarySurahForPage(mushafPage);
  const currentMushafSurah = surahMap.get(currentMushafSurahNum);

  const switchReadMode = (next: 'ayat' | 'mushaf') => {
    setReadMode(next);
    setMushafOverlayOpen(false);
    setPickerModalOpen(false);
    setPageJumpOpen(false);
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

  const clearFlipTimers = () => {
    if (flipTimerRef.current !== null) {
      window.clearTimeout(flipTimerRef.current);
      flipTimerRef.current = null;
    }
    if (flipRafRef.current !== null) {
      window.cancelAnimationFrame(flipRafRef.current);
      flipRafRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearFlipTimers();
  }, []);

  const toggleFullscreen = (force?: boolean) => {
    const next = typeof force === 'boolean' ? force : !isFullscreen;
    setIsFullscreen(next);
    setFullscreenBarsHidden(false);
    setMushafOverlayOpen(false);
    try {
      if (next) {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          void document.documentElement.requestFullscreen().catch(() => {});
        }
      } else if (document.fullscreenElement && document.exitFullscreen) {
        void document.exitFullscreen().catch(() => {});
      }
    } catch {
      // Fallback to CSS fixed fullscreen gracefully (e.g. iOS Safari)
    }
  };

  // Sync state if user exits native fullscreen via browser UI / Esc
  useEffect(() => {
    const handleFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
        setFullscreenBarsHidden(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Lock background page scroll while in fullscreen mode
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFullscreen]);

  const goToMushafPage = (pageNum: number, preserveLoaded = false) => {
    clearFlipTimers();
    setFlipState(null);
    const clamped = Math.max(1, Math.min(604, pageNum));
    if (clamped !== mushafPage && !preserveLoaded) {
      setMushafImgLoaded(false);
      setMushafImgError(false);
    } else if (preserveLoaded) {
      setMushafImgLoaded(true);
      setMushafImgError(false);
    }
    setMushafPage(clamped);
    setPageJumpInput(String(clamped));
    setMushafOverlayOpen(false);
    setPickerModalOpen(false);
    setPageJumpOpen(false);
    try {
      localStorage.setItem(MUSHAF_LAST_PAGE_KEY, String(clamped));
    } catch {
      // Ignore
    }
  };

  const flipToAdjacentPage = (direction: 'next' | 'prev') => {
    const activeFlip = flipStateRef.current;
    let basePage = mushafPage;

    // If a previous flip is still finishing, commit it immediately so rapid flips feel snappy
    if (activeFlip) {
      clearFlipTimers();
      basePage = activeFlip.toPage;
      setMushafPage(basePage);
      setPageJumpInput(String(basePage));
      try {
        localStorage.setItem(MUSHAF_LAST_PAGE_KEY, String(basePage));
      } catch {
        // Ignore
      }
    }

    const targetPage = direction === 'next' ? basePage + 1 : basePage - 1;
    if (targetPage < 1 || targetPage > 604) {
      setFlipState(null);
      return;
    }

    setMushafOverlayOpen(false);
    setPageJumpOpen(false);
    setMushafImgError(false);

    const startAngle = direction === 'next' ? 0 : 100;
    const endAngle = direction === 'next' ? 100 : 0;
    const durationMs = 520;

    setFlipState({
      direction,
      fromPage: basePage,
      toPage: targetPage,
      angle: startAngle,
      transitionMs: 0,
      isDragging: false,
    });

    flipRafRef.current = window.requestAnimationFrame(() => {
      flipRafRef.current = window.requestAnimationFrame(() => {
        setFlipState({
          direction,
          fromPage: basePage,
          toPage: targetPage,
          angle: endAngle,
          transitionMs: durationMs,
          isDragging: false,
        });
      });
    });

    flipTimerRef.current = window.setTimeout(() => {
      goToMushafPage(targetPage, true);
    }, durationMs + 30);
  };

  // Preload adjacent Mushaf pages silently for instant zero-flicker paper turns
  useEffect(() => {
    if (readMode !== 'mushaf') return;
    const pagesToPreload = [mushafPage + 1, mushafPage + 2, mushafPage - 1];
    for (const p of pagesToPreload) {
      if (p >= 1 && p <= 604) {
        const img = new Image();
        img.src = getMushafImageUrl(p);
      }
    }
  }, [readMode, mushafPage]);

  // Keyboard navigation for Mushaf & Fullscreen Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'Escape') {
        if (pickerModalOpen) {
          setPickerModalOpen(false);
        } else if (mushafOverlayOpen) {
          setMushafOverlayOpen(false);
        } else if (isFullscreen) {
          toggleFullscreen(false);
        }
        return;
      }

      if (readMode !== 'mushaf' || pickerModalOpen || mushafOverlayOpen) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        flipToAdjacentPage('next');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        flipToAdjacentPage('prev');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readMode, mushafPage, pickerModalOpen, mushafOverlayOpen, isFullscreen]);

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

  // Toggleable Per-Ayat Bookmark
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

  // Toggleable Mushaf Page Bookmark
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

  // Group Surahs by Juz (for the Juz 1..30 grouped Surah Picker Sheet!)
  const groupedSurahsByJuz = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    const list = q
      ? surahs.filter(
          (s) =>
            s.namaLatin.toLowerCase().includes(q) ||
            s.arti.toLowerCase().includes(q) ||
            String(s.nomor) === q
        )
      : surahs;

    const groups: { juz: number; items: SurahSummary[] }[] = [];
    for (const s of list) {
      const page = SURAH_MUSHAF_PAGE[s.nomor] ?? 1;
      const juz = getJuzForMushafPage(page);
      const last = groups[groups.length - 1];
      if (!last || last.juz !== juz) {
        groups.push({ juz, items: [s] });
      } else {
        last.items.push(s);
      }
    }
    return groups;
  }, [surahs, pickerSearch]);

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

    // Interactive finger drag handlers for realistic paper-turning
    const handleMushafTouchStart = (e: React.TouchEvent) => {
      if (mushafOverlayOpen || pickerModalOpen) return;
      const touch = e.touches[0];
      if (!touch) return;
      didSwipeRef.current = false;

      // Finish any in-flight flip cleanly before starting a new drag
      const pending = flipStateRef.current;
      if (pending && !pending.isDragging) {
        goToMushafPage(pending.toPage, true);
      }

      dragStartRef.current = {
        x: touch.clientX,
        y: touch.clientY,
        time: Date.now(),
        locked: null,
      };
    };

    const handleMushafTouchMove = (e: React.TouchEvent) => {
      const start = dragStartRef.current;
      if (!start || mushafOverlayOpen || pickerModalOpen) return;
      const touch = e.touches[0];
      if (!touch) return;

      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;

      if (!start.locked) {
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
        start.locked = Math.abs(dx) > Math.abs(dy) * 1.1 ? 'h' : 'v';
      }
      if (start.locked !== 'h') return;

      didSwipeRef.current = true;
      const stageWidth = bookStageRef.current?.clientWidth || window.innerWidth || 360;

      // Swipe Left -> Right (dx > 0): Next page (page + 1) in RTL Arabic Mushaf
      if (dx > 0 && mushafPage < 604) {
        const progress = Math.max(0, Math.min(1, dx / (stageWidth * 0.72)));
        setFlipState({
          direction: 'next',
          fromPage: mushafPage,
          toPage: mushafPage + 1,
          angle: progress * 100,
          transitionMs: 0,
          isDragging: true,
        });
      } else if (dx < 0 && mushafPage > 1) {
        // Swipe Right -> Left (dx < 0): Previous page (page - 1) in RTL Arabic Mushaf
        const progress = Math.max(0, Math.min(1, -dx / (stageWidth * 0.72)));
        setFlipState({
          direction: 'prev',
          fromPage: mushafPage,
          toPage: mushafPage - 1,
          angle: (1 - progress) * 100,
          transitionMs: 0,
          isDragging: true,
        });
      }
    };

    const handleMushafTouchEnd = (e: React.TouchEvent) => {
      const start = dragStartRef.current;
      dragStartRef.current = null;
      if (!start) return;

      const fs = flipStateRef.current;
      if (!fs || !fs.isDragging) return;

      const endX = e.changedTouches[0]?.clientX ?? start.x;
      const dx = endX - start.x;
      const elapsed = Math.max(1, Date.now() - start.time);
      const velocity = Math.abs(dx) / elapsed;
      const progress = fs.direction === 'next' ? fs.angle / 100 : (100 - fs.angle) / 100;
      const shouldCommit = progress > 0.24 || velocity > 0.42;

      clearFlipTimers();

      if (shouldCommit) {
        const rem = Math.max(0.15, 1 - progress);
        const durationMs = Math.round(180 + rem * 270);
        const targetAngle = fs.direction === 'next' ? 100 : 0;
        const targetPage = fs.toPage;
        setFlipState({
          ...fs,
          angle: targetAngle,
          transitionMs: durationMs,
          isDragging: false,
        });
        flipTimerRef.current = window.setTimeout(() => {
          goToMushafPage(targetPage, true);
        }, durationMs + 25);
      } else {
        const durationMs = Math.round(160 + progress * 180);
        const originAngle = fs.direction === 'next' ? 0 : 100;
        setFlipState({
          ...fs,
          angle: originAngle,
          transitionMs: durationMs,
          isDragging: false,
        });
        flipTimerRef.current = window.setTimeout(() => {
          setFlipState(null);
        }, durationMs + 25);
      }
    };

    const handleMushafStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
      if (didSwipeRef.current) {
        didSwipeRef.current = false;
        return;
      }
      if (mushafOverlayOpen || pickerModalOpen) return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (rect.width <= 0) return;
      const relX = (e.clientX - rect.left) / rect.width;

      if (relX < 0.22 && mushafPage < 604) {
        flipToAdjacentPage('next');
      } else if (relX > 0.78 && mushafPage > 1) {
        flipToAdjacentPage('prev');
      } else if (isFullscreen) {
        setFullscreenBarsHidden((v) => !v);
      }
    };

    // Determine which page is underneath and which page is on the turning paper leaf
    const basePage = flipState
      ? flipState.direction === 'next'
        ? flipState.toPage
        : flipState.fromPage
      : mushafPage;
    const leafPage = flipState
      ? flipState.direction === 'next'
        ? flipState.fromPage
        : flipState.toPage
      : null;

    const leafAngle = flipState ? flipState.angle : 0;
    const underShadowOpacity = flipState
      ? Math.max(0, Math.min(0.85, (1 - leafAngle / 95) * 0.85))
      : 0;
    const leafOpacity = flipState
      ? flipState.isDragging
        ? leafAngle <= 84
          ? 1
          : Math.max(0, 1 - (leafAngle - 84) / 16)
        : leafAngle >= 96
        ? 0
        : 1
      : 1;
    const leafTransition = flipState && flipState.transitionMs > 0
      ? flipState.angle >= 96
        ? `transform ${flipState.transitionMs}ms cubic-bezier(0.28, 0.08, 0.22, 1), opacity ${Math.round(
            flipState.transitionMs * 0.22
          )}ms ease ${Math.round(flipState.transitionMs * 0.74)}ms`
        : `transform ${flipState.transitionMs}ms cubic-bezier(0.28, 0.08, 0.22, 1), opacity ${Math.round(
            flipState.transitionMs * 0.16
          )}ms ease 0ms`
      : 'none';
    const underShadowTransition =
      flipState && flipState.transitionMs > 0
        ? `opacity ${flipState.transitionMs}ms cubic-bezier(0.28, 0.08, 0.22, 1)`
        : 'none';

    return (
      <div className={`mushaf-clean-shell ${isFullscreen ? 'is-fullscreen' : ''}`}>
        <article
          className={`mushaf-clean-page ${isFullscreen ? 'is-fullscreen' : ''} ${
            isFullscreen && fullscreenBarsHidden ? 'bars-hidden' : ''
          }`}
        >
          {/* Minimal Top Bar: Juz · Nama Surah (clickable!) · Fullscreen & Bookmark */}
          <div className="mushaf-clean-topbar">
            <button
              type="button"
              className="mushaf-top-link"
              onClick={() => {
                setPickerTab('juz');
                setPickerModalOpen(true);
              }}
            >
              Juz {currentMushafJuz}
            </button>
            <button
              type="button"
              className="mushaf-top-surah-btn"
              onClick={() => {
                setPickerTab('surah');
                setPickerModalOpen(true);
              }}
              title="Ketuk untuk memilih Surah"
            >
              {currentMushafSurah?.namaLatin || `Halaman ${mushafPage}`}
            </button>
            <div className="mushaf-top-actions">
              <button
                type="button"
                className={`mushaf-clean-bm-btn ${isFullscreen ? 'active' : ''}`}
                aria-label={isFullscreen ? 'Keluar dari mode layar penuh' : 'Mode layar penuh'}
                title={isFullscreen ? 'Keluar layar penuh (Esc)' : 'Baca layar penuh'}
                onClick={() => toggleFullscreen()}
              >
                {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
              </button>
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
          </div>

          {/* Authentic 15-Line Calligraphic Madinah Mushaf with 3D Paper-Flip Stage */}
          <div className="mushaf-canvas-wrap">
            {!mushafImgLoaded && !mushafImgError && !flipState && (
              <div className="mushaf-loading-overlay">
                <RefreshCw size={22} className="spin" style={{ color: 'var(--primary)' }} />
                <span>Memuat halaman {mushafPage}...</span>
              </div>
            )}

            {mushafImgError && !flipState ? (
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
              <div
                className="mushaf-book-viewport"
                onTouchStart={handleMushafTouchStart}
                onTouchMove={handleMushafTouchMove}
                onTouchEnd={handleMushafTouchEnd}
                onTouchCancel={handleMushafTouchEnd}
                onClick={handleMushafStageClick}
              >
                <div className="mushaf-book-stage" ref={bookStageRef}>
                  {/* Base Page Layer (underneath during a turn, or the static current page) */}
                  <div className="mushaf-sheet-base">
                    <img
                      key={`base-${basePage}`}
                      src={getMushafImageUrl(basePage)}
                      alt={`Mushaf Al-Qur'an Halaman ${basePage}`}
                      draggable={false}
                      className={`mushaf-page-img ${
                        flipState || mushafImgLoaded ? 'loaded' : ''
                      }`}
                      onLoad={() => setMushafImgLoaded(true)}
                      onError={() => {
                        if (!flipState) {
                          setMushafImgError(true);
                          setMushafImgLoaded(true);
                        }
                      }}
                    />
                    <div className="mushaf-spine-crease" aria-hidden="true" />
                    {flipState && (
                      <div
                        className="mushaf-under-shadow"
                        aria-hidden="true"
                        style={{
                          opacity: underShadowOpacity,
                          transition: underShadowTransition,
                        }}
                      />
                    )}
                  </div>

                  {/* 3D Turning Paper Leaf (hinged on right spine like a real Arabic Mushaf) */}
                  {flipState && leafPage !== null && (
                    <div
                      className="mushaf-flip-leaf"
                      aria-hidden="true"
                      style={{
                        transform: `rotateY(${leafAngle}deg)`,
                        opacity: leafOpacity,
                        transition: leafTransition,
                      }}
                    >
                      <img
                        key={`leaf-${leafPage}`}
                        src={getMushafImageUrl(leafPage)}
                        alt=""
                        draggable={false}
                        className="mushaf-page-img loaded"
                      />
                      <div className="mushaf-leaf-shade" />
                      <div className="mushaf-leaf-edge-highlight" />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Frosted Glass Floating Action Overlay (like Reference Image #1!) */}
            {mushafOverlayOpen && (
              <div
                className="mushaf-glass-backdrop"
                onClick={() => {
                  setMushafOverlayOpen(false);
                  setPageJumpOpen(false);
                }}
              >
                <div
                  className="mushaf-glass-stack"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Card 1: Current Surah -> Opens Surah/Juz Picker Modal */}
                  <button
                    type="button"
                    className="mushaf-glass-pill"
                    onClick={() => {
                      setMushafOverlayOpen(false);
                      setPickerTab('surah');
                      setPickerModalOpen(true);
                    }}
                  >
                    <div className="mushaf-glass-text">
                      <strong>{currentMushafSurah?.namaLatin || `Surah ${currentMushafSurahNum}`}</strong>
                      <span>
                        {currentMushafSurah
                          ? `${currentMushafSurah.arti} · ${currentMushafSurah.jumlahAyat} Ayat · ${currentMushafSurah.tempatTurun}`
                          : 'Ketuk untuk pilih Surah atau Juz'}
                      </span>
                    </div>
                    <span className="surah-octagon-badge">{currentMushafSurahNum}</span>
                  </button>

                  {/* Card 2: Penanda (Bookmark) */}
                  <button
                    type="button"
                    className="mushaf-glass-pill"
                    onClick={() => {
                      if (mushafBookmark && mushafBookmark !== mushafPage) {
                        goToMushafPage(mushafBookmark);
                      } else {
                        toggleMushafBookmark(mushafPage);
                        setMushafOverlayOpen(false);
                      }
                    }}
                  >
                    <div className="mushaf-glass-text">
                      <strong>Penanda Halaman</strong>
                      <span>
                        {mushafBookmark
                          ? mushafBookmark === mushafPage
                            ? `Hal. ${mushafBookmark} ditandai (ketuk untuk hapus)`
                            : `Lompat ke tanda di Hal. ${mushafBookmark}`
                          : `Tandai Hal. ${mushafPage} sebagai terakhir dibaca`}
                      </span>
                    </div>
                    {mushafBookmark ? (
                      <BookmarkCheck size={20} style={{ color: 'var(--primary)' }} />
                    ) : (
                      <Bookmark size={20} />
                    )}
                  </button>

                  {/* Card 3: Terjemahan / Mode Per Ayat */}
                  <button
                    type="button"
                    className="mushaf-glass-pill"
                    onClick={() => {
                      toggleFullscreen(false);
                      switchReadMode('ayat');
                      void openSurah(currentMushafSurahNum);
                    }}
                  >
                    <div className="mushaf-glass-text">
                      <strong>Terjemahan (Mode Per Ayat)</strong>
                      <span>Buka {currentMushafSurah?.namaLatin || 'surah ini'} dengan arti Indonesia</span>
                    </div>
                    <Globe size={20} />
                  </button>

                  {/* Card 4: Loncat Halaman (1-604) */}
                  {!pageJumpOpen ? (
                    <button
                      type="button"
                      className="mushaf-glass-pill"
                      onClick={() => setPageJumpOpen(true)}
                    >
                      <div className="mushaf-glass-text">
                        <strong>Loncat Halaman (1–604)</strong>
                        <span>Halaman saat ini: {mushafPage} · Juz {currentMushafJuz}</span>
                      </div>
                      <Hash size={20} />
                    </button>
                  ) : (
                    <form
                      className="mushaf-glass-pill"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const num = Number(pageJumpInput);
                        if (num >= 1 && num <= 604) goToMushafPage(num);
                      }}
                    >
                      <input
                        type="number"
                        min={1}
                        max={604}
                        className="form-input"
                        style={{ flex: 1, padding: '7px 10px' }}
                        placeholder="Nomor halaman (1–604)"
                        value={pageJumpInput}
                        onChange={(e) => setPageJumpInput(e.target.value)}
                        autoFocus
                      />
                      <button type="submit" className="btn btn-primary btn-sm">
                        Buka
                      </button>
                    </form>
                  )}

                  {/* Quick Bottom Mini Row: Layar Penuh · +1 Hal · Bookmark · Cari */}
                  <div className="mushaf-glass-mini-row four-col">
                    <button
                      type="button"
                      className={`mushaf-glass-mini-btn ${isFullscreen ? 'active' : ''}`}
                      onClick={() => toggleFullscreen()}
                      title={isFullscreen ? 'Keluar layar penuh' : 'Mode layar penuh'}
                    >
                      {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
                      <span>{isFullscreen ? 'Normal' : 'Penuh'}</span>
                    </button>
                    <button
                      type="button"
                      className="mushaf-glass-mini-btn"
                      onClick={() => {
                        onAddTilawahPage();
                        setMushafOverlayOpen(false);
                      }}
                      title="Catat +1 halaman Tilawah hari ini"
                    >
                      <Plus size={17} />
                      <span>+1 Hal</span>
                    </button>
                    <button
                      type="button"
                      className={`mushaf-glass-mini-btn ${isPageBookmarked ? 'active' : ''}`}
                      onClick={() => toggleMushafBookmark(mushafPage)}
                      title={isPageBookmarked ? 'Hapus tanda baca' : 'Tandai halaman ini'}
                    >
                      {isPageBookmarked ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
                      <span>{isPageBookmarked ? 'Hapus' : 'Tandai'}</span>
                    </button>
                    <button
                      type="button"
                      className="mushaf-glass-mini-btn"
                      onClick={() => {
                        setMushafOverlayOpen(false);
                        setPickerTab('surah');
                        setPickerModalOpen(true);
                      }}
                      title="Cari Surah"
                    >
                      <Search size={17} />
                      <span>Cari</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Minimal Bottom Bar */}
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
                onClick={() => flipToAdjacentPage('next')}
                aria-label="Halaman berikutnya"
                title="Halaman berikutnya (geser kiri → kanan)"
              >
                <ChevronLeft size={18} />
              </button>
              <span className="mushaf-clean-pagenum">
                {flipState ? flipState.toPage : mushafPage}
              </span>
              <button
                type="button"
                className="mushaf-arrow-btn"
                disabled={mushafPage <= 1}
                onClick={() => flipToAdjacentPage('prev')}
                aria-label="Halaman sebelumnya"
                title="Halaman sebelumnya (geser kanan → kiri)"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <button
              type="button"
              className={`mushaf-circle-btn ${mushafOverlayOpen ? 'active' : ''}`}
              onClick={() => setMushafOverlayOpen((v) => !v)}
              aria-expanded={mushafOverlayOpen}
              aria-label="Buka menu Mushaf"
              title="Menu Surah, Juz & Terjemahan"
            >
              {mushafOverlayOpen ? <X size={19} /> : <List size={19} />}
            </button>
          </div>
        </article>

        {/* Full-Screen Surah & Juz Picker Sheet (matching Reference Image #2!) */}
        {pickerModalOpen && (
          <div
            className="surah-sheet-backdrop"
            onClick={() => setPickerModalOpen(false)}
          >
            <div
              className="surah-sheet-modal"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-label="Pilih Surah atau Juz"
            >
              <div className="surah-sheet-top">
                <div className="surah-sheet-handle" />
                <button
                  type="button"
                  className="surah-sheet-close"
                  onClick={() => setPickerModalOpen(false)}
                  aria-label="Tutup daftar Surah"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="surah-sheet-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={pickerTab === 'surah'}
                  className={pickerTab === 'surah' ? 'active' : ''}
                  onClick={() => setPickerTab('surah')}
                >
                  Surah
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={pickerTab === 'juz'}
                  className={pickerTab === 'juz' ? 'active' : ''}
                  onClick={() => setPickerTab('juz')}
                >
                  Juz
                </button>
              </div>

              {pickerTab === 'surah' && (
                <div style={{ padding: '0 14px 10px' }}>
                  <div className="quran-search-wrap">
                    <Search size={15} className="quran-search-icon" />
                    <input
                      type="search"
                      className="form-input quran-search-input"
                      placeholder="Cari nama surah atau nomor (misal: Al-Mulk, 67)..."
                      value={pickerSearch}
                      onChange={(e) => setPickerSearch(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div className="surah-sheet-scroll">
                {pickerTab === 'surah' ? (
                  groupedSurahsByJuz.length === 0 ? (
                    <div style={{ padding: 28, textAlign: 'center', color: 'var(--text-muted)' }}>
                      {listLoading ? 'Memuat daftar 114 Surah...' : 'Surah tidak ditemukan.'}
                    </div>
                  ) : (
                    groupedSurahsByJuz.map((grp) => (
                      <div key={grp.juz}>
                        <div className="surah-sheet-juz-header">Juz {grp.juz}</div>
                        {grp.items.map((s) => {
                          const startPage = SURAH_MUSHAF_PAGE[s.nomor] ?? 1;
                          const isCurrent = s.nomor === currentMushafSurahNum;
                          return (
                            <button
                              key={s.nomor}
                              type="button"
                              className={`surah-sheet-row ${isCurrent ? 'active' : ''}`}
                              onClick={() => goToMushafPage(startPage)}
                            >
                              <span className="surah-octagon-badge">{s.nomor}</span>
                              <div className="surah-sheet-row-info">
                                <div className="surah-sheet-row-title">{s.namaLatin}</div>
                                <div className="surah-sheet-row-sub">
                                  <span>{s.arti}</span>
                                  <span className="surah-ayat-chip">
                                    <Sparkles size={11} /> {s.jumlahAyat}
                                  </span>
                                </div>
                              </div>
                              <span className="surah-sheet-page">Hal. {startPage}</span>
                            </button>
                          );
                        })}
                      </div>
                    ))
                  )
                ) : (
                  <div>
                    {JUZ_LIST.map((j) => {
                      const isCurrent = j.juz === currentMushafJuz;
                      return (
                        <button
                          key={j.juz}
                          type="button"
                          className={`surah-sheet-row ${isCurrent ? 'active' : ''}`}
                          onClick={() => goToMushafPage(j.mushafPage)}
                        >
                          <span className="surah-octagon-badge">{j.juz}</span>
                          <div className="surah-sheet-row-info">
                            <div className="surah-sheet-row-title">Juz {j.juz}</div>
                            <div className="surah-sheet-row-sub">Mulai {j.label}</div>
                          </div>
                          <span className="surah-sheet-page">Hal. {j.mushafPage}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ========================================================
  // MODE 2: PER AYAT (DENGAN TERJEMAHAN) — READER VIEW
  // ========================================================
  if (activeSurah || surahLoading) {
    return (
      <div className={isFullscreen ? 'quran-ayat-fullscreen' : ''}>
        <div className="section-stack quran-ayat-inner">
        <section className="dzikir-header-card">
          <div className="quran-reader-top">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                toggleFullscreen(false);
                setActiveSurah(null);
                setSurahError(null);
              }}
            >
              <ArrowLeft size={15} />
              Daftar Juz / Surah
            </button>

            {activeSurah && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn btn-sm ${isFullscreen ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => toggleFullscreen()}
                  title={isFullscreen ? 'Keluar layar penuh' : 'Mode layar penuh'}
                  aria-label={isFullscreen ? 'Keluar layar penuh' : 'Mode layar penuh'}
                >
                  {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                  {isFullscreen ? 'Keluar Penuh' : 'Penuh'}
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    goToMushafPage(SURAH_MUSHAF_PAGE[activeSurah.nomor] ?? 1);
                    switchReadMode('mushaf');
                  }}
                >
                  <FileText size={14} />
                  Mushaf
                </button>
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

        {/* Sub-switch: Surah vs Juz */}
        <div className="dzikir-controls-bar">
          <div className="pill-toggle">
            <button
              type="button"
              className={browseMode === 'surah' ? 'active' : ''}
              onClick={() => setBrowseMode('surah')}
            >
              114 Surah
            </button>
            <button
              type="button"
              className={browseMode === 'juz' ? 'active' : ''}
              onClick={() => setBrowseMode('juz')}
            >
              30 Juz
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
              placeholder="Cari nama surah, arti, atau nomor (misal: Al-Mulk, Al-Kahfi, 67)..."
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
                <span className="surah-octagon-badge">{s.nomor}</span>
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
