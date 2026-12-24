import React, { useState, useRef, useEffect } from 'react';
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  PanInfo,
  useReducedMotion,
} from 'motion/react';
import {
  X,
  Plus,
  Minus,
  Shuffle,
  RotateCcw,
  Check,
  Loader2,
  Send,
  GripHorizontal,
  ArrowUpRight,
  Layers,
  BookOpen,
  BarChart3,
  Sliders,
  Trash2,
  Bell,
  Eye,
  Sparkles,
} from 'lucide-react';
import { UiDocSection } from './UiDocBlock';
import { ToggleSwitch } from '../ui/ToggleSwitch';
import { RollingNumber } from '../ui/RollingNumber';
import { playUiMotionSound } from '../../utils/uiMotionSound';
import { getCappedStaggerDelaySec, getCappedStaggerStepMs } from '../../utils/motionRules';
import {
  ACTION_BTN_PRIMARY,
  ACTION_BTN_SECONDARY,
  ACTION_BTN_SOFT_PRIMARY,
} from '../../constants/buttonStyles';

interface SharedCardItem {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  detail: string;
  metric: string;
  accent: string;
  icon: React.FC<{ className?: string }>;
}

const SHARED_CARDS: SharedCardItem[] = [
  {
    id: 'curriculum',
    category: 'Kurikulum',
    title: 'Struktur Modul GMS II',
    subtitle: '12 bab terstruktur · Pembaruan Rev II',
    detail:
      'Saat kartu ditekan, kontainer, header visual, dan judul berkembang mulus ke layar detail lewat layoutId bersama sehingga pengguna tidak kehilangan konteks spasial.',
    metric: '12 Modul · 98% Selesai',
    accent: '#ee2e65',
    icon: BookOpen,
  },
  {
    id: 'analytics',
    category: 'Analitik',
    title: 'Performa & Kehadiran',
    subtitle: 'Tren mingguan · 4 kelas aktif',
    detail:
      'Transisi shared element menjaga kontinuitas visual dari ringkasan kartu ke tampilan analitik lengkap tanpa kedipan halaman atau potongan kasar.',
    metric: '94.6% Rata-rata',
    accent: '#6366f1',
    icon: BarChart3,
  },
  {
    id: 'tokens',
    category: 'Sistem Desain',
    title: 'Token Gerak & Spasi',
    subtitle: 'Skala 8pt · Spring & Easing',
    detail:
      'Semua komponen berbagi kurva fisik yang sama saat berpindah dari tampilan daftar ke tampilan detail maupun kembali ke grid semula.',
    metric: '8 Pola · 60fps',
    accent: '#10b981',
    icon: Layers,
  },
];

interface LayoutTaskItem {
  id: string;
  title: string;
  tag: 'Desain' | 'Motion' | 'Sistem';
  priority: number;
}

const INITIAL_LAYOUT_ITEMS: LayoutTaskItem[] = [
  { id: 'lt-1', title: 'Transisi kartu ke detail', tag: 'Motion', priority: 1 },
  { id: 'lt-2', title: 'Skala spasi 8pt & kontras', tag: 'Desain', priority: 2 },
  { id: 'lt-3', title: 'Spring bottom sheet', tag: 'Motion', priority: 3 },
  { id: 'lt-4', title: 'Token dark mode bertingkat', tag: 'Sistem', priority: 4 },
  { id: 'lt-5', title: 'Validasi form terstruktur', tag: 'Desain', priority: 5 },
  { id: 'lt-6', title: 'Rolling counter angka', tag: 'Sistem', priority: 6 },
];

interface ExitFeedItem {
  id: string;
  title: string;
  meta: string;
}

const INITIAL_EXIT_ITEMS: ExitFeedItem[] = [
  { id: 'ex-1', title: 'Jadwal sesi evaluasi diperbarui', meta: 'Baru saja' },
  { id: 'ex-2', title: 'Draft materi Bab 4 siap ditinjau', meta: '2 mnt lalu' },
  { id: 'ex-3', title: 'Sinkronisasi presensi selesai', meta: '5 mnt lalu' },
];

const STAGGER_ROWS = [
  { title: 'Identitas modul & ringkasan', meta: 'Header' },
  { title: 'Ringkasan metrik kehadiran', meta: 'KPI' },
  { title: 'Daftar materi terverifikasi', meta: 'Konten' },
  { title: 'Catatan instruktur & evaluasi', meta: 'Ulasan' },
  { title: 'Aksi publikasi utama', meta: 'Footer' },
  { title: 'Daftar hadir sesi mingguan', meta: 'Presensi' },
  { title: 'Rubrik penilaian proyek', meta: 'Evaluasi' },
  { title: 'Lampiran silabus PDF Rev II', meta: 'Dokumen' },
  { title: 'Riwayat revisi konten', meta: 'Versi' },
  { title: 'Pengaturan akses kelas', meta: 'Izin' },
  { title: 'Integrasi kalender sesi', meta: 'Jadwal' },
  { title: 'Notifikasi pengingat otomatis', meta: 'Pesan' },
  { title: 'Arsip soal latihan mandiri', meta: 'Bank Soal' },
  { title: 'Rekap partisipasi forum', meta: 'Diskusi' },
  { title: 'Sertifikat penyelesaian', meta: 'Kelulusan' },
  { title: 'Ekspor laporan akhir batch', meta: 'Laporan' },
];

export const EightMotionPatternsUiKit: React.FC = () => {
  const osReduced = Boolean(useReducedMotion());

  // 1. Shared Element
  const [selectedSharedId, setSelectedSharedId] = useState<string | null>(null);
  const selectedShared = SHARED_CARDS.find((c) => c.id === selectedSharedId) || null;

  useEffect(() => {
    if (!selectedSharedId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedSharedId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedSharedId]);

  // 2. Spring (Toggle, Drag, Sheet)
  const [springToggleOn, setSpringToggleOn] = useState(true);
  const [springFeel, setSpringFeel] = useState<'snappy' | 'bouncy'>('snappy');
  const [miniSheetOpen, setMiniSheetOpen] = useState(false);
  const dragArenaRef = useRef<HTMLDivElement>(null);

  const springConfig =
    springFeel === 'bouncy'
      ? { type: 'spring' as const, stiffness: 360, damping: 16, mass: 0.85 }
      : { type: 'spring' as const, stiffness: 460, damping: 28, mass: 0.78 };

  const handleMiniSheetDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 46 || info.velocity.y > 220) {
      setMiniSheetOpen(false);
      playUiMotionSound('tick');
    }
  };

  // 3. Morph
  const [morphPhase, setMorphPhase] = useState<'idle' | 'loading' | 'done'>('idle');
  const [composerExpanded, setComposerExpanded] = useState(false);
  const [quickNote, setQuickNote] = useState('');
  const [sentNote, setSentNote] = useState<string | null>(null);
  const morphTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (morphTimerRef.current) window.clearTimeout(morphTimerRef.current);
    };
  }, []);

  const triggerMorphAction = () => {
    if (morphPhase === 'loading') return;
    if (morphPhase === 'done') {
      setMorphPhase('idle');
      playUiMotionSound('tick');
      return;
    }
    setMorphPhase('loading');
    playUiMotionSound('pop');
    morphTimerRef.current = window.setTimeout(() => {
      setMorphPhase('done');
      playUiMotionSound('success');
    }, 950);
  };

  // 4. Stagger (40ms per row, capped at 300ms total, unified simultaneous exit on close)
  const [staggerCount, setStaggerCount] = useState<5 | 10 | 16>(5);
  const [staggerOpen, setStaggerOpen] = useState(true);
  const [staggerSeq, setStaggerSeq] = useState(1);
  const visibleStaggerRows = STAGGER_ROWS.slice(0, staggerCount);
  const effectiveStepMs = getCappedStaggerStepMs(staggerCount, 40, 300);
  const totalSpreadMs = Math.round(effectiveStepMs * Math.max(0, staggerCount - 1));
  const uncappedSpreadMs = 40 * Math.max(0, staggerCount - 1);

  // 5. Layout Animation
  const [layoutFilter, setLayoutFilter] = useState<'Semua' | 'Desain' | 'Motion' | 'Sistem'>('Semua');
  const [layoutItems, setLayoutItems] = useState<LayoutTaskItem[]>(INITIAL_LAYOUT_ITEMS);
  const nextLayoutIdRef = useRef(7);

  const visibleLayoutItems =
    layoutFilter === 'Semua'
      ? layoutItems
      : layoutItems.filter((item) => item.tag === layoutFilter);

  const shuffleLayoutItems = () => {
    setLayoutItems((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
    playUiMotionSound('tick');
  };

  const addLayoutItem = () => {
    const idNum = nextLayoutIdRef.current++;
    const tags: Array<'Desain' | 'Motion' | 'Sistem'> = ['Desain', 'Motion', 'Sistem'];
    const tag = layoutFilter === 'Semua' ? tags[idNum % tags.length] : layoutFilter;
    setLayoutItems((prev) => [
      { id: `lt-${idNum}`, title: `Komponen baru #${idNum}`, tag, priority: idNum },
      ...prev,
    ]);
    playUiMotionSound('pop');
  };

  // 6. Rolling Numbers
  const [revenue, setRevenue] = useState(14850);
  const [activeUsers, setActiveUsers] = useState(4892);
  const [completionRate, setCompletionRate] = useState(94.6);

  const adjustMetrics = (deltaRev: number, deltaUsers: number, deltaRate: number) => {
    setRevenue((v) => Math.max(0, v + deltaRev));
    setActiveUsers((v) => Math.max(0, v + deltaUsers));
    setCompletionRate((v) => Math.min(100, Math.max(0, Number((v + deltaRate).toFixed(1)))));
    playUiMotionSound('tick');
  };

  const randomizeMetrics = () => {
    setRevenue(Math.floor(8500 + Math.random() * 42000));
    setActiveUsers(Math.floor(1200 + Math.random() * 8800));
    setCompletionRate(Number((72 + Math.random() * 27.5).toFixed(1)));
    playUiMotionSound('pop');
  };

  // 7. Exit Animation (Faster out than in)
  const [exitItems, setExitItems] = useState<ExitFeedItem[]>(INITIAL_EXIT_ITEMS);
  const [exitBannerOpen, setExitBannerOpen] = useState(true);
  const [fastExitMode, setFastExitMode] = useState(true);
  const exitCounterRef = useRef(4);

  const addExitItem = () => {
    const n = exitCounterRef.current++;
    setExitItems((prev) => [
      { id: `ex-${n}`, title: `Notifikasi pembaruan #${n}`, meta: 'Baru saja' },
      ...prev,
    ]);
    playUiMotionSound('pop');
  };

  const dismissExitItem = (id: string) => {
    setExitItems((prev) => prev.filter((item) => item.id !== id));
    playUiMotionSound('tick');
  };

  // 8. Reduced Motion (Swap big moves for fades)
  const [reducedPreview, setReducedPreview] = useState(false);
  const [reducedStageSeq, setReducedStageSeq] = useState(1);
  const [reducedDrawerOpen, setReducedDrawerOpen] = useState(true);
  const [reducedMetric, setReducedMetric] = useState(1284);
  const effectiveReduced = reducedPreview || osReduced;

  return (
    <div className="space-y-8">
      {/* 1. SHARED ELEMENT */}
      <UiDocSection
        id="mot-shared-element"
        title="1. Shared Element — Tapped Item Grows Into Next Screen"
        description="Elemen yang ditekan berkembang langsung menjadi layar detail menggunakan layoutId bersama sehingga kontinuitas visual tetap terjaga. Tekan kartu mana pun untuk membuka detailnya, lalu tutup untuk kembali mulus ke posisi asal."
        classesHint="LayoutGroup | motion.div layoutId='shared-card-{id}' | spring(stiffness: 420, damping: 32)"
        codeSnippet={`<LayoutGroup>
  {cards.map((card) => (
    <motion.button key={card.id} layoutId={\`card-\${card.id}\`} onClick={() => setSelected(card)}>
      <motion.h4 layoutId={\`title-\${card.id}\`}>{card.title}</motion.h4>
    </motion.button>
  ))}

  <AnimatePresence>
    {selected && (
      <motion.div layoutId={\`card-\${selected.id}\`} className="detail-panel">
        <motion.h4 layoutId={\`title-\${selected.id}\`}>{selected.title}</motion.h4>
      </motion.div>
    )}
  </AnimatePresence>
</LayoutGroup>`}
      >
        <LayoutGroup id="mot-shared-element-group">
          <div className="relative rounded-xl border border-[#E5E7EB] dark:border-white/[0.10] bg-[#F9FAFB] dark:bg-[#181B21] p-4 sm:p-5 min-h-[248px]">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {SHARED_CARDS.map((card) => {
                const Icon = card.icon;
                const isSelected = selectedSharedId === card.id;
                return (
                  <motion.button
                    key={card.id}
                    type="button"
                    layoutId={osReduced ? undefined : `shared-card-${card.id}`}
                    onClick={() => {
                      setSelectedSharedId(card.id);
                      playUiMotionSound('pop');
                    }}
                    transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }}
                    className={`text-left rounded-xl border border-[#E5E7EB] dark:border-white/[0.10] bg-white dark:bg-[#1E222B] p-4 space-y-3 cursor-pointer hover:border-gray-300 dark:hover:border-white/20 transition-colors ${
                      isSelected ? 'opacity-0 pointer-events-none' : 'opacity-100'
                    }`}
                  >
                    <motion.div
                      layoutId={osReduced ? undefined : `shared-icon-${card.id}`}
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-white"
                      style={{ backgroundColor: card.accent }}
                    >
                      <Icon className="w-5 h-5" />
                    </motion.div>
                    <div className="space-y-1">
                      <div className="text-xs text-[#525866] dark:text-gray-400">
                        {card.category}
                      </div>
                      <motion.h4
                        layoutId={osReduced ? undefined : `shared-title-${card.id}`}
                        className="text-sm font-semibold text-gray-900 dark:text-[#F3F4F6] leading-[1.35]"
                      >
                        {card.title}
                      </motion.h4>
                      <p className="text-xs text-[#525866] dark:text-gray-400 leading-[1.5]">
                        {card.subtitle}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-gray-100 dark:border-white/[0.06] flex items-center justify-between text-xs font-medium text-[#374151] dark:text-gray-300">
                      <span className="tabular-nums">{card.metric}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-gray-400" />
                    </div>
                  </motion.button>
                );
              })}
            </div>

            <AnimatePresence>
              {selectedShared && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.16 } }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  onClick={() => {
                    setSelectedSharedId(null);
                    playUiMotionSound('tick');
                  }}
                  className="absolute inset-0 z-20 rounded-xl bg-gray-950/35 dark:bg-black/60 backdrop-blur-[2px] p-4 sm:p-5 flex items-center justify-center"
                >
                  <motion.div
                    layoutId={osReduced ? undefined : `shared-card-${selectedShared.id}`}
                    onClick={(e) => e.stopPropagation()}
                    transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }}
                    className="w-full max-w-lg rounded-xl border border-[#D1D5DB] dark:border-white/[0.14] bg-white dark:bg-[#252A34] p-5 shadow-xl space-y-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <motion.div
                          layoutId={osReduced ? undefined : `shared-icon-${selectedShared.id}`}
                          className="w-11 h-11 rounded-lg flex items-center justify-center text-white shrink-0"
                          style={{ backgroundColor: selectedShared.accent }}
                        >
                          <selectedShared.icon className="w-5 h-5" />
                        </motion.div>
                        <div className="min-w-0">
                          <div className="text-xs text-[#525866] dark:text-gray-400">
                            {selectedShared.category} · {selectedShared.metric}
                          </div>
                          <motion.h4
                            layoutId={osReduced ? undefined : `shared-title-${selectedShared.id}`}
                            className="text-base font-semibold text-gray-900 dark:text-[#F3F4F6] leading-[1.35]"
                          >
                            {selectedShared.title}
                          </motion.h4>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSharedId(null);
                          playUiMotionSound('tick');
                        }}
                        aria-label="Tutup tampilan detail"
                        className="touch-target-44 w-9 h-9 rounded-lg inline-flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/[0.08] hover:text-gray-900 dark:hover:text-white cursor-pointer shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <motion.p
                      initial={{ opacity: 0, y: osReduced ? 0 : 6 }}
                      animate={{ opacity: 1, y: 0, transition: { duration: 0.18, delay: 0.05 } }}
                      exit={{ opacity: 0, transition: { duration: 0.08 } }}
                      className="text-[13.5px] text-[#374151] dark:text-gray-200 leading-[1.55]"
                    >
                      {selectedShared.detail}
                    </motion.p>

                    <div className="pt-3 border-t border-gray-200 dark:border-white/[0.10] flex items-center justify-between gap-3">
                      <span className="text-xs text-[#525866] dark:text-gray-400">
                        Tekan Esc atau klik luar untuk kembali
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSharedId(null);
                          playUiMotionSound('tick');
                        }}
                        className={ACTION_BTN_PRIMARY}
                      >
                        Kembali ke Grid
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </LayoutGroup>
      </UiDocSection>

      {/* 2. SPRING PHYSICS (TOGGLES, DRAGS & SHEETS) */}
      <UiDocSection
        id="mot-spring-physics"
        title="2. Spring — Physics for Toggles, Drags & Sheets"
        description="Fisika pegas (stiffness, damping, mass) membuat toggle, objek yang diseret, dan bottom sheet merespons kecepatan jari secara alami tanpa terasa kaku."
        classesHint="type: 'spring' · drag + dragSnapToOrigin + dragElastic · swipe-to-dismiss sheet"
        codeSnippet={`// Toggle, Drag & Sheet Spring Physics
<motion.div
  drag
  dragConstraints={arenaRef}
  dragElastic={0.28}
  dragSnapToOrigin
  dragTransition={{ bounceStiffness: 420, bounceDamping: 22 }}
/>

// Swipeable Sheet
<motion.div
  drag="y"
  dragConstraints={{ top: 0 }}
  onDragEnd={(_, info) => (info.offset.y > 46 || info.velocity.y > 220) && close()}
  transition={{ type: 'spring', stiffness: 460, damping: 28, mass: 0.78 }}
/>`}
        actions={
          <div className="inline-flex items-center p-1 rounded-lg bg-gray-100 dark:bg-[#1E222B] border border-gray-200 dark:border-white/[0.10] text-xs">
            <button
              type="button"
              onClick={() => {
                setSpringFeel('snappy');
                playUiMotionSound('tick');
              }}
              className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
                springFeel === 'snappy'
                  ? 'bg-white dark:bg-[#2E3440] text-[#9D113C] dark:text-[#fbc2d4] shadow-2xs'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              Snappy (460 / 28)
            </button>
            <button
              type="button"
              onClick={() => {
                setSpringFeel('bouncy');
                playUiMotionSound('tick');
              }}
              className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
                springFeel === 'bouncy'
                  ? 'bg-white dark:bg-[#2E3440] text-[#9D113C] dark:text-[#fbc2d4] shadow-2xs'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              Bouncy (360 / 16)
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* 2A. Spring Toggle */}
          <div className="rounded-xl border border-[#E5E7EB] dark:border-white/[0.10] bg-[#F9FAFB] dark:bg-[#181B21] p-4 flex flex-col justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-gray-900 dark:text-[#F3F4F6]">
                Spring Toggle
              </div>
              <p className="text-xs text-[#525866] dark:text-gray-400 leading-[1.5]">
                Thumb meluncur dengan percepatan pegas dan sedikit kompresi saat ditekan.
              </p>
            </div>
            <div className="rounded-lg bg-white dark:bg-[#1E222B] border border-[#E5E7EB] dark:border-white/[0.08] p-3.5 flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#374151] dark:text-gray-200">
                Mode Fokus: {springToggleOn ? 'Aktif' : 'Nonaktif'}
              </span>
              <ToggleSwitch
                checked={springToggleOn}
                onChange={setSpringToggleOn}
                size="lg"
                ariaLabel="Toggle mode fokus dengan spring"
              />
            </div>
          </div>

          {/* 2B. Spring Drag & Rebound */}
          <div className="rounded-xl border border-[#E5E7EB] dark:border-white/[0.10] bg-[#F9FAFB] dark:bg-[#181B21] p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-gray-900 dark:text-[#F3F4F6]">
                Spring Drag &amp; Rebound
              </div>
              <p className="text-xs text-[#525866] dark:text-gray-400 leading-[1.5]">
                Seret kapsul ke arah mana saja lalu lepaskan untuk merasakan pantulan balik.
              </p>
            </div>
            <div
              ref={dragArenaRef}
              className="relative h-28 rounded-lg bg-white dark:bg-[#1E222B] border border-dashed border-[#D1D5DB] dark:border-white/[0.16] flex items-center justify-center overflow-hidden"
            >
              <motion.div
                drag
                dragConstraints={dragArenaRef}
                dragElastic={0.28}
                dragSnapToOrigin
                dragTransition={{
                  bounceStiffness: springFeel === 'bouncy' ? 320 : 460,
                  bounceDamping: springFeel === 'bouncy' ? 14 : 26,
                }}
                whileDrag={{ scale: 1.06, cursor: 'grabbing' }}
                onDragEnd={() => playUiMotionSound('land')}
                className="touch-none select-none cursor-grab px-3.5 py-2 rounded-lg bg-[#ee2e65] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-md"
              >
                <GripHorizontal className="w-3.5 h-3.5" />
                <span>Seret &amp; Lepas</span>
              </motion.div>
            </div>
          </div>

          {/* 2C. Spring Bottom Sheet */}
          <div className="rounded-xl border border-[#E5E7EB] dark:border-white/[0.10] bg-[#F9FAFB] dark:bg-[#181B21] p-4 flex flex-col justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-gray-900 dark:text-[#F3F4F6]">
                Spring Bottom Sheet
              </div>
              <p className="text-xs text-[#525866] dark:text-gray-400 leading-[1.5]">
                Buka sheet lalu tarik handle ke bawah untuk menutup berdasarkan kecepatan gestur.
              </p>
            </div>
            <div className="relative h-28 rounded-lg bg-white dark:bg-[#1E222B] border border-[#E5E7EB] dark:border-white/[0.08] overflow-hidden flex items-center justify-center">
              <button
                type="button"
                onClick={() => {
                  setMiniSheetOpen(true);
                  playUiMotionSound('pop');
                }}
                className={ACTION_BTN_SOFT_PRIMARY}
              >
                Buka Spring Sheet
              </button>

              <AnimatePresence>
                {miniSheetOpen && (
                  <>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1, transition: { duration: 0.16 } }}
                      exit={{ opacity: 0, transition: { duration: 0.11 } }}
                      onClick={() => setMiniSheetOpen(false)}
                      className="absolute inset-0 bg-gray-950/35 dark:bg-black/55"
                    />
                    <motion.div
                      drag="y"
                      dragConstraints={{ top: 0, bottom: 110 }}
                      dragElastic={{ top: 0.08, bottom: 0.45 }}
                      onDragEnd={handleMiniSheetDragEnd}
                      initial={{ y: '100%' }}
                      animate={{ y: 0, transition: springConfig }}
                      exit={{ y: '100%', transition: { duration: 0.14, ease: [0.23, 1, 0.32, 1] } }}
                      className="absolute inset-x-0 bottom-0 rounded-t-xl bg-white dark:bg-[#252A34] border-t border-[#D1D5DB] dark:border-white/[0.14] px-3.5 pt-2 pb-3 shadow-lg cursor-grab active:cursor-grabbing"
                    >
                      <div className="w-8 h-1 rounded-full bg-gray-300 dark:bg-white/25 mx-auto mb-2" />
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-gray-900 dark:text-white">
                          Tarik ke bawah untuk tutup
                        </span>
                        <button
                          type="button"
                          onClick={() => setMiniSheetOpen(false)}
                          className="text-xs font-semibold text-[#C11448] dark:text-[#f895b5] cursor-pointer"
                        >
                          Tutup
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </UiDocSection>

      {/* 3. MORPH */}
      <UiDocSection
        id="mot-morph"
        title="3. Morph — One Shape Smoothly Becomes the Next State"
        description="Satu bentuk wadah bertransformasi mulus menjadi status berikutnya (lebar, radius, warna, dan konten) tanpa memutus perhatian pengguna."
        classesHint="motion.button layout | shared layoutId='morph-composer' | AnimatePresence mode='popLayout'"
        codeSnippet={`<motion.button
  layout
  transition={{ type: 'spring', stiffness: 440, damping: 28 }}
  className={phase === 'done' ? 'bg-emerald-600' : 'bg-[#ee2e65]'}
>
  <AnimatePresence mode="popLayout" initial={false}>
    <motion.span key={phase} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
      {phase === 'idle' ? 'Simpan' : phase === 'loading' ? 'Menyimpan...' : 'Tersimpan'}
    </motion.span>
  </AnimatePresence>
</motion.button>`}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 3A. Morphing Multi-State Submit Button */}
          <div className="rounded-xl border border-[#E5E7EB] dark:border-white/[0.10] bg-[#F9FAFB] dark:bg-[#181B21] p-4 space-y-3">
            <div className="space-y-0.5">
              <div className="text-xs font-semibold text-gray-900 dark:text-[#F3F4F6]">
                Morphing Action Button
              </div>
              <p className="text-xs text-[#525866] dark:text-gray-400 leading-[1.5]">
                Klik tombol untuk melihat transisi mulus: Idle → Loading → Tersimpan.
              </p>
            </div>

            <div className="h-16 rounded-lg bg-white dark:bg-[#1E222B] border border-[#E5E7EB] dark:border-white/[0.08] flex items-center justify-center px-4">
              <motion.button
                type="button"
                layout
                onClick={triggerMorphAction}
                transition={{ type: 'spring', stiffness: 460, damping: 30, mass: 0.8 }}
                className={`touch-target-44 h-10 px-5 text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 overflow-hidden cursor-pointer ${
                  morphPhase === 'done'
                    ? 'rounded-full bg-emerald-600 hover:bg-emerald-700'
                    : morphPhase === 'loading'
                    ? 'rounded-full bg-[#1C1D21] dark:bg-[#2E3440]'
                    : 'rounded-lg bg-[#ee2e65] hover:bg-[#d82256]'
                }`}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {morphPhase === 'idle' && (
                    <motion.span
                      key="idle"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0, transition: { duration: 0.18 } }}
                      exit={{ opacity: 0, y: -8, transition: { duration: 0.11 } }}
                      className="inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Simpan Perubahan</span>
                    </motion.span>
                  )}
                  {morphPhase === 'loading' && (
                    <motion.span
                      key="loading"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0, transition: { duration: 0.18 } }}
                      exit={{ opacity: 0, y: -8, transition: { duration: 0.11 } }}
                      className="inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Menyimpan...</span>
                    </motion.span>
                  )}
                  {morphPhase === 'done' && (
                    <motion.span
                      key="done"
                      initial={{ opacity: 0, scale: 0.88 }}
                      animate={{ opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 460, damping: 24 } }}
                      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.11 } }}
                      className="inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      <Check className="w-4 h-4" />
                      <span>Tersimpan · Klik Reset</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
          </div>

          {/* 3B. Morphing FAB into Quick Composer */}
          <div className="rounded-xl border border-[#E5E7EB] dark:border-white/[0.10] bg-[#F9FAFB] dark:bg-[#181B21] p-4 space-y-3">
            <div className="space-y-0.5">
              <div className="text-xs font-semibold text-gray-900 dark:text-[#F3F4F6]">
                FAB → Quick Input Morph
              </div>
              <p className="text-xs text-[#525866] dark:text-gray-400 leading-[1.5]">
                Tombol ringkas bermorfosis menjadi bilah catatan cepat di tempat yang sama.
              </p>
            </div>

            <LayoutGroup id="morph-composer-group">
              <div className="h-16 rounded-lg bg-white dark:bg-[#1E222B] border border-[#E5E7EB] dark:border-white/[0.08] flex items-center justify-center px-3">
                {!composerExpanded ? (
                  <motion.button
                    type="button"
                    layoutId={osReduced ? undefined : 'morph-composer-box'}
                    onClick={() => {
                      setComposerExpanded(true);
                      playUiMotionSound('pop');
                    }}
                    transition={{ type: 'spring', stiffness: 440, damping: 30 }}
                    className="touch-target-44 h-10 px-4 rounded-full bg-[#1C1D21] dark:bg-[#ee2e65] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{sentNote ? `Terkirim: "${sentNote}"` : 'Catatan Cepat'}</span>
                  </motion.button>
                ) : (
                  <motion.form
                    layoutId={osReduced ? undefined : 'morph-composer-box'}
                    transition={{ type: 'spring', stiffness: 440, damping: 30 }}
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (quickNote.trim()) {
                        setSentNote(quickNote.trim().slice(0, 22));
                        setQuickNote('');
                        playUiMotionSound('success');
                      } else {
                        playUiMotionSound('tick');
                      }
                      setComposerExpanded(false);
                    }}
                    className="w-full flex items-center gap-2 p-1.5 pl-3 rounded-xl border border-[#ee2e65] bg-white dark:bg-[#252A34] ring-2 ring-[#ee2e65]/15"
                  >
                    <input
                      type="text"
                      autoFocus
                      value={quickNote}
                      onChange={(e) => setQuickNote(e.target.value)}
                      placeholder="Tulis catatan singkat..."
                      className="flex-1 min-w-0 bg-transparent text-xs text-gray-900 dark:text-white outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Kirim catatan"
                      className="w-8 h-8 rounded-lg bg-[#ee2e65] text-white inline-flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setComposerExpanded(false);
                        playUiMotionSound('tick');
                      }}
                      aria-label="Tutup input cepat"
                      className="w-8 h-8 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-white/[0.08] inline-flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </motion.form>
                )}
              </div>
            </LayoutGroup>
          </div>
        </div>
      </UiDocSection>

      {/* 4. STAGGER (40MS STEP, 300MS CAP, UNIFIED EXIT) */}
      <UiDocSection
        id="mot-stagger-cascade"
        title="4. Stagger — 40ms/Row, 300ms Total Cap & Leave Together on Close"
        description="Daftar yang muncul serentak tidak memberi arah bagi mata. Mulai tiap baris ~40ms setelah baris sebelumnya, batasi total sebaran maksimal 300ms berapa pun panjang daftarnya, dan saat ditutup keluarkan semua baris bersama-sama tanpa jeda (delay: 0)."
        classesHint="step = Math.min(40, 300 / (count - 1)) · total <= 300ms · exit delay: 0 (leave together)"
        codeSnippet={`import { getCappedStaggerDelaySec } from '../../utils/motionRules';

<AnimatePresence>
  {isOpen && rows.map((row, idx) => (
    <motion.div
      key={row.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{
        opacity: 1, y: 0,
        transition: {
          delay: getCappedStaggerDelaySec(idx, rows.length, 40, 300), // 40ms step, capped 300ms
          type: 'spring', stiffness: 440, damping: 28,
        },
      }}
      exit={{
        opacity: 0, y: -6,
        transition: { duration: 0.13, delay: 0 }, // Leave together!
      }}
    />
  ))}
</AnimatePresence>`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-0.5 rounded-lg bg-gray-100 dark:bg-[#1E222B] border border-gray-200 dark:border-white/[0.10] text-xs">
              {([5, 10, 16] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => {
                    setStaggerCount(cnt);
                    setStaggerOpen(true);
                    setStaggerSeq((s) => s + 1);
                    playUiMotionSound('tick');
                  }}
                  className={`px-2.5 py-1 rounded-md font-semibold tabular-nums cursor-pointer transition-colors ${
                    staggerCount === cnt
                      ? 'bg-white dark:bg-[#2E3440] text-[#9D113C] dark:text-[#fbc2d4] shadow-2xs'
                      : 'text-gray-600 dark:text-gray-400'
                  }`}
                >
                  {cnt} baris
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                if (staggerOpen) {
                  setStaggerOpen(false);
                  playUiMotionSound('tick');
                } else {
                  setStaggerOpen(true);
                  setStaggerSeq((s) => s + 1);
                  playUiMotionSound('pop');
                }
              }}
              className={staggerOpen ? ACTION_BTN_SECONDARY : ACTION_BTN_PRIMARY}
            >
              <span>{staggerOpen ? 'Tutup Semua Bersama' : 'Buka Cascade'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setStaggerOpen(true);
                setStaggerSeq((s) => s + 1);
                playUiMotionSound('pop');
              }}
              className={ACTION_BTN_SOFT_PRIMARY}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Replay</span>
            </button>
          </div>
        }
      >
        <div className="space-y-3 max-w-2xl">
          {/* Live Math Bar showing 40ms step + 300ms Cap */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-[#F9FAFB] dark:bg-[#1E222B] border border-[#E5E7EB] dark:border-white/[0.10] text-xs tabular-nums">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[#374151] dark:text-gray-200">
              <span>
                Jeda efektif: <strong className="text-[#C11448] dark:text-[#f895b5]">{Math.round(effectiveStepMs)}ms/baris</strong>
              </span>
              <span aria-hidden="true" className="text-gray-300 dark:text-gray-600">·</span>
              <span>
                Total sebaran: <strong className="text-emerald-700 dark:text-emerald-400">{totalSpreadMs}ms</strong>
                {uncappedSpreadMs > 300 && (
                  <span className="text-[#525866] dark:text-gray-400 ml-1">
                    (dibatasi dari {uncappedSpreadMs}ms)
                  </span>
                )}
              </span>
            </div>
            <span className="font-mono text-[11px] text-[#525866] dark:text-gray-400">
              Exit: 130ms · delay 0ms (serentak)
            </span>
          </div>

          <div className="min-h-[212px] max-h-[340px] overflow-y-auto rounded-xl border border-[#E5E7EB] dark:border-white/[0.10] bg-white dark:bg-[#181B21]">
            <AnimatePresence mode="wait">
              {staggerOpen ? (
                <motion.div
                  key={`stagger-list-${staggerSeq}-${staggerCount}`}
                  initial={{ opacity: 1 }}
                  exit={{
                    opacity: 0,
                    y: osReduced ? 0 : -6,
                    transition: { duration: 0.13, delay: 0, ease: [0.23, 1, 0.32, 1] },
                  }}
                  className="divide-y divide-[#E5E7EB] dark:divide-white/[0.08]"
                >
                  {visibleStaggerRows.map((row, idx) => {
                    const rowDelaySec = osReduced
                      ? 0
                      : getCappedStaggerDelaySec(idx, visibleStaggerRows.length, 40, 300);
                    return (
                      <motion.div
                        key={row.title}
                        initial={osReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                        animate={{
                          opacity: 1,
                          y: 0,
                          transition: osReduced
                            ? { duration: 0.14 }
                            : {
                                delay: rowDelaySec,
                                type: 'spring',
                                stiffness: 440,
                                damping: 28,
                                mass: 0.78,
                              },
                        }}
                        className="px-4 py-2.5 flex items-center justify-between gap-4 text-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono text-[11px] font-semibold text-[#C11448] dark:text-[#f895b5] tabular-nums w-5">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="font-medium text-gray-900 dark:text-gray-100 truncate">
                            {row.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[#525866] dark:text-gray-400 shrink-0 tabular-nums">
                          <span>{row.meta}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[11px]">
                            +{Math.round(rowDelaySec * 1000)}ms
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              ) : (
                <motion.div
                  key="stagger-closed"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.15 } }}
                  exit={{ opacity: 0, transition: { duration: 0.1 } }}
                  className="h-[212px] flex flex-col items-center justify-center gap-2 text-xs text-[#525866] dark:text-gray-400 px-4 text-center"
                >
                  <span>Semua {staggerCount} baris keluar bersamaan (delay: 0ms).</span>
                  <button
                    type="button"
                    onClick={() => {
                      setStaggerOpen(true);
                      setStaggerSeq((s) => s + 1);
                      playUiMotionSound('pop');
                    }}
                    className="font-semibold text-[#C11448] dark:text-[#f895b5] hover:underline cursor-pointer"
                  >
                    Buka lagi dengan cascade 40ms (cap 300ms)
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </UiDocSection>

      {/* 5. LAYOUT ANIMATION (SLIDE INTO PLACE) */}
      <UiDocSection
        id="mot-layout-slide"
        title="5. Layout Animation — Slide Things Into Place Instead of Jumping"
        description="Saat item disaring, diacak, ditambah, atau dihapus, elemen lain meluncur otomatis ke koordinat barunya menggunakan FLIP layout projection."
        classesHint="motion.div layout | AnimatePresence mode='popLayout' | layoutId active filter"
        codeSnippet={`<AnimatePresence mode="popLayout">
  {filteredItems.map((item) => (
    <motion.div
      key={item.id}
      layout
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.12 } }}
      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
    >
      {item.title}
    </motion.div>
  ))}
</AnimatePresence>`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={shuffleLayoutItems}
              className={ACTION_BTN_SECONDARY}
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Acak</span>
            </button>
            <button
              type="button"
              onClick={addLayoutItem}
              className={ACTION_BTN_PRIMARY}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Item</span>
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          {/* Filter Tabs with sliding layoutId background */}
          <LayoutGroup id="layout-filter-tabs">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-gray-100 dark:bg-[#1E222B] border border-gray-200 dark:border-white/[0.10] text-xs">
              {(['Semua', 'Desain', 'Motion', 'Sistem'] as const).map((tab) => {
                const active = layoutFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setLayoutFilter(tab);
                      playUiMotionSound('tick');
                    }}
                    className={`relative px-3 py-1.5 rounded-md font-semibold cursor-pointer transition-colors ${
                      active
                        ? 'text-[#9D113C] dark:text-[#fbc2d4]'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={osReduced ? undefined : 'layout-active-tab-bg'}
                        transition={{ type: 'spring', stiffness: 480, damping: 32 }}
                        className="absolute inset-0 rounded-md bg-white dark:bg-[#2E3440] shadow-2xs"
                      />
                    )}
                    <span className="relative z-10">{tab}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <AnimatePresence mode="popLayout">
              {visibleLayoutItems.map((item) => (
                <motion.div
                  key={item.id}
                  layout={!osReduced}
                  initial={osReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={
                    osReduced
                      ? { opacity: 0, transition: { duration: 0.1 } }
                      : { opacity: 0, scale: 0.94, transition: { duration: 0.12 } }
                  }
                  transition={{ type: 'spring', stiffness: 420, damping: 30, mass: 0.8 }}
                  className="rounded-xl border border-[#E5E7EB] dark:border-white/[0.10] bg-white dark:bg-[#1E222B] px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-gray-900 dark:text-gray-100 truncate">
                      {item.title}
                    </div>
                    <div className="text-xs text-[#525866] dark:text-gray-400">
                      {item.tag} · Prioritas {item.priority}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLayoutItems((prev) => prev.filter((x) => x.id !== item.id));
                      playUiMotionSound('tick');
                    }}
                    aria-label={`Hapus ${item.title}`}
                    className="touch-target-44 w-8 h-8 rounded-lg inline-flex items-center justify-center text-gray-400 hover:text-[#C11448] hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </UiDocSection>

      {/* 6. ROLLING NUMBERS */}
      <UiDocSection
        id="mot-rolling-numbers"
        title="6. Rolling Numbers — Digits Roll to the New Value Instead of Swapping"
        description="Komponen reusable RollingNumber memutar setiap digit secara vertikal layaknya odometer dengan tabular-nums sehingga posisi angka tidak bergeser."
        classesHint="<RollingNumber value={14850} prefix='$' /> · tabular-nums · spring digit reel"
        codeSnippet={`import { RollingNumber } from '../ui/RollingNumber';

<RollingNumber value={revenue} prefix="$" className="text-2xl text-gray-900" />
<RollingNumber value={activeUsers} className="text-2xl text-gray-900" />
<RollingNumber value={completionRate} decimals={1} suffix="%" className="text-2xl" />`}
        actions={
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => adjustMetrics(-180, -12, -0.4)}
              className={ACTION_BTN_SECONDARY}
            >
              <Minus className="w-3.5 h-3.5" />
              <span>Kurangi</span>
            </button>
            <button
              type="button"
              onClick={() => adjustMetrics(250, 19, 0.7)}
              className={ACTION_BTN_SOFT_PRIMARY}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+250</span>
            </button>
            <button
              type="button"
              onClick={randomizeMetrics}
              className={ACTION_BTN_PRIMARY}
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Acak Angka</span>
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-[#E5E7EB] dark:border-white/[0.10] bg-[#F9FAFB] dark:bg-[#181B21] p-4 space-y-1.5">
            <div className="text-xs text-[#525866] dark:text-gray-400">Pendapatan Bulanan</div>
            <RollingNumber
              value={revenue}
              prefix="$"
              className="text-2xl sm:text-3xl text-gray-900 dark:text-[#F3F4F6]"
            />
            <div className="text-xs text-emerald-700 dark:text-emerald-400">
              Odometer digit reel · Tabular
            </div>
          </div>

          <div className="rounded-xl border border-[#E5E7EB] dark:border-white/[0.10] bg-[#F9FAFB] dark:bg-[#181B21] p-4 space-y-1.5">
            <div className="text-xs text-[#525866] dark:text-gray-400">Peserta Aktif</div>
            <RollingNumber
              value={activeUsers}
              className="text-2xl sm:text-3xl text-gray-900 dark:text-[#F3F4F6]"
            />
            <div className="text-xs text-[#525866] dark:text-gray-400">
              Digit yang tetap tidak ikut berkedip
            </div>
          </div>

          <div className="rounded-xl border border-[#E5E7EB] dark:border-white/[0.10] bg-[#F9FAFB] dark:bg-[#181B21] p-4 space-y-1.5">
            <div className="text-xs text-[#525866] dark:text-gray-400">Tingkat Penyelesaian</div>
            <RollingNumber
              value={completionRate}
              decimals={1}
              suffix="%"
              className="text-2xl sm:text-3xl text-[#C11448] dark:text-[#f895b5]"
            />
            <div className="text-xs text-[#525866] dark:text-gray-400">
              Mendukung desimal, prefix &amp; suffix
            </div>
          </div>
        </div>
      </UiDocSection>

      {/* 7. EXIT ANIMATION (FASTER OUT THAN IN) */}
      <UiDocSection
        id="mot-exit-faster"
        title="7. Exit Animation — Animate Out Too, Faster Than In"
        description="Elemen yang ditutup juga harus beranimasi keluar agar tidak menghilang tiba-tiba — namun selalu lebih cepat (~120ms) daripada saat masuk (~240ms) agar terasa responsif."
        classesHint="enter: 240ms spring | exit: 120ms ease-out (2x faster out) | AnimatePresence mode='popLayout'"
        codeSnippet={`<AnimatePresence mode="popLayout">
  {items.map((item) => (
    <motion.div
      key={item.id}
      layout
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 420, damping: 28 } }}
      exit={{ opacity: 0, x: 24, scale: 0.96, transition: { duration: 0.12, ease: [0.23, 1, 0.32, 1] } }}
    />
  ))}
</AnimatePresence>`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={addExitItem}
              className={ACTION_BTN_PRIMARY}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Kartu</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setExitItems(INITIAL_EXIT_ITEMS);
                playUiMotionSound('tick');
              }}
              className={ACTION_BTN_SECONDARY}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 7A. Dismissible stack with 120ms exit */}
          <div className="rounded-xl border border-[#E5E7EB] dark:border-white/[0.10] bg-[#F9FAFB] dark:bg-[#181B21] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-gray-900 dark:text-[#F3F4F6]">
                Tumpukan Notifikasi
              </span>
              <span className="font-mono text-[11px] text-[#525866] dark:text-gray-400 tabular-nums">
                In 240ms · Out 120ms
              </span>
            </div>

            <div className="space-y-2 min-h-[156px]">
              <AnimatePresence mode="popLayout" initial={false}>
                {exitItems.length === 0 ? (
                  <motion.div
                    key="empty-feed"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { duration: 0.18 } }}
                    exit={{ opacity: 0, transition: { duration: 0.1 } }}
                    className="h-36 rounded-lg border border-dashed border-[#D1D5DB] dark:border-white/[0.14] flex flex-col items-center justify-center gap-2 text-xs text-[#525866] dark:text-gray-400"
                  >
                    <span>Semua notifikasi telah ditutup.</span>
                    <button
                      type="button"
                      onClick={addExitItem}
                      className="font-semibold text-[#C11448] dark:text-[#f895b5] hover:underline cursor-pointer"
                    >
                      Tambah notifikasi baru
                    </button>
                  </motion.div>
                ) : (
                  exitItems.map((item) => (
                    <motion.div
                      key={item.id}
                      layout={!osReduced}
                      initial={osReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
                      animate={
                        osReduced
                          ? { opacity: 1, transition: { duration: 0.16 } }
                          : {
                              opacity: 1,
                              y: 0,
                              scale: 1,
                              transition: { type: 'spring', stiffness: 420, damping: 28, mass: 0.8 },
                            }
                      }
                      exit={
                        osReduced
                          ? { opacity: 0, transition: { duration: 0.1 } }
                          : {
                              opacity: 0,
                              x: 24,
                              scale: 0.96,
                              transition: { duration: 0.12, ease: [0.23, 1, 0.32, 1] },
                            }
                      }
                      className="rounded-lg border border-[#E5E7EB] dark:border-white/[0.10] bg-white dark:bg-[#1E222B] px-3.5 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Bell className="w-3.5 h-3.5 text-[#ee2e65] shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-gray-900 dark:text-gray-100 truncate">
                            {item.title}
                          </div>
                          <div className="text-[11px] text-[#525866] dark:text-gray-400">
                            {item.meta}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => dismissExitItem(item.id)}
                        aria-label={`Tutup ${item.title}`}
                        className="touch-target-44 w-7 h-7 rounded-md inline-flex items-center justify-center text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/[0.08] cursor-pointer shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* 7B. Exit speed comparison */}
          <div className="rounded-xl border border-[#E5E7EB] dark:border-white/[0.10] bg-[#F9FAFB] dark:bg-[#181B21] p-4 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-gray-900 dark:text-[#F3F4F6]">
                  Bandingkan Kecepatan Exit
                </span>
                <div className="inline-flex p-0.5 rounded-lg bg-gray-200/70 dark:bg-[#252A34] text-[11px]">
                  <button
                    type="button"
                    onClick={() => setFastExitMode(true)}
                    className={`px-2 py-0.5 rounded-md font-semibold cursor-pointer ${
                      fastExitMode
                        ? 'bg-white dark:bg-[#373E4C] text-[#9D113C] dark:text-[#fbc2d4]'
                        : 'text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    Cepat (120ms)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFastExitMode(false)}
                    className={`px-2 py-0.5 rounded-md font-semibold cursor-pointer ${
                      !fastExitMode
                        ? 'bg-white dark:bg-[#373E4C] text-gray-900 dark:text-white'
                        : 'text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    Lambat (420ms)
                  </button>
                </div>
              </div>
              <p className="text-xs text-[#525866] dark:text-gray-400 leading-[1.5]">
                Saat pengguna menutup overlay, tujuannya adalah menyingkirkan elemen secepat mungkin. Exit 120ms terasa sigap, sedangkan 420ms terasa berat.
              </p>
            </div>

            <div className="min-h-[84px] flex items-center justify-center">
              <AnimatePresence mode="wait">
                {exitBannerOpen ? (
                  <motion.div
                    key="banner-open"
                    initial={osReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.95 }}
                    animate={
                      osReduced
                        ? { opacity: 1, transition: { duration: 0.16 } }
                        : {
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            transition: { type: 'spring', stiffness: 420, damping: 28 },
                          }
                    }
                    exit={
                      osReduced
                        ? { opacity: 0, transition: { duration: 0.1 } }
                        : {
                            opacity: 0,
                            y: -8,
                            scale: 0.95,
                            transition: {
                              duration: fastExitMode ? 0.12 : 0.42,
                              ease: [0.23, 1, 0.32, 1],
                            },
                          }
                    }
                    className="w-full rounded-xl border border-[#D1D5DB] dark:border-white/[0.14] bg-white dark:bg-[#252A34] px-4 py-3 flex items-center justify-between gap-3 shadow-xs"
                  >
                    <div className="text-xs">
                      <div className="font-semibold text-gray-900 dark:text-white">
                        Kartu Pratinjau Exit
                      </div>
                      <div className="text-[#525866] dark:text-gray-400 tabular-nums">
                        Masuk: 240ms · Keluar: {fastExitMode ? '120ms (Disarankan)' : '420ms (Terlalu lambat)'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setExitBannerOpen(false);
                        playUiMotionSound('tick');
                      }}
                      className={ACTION_BTN_SECONDARY}
                    >
                      Tutup
                    </button>
                  </motion.div>
                ) : (
                  <motion.button
                    key="banner-reopen"
                    type="button"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { duration: 0.16 } }}
                    exit={{ opacity: 0, transition: { duration: 0.1 } }}
                    onClick={() => {
                      setExitBannerOpen(true);
                      playUiMotionSound('pop');
                    }}
                    className={ACTION_BTN_SOFT_PRIMARY}
                  >
                    Tampilkan Lagi (Masuk 240ms)
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </UiDocSection>

      {/* 8. REDUCED MOTION (SWAP BIG MOVES FOR FADES) */}
      <UiDocSection
        id="mot-reduced-fade"
        title="8. Reduced Motion — Swap Big Moves for Fades When It's On"
        description="Saat preferensi reduced motion aktif, jangan hilangkan seluruh umpan balik secara kasar — tukar perpindahan spasial besar (slide, scale, roll, zoom) menjadi transisi fade opacity yang tenang (150–160ms)."
        classesHint="useReducedMotion() | @media (prefers-reduced-motion: reduce) → animation: ui-fade 150ms"
        codeSnippet={`const reduced = useReducedMotion();

<motion.div
  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.95 }}
  animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.95 }}
  transition={reduced ? { duration: 0.16 } : { type: 'spring', stiffness: 420, damping: 28 }}
/>`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-0.5 rounded-lg bg-gray-100 dark:bg-[#1E222B] border border-gray-200 dark:border-white/[0.10] text-xs">
              <button
                type="button"
                onClick={() => {
                  setReducedPreview(false);
                  playUiMotionSound('tick');
                }}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
                  !effectiveReduced
                    ? 'bg-white dark:bg-[#2E3440] text-[#9D113C] dark:text-[#fbc2d4] shadow-2xs'
                    : 'text-gray-600 dark:text-gray-400'
                }`}
              >
                Gerak Penuh
              </button>
              <button
                type="button"
                onClick={() => {
                  setReducedPreview(true);
                  playUiMotionSound('tick');
                }}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
                  effectiveReduced
                    ? 'bg-white dark:bg-[#2E3440] text-emerald-700 dark:text-emerald-300 shadow-2xs'
                    : 'text-gray-600 dark:text-gray-400'
                }`}
              >
                Reduced (Fade Only)
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setReducedStageSeq((s) => s + 1);
                setReducedDrawerOpen((v) => !v);
                setReducedMetric((v) => v + 137);
                playUiMotionSound('pop');
              }}
              className={ACTION_BTN_PRIMARY}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Uji Transisi</span>
            </button>
          </div>
        }
      >
        <div className="rounded-xl border border-[#E5E7EB] dark:border-white/[0.10] bg-[#F9FAFB] dark:bg-[#181B21] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#525866] dark:text-gray-400">
            <div className="flex items-center gap-2">
              <Sliders className="w-3.5 h-3.5 text-[#C11448] dark:text-[#f895b5]" />
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                Mode aktif:{' '}
                {effectiveReduced
                  ? 'Reduced Motion — Gerak besar diganti Fade 160ms'
                  : 'Full Motion — Slide, Spring Scale & Digit Roll'}
              </span>
            </div>
            {osReduced && (
              <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                OS prefers-reduced-motion: reduce terdeteksi
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* 8A. Card Entrance Swap */}
            <div className="rounded-lg border border-[#E5E7EB] dark:border-white/[0.10] bg-white dark:bg-[#1E222B] p-4 min-h-[112px] flex flex-col justify-between overflow-hidden">
              <div className="text-[11px] font-medium text-[#525866] dark:text-gray-400">
                Masuk Kartu
              </div>
              <motion.div
                key={`red-card-${reducedStageSeq}-${effectiveReduced}`}
                initial={effectiveReduced ? { opacity: 0 } : { opacity: 0, y: 22, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={
                  effectiveReduced
                    ? { duration: 0.16, ease: [0.23, 1, 0.32, 1] }
                    : { type: 'spring', stiffness: 400, damping: 24 }
                }
                className="rounded-lg bg-[#FEF1F5] dark:bg-[#ee2e65]/15 border border-[#FBC2D4]/70 dark:border-[#ee2e65]/30 px-3 py-2 text-xs font-semibold text-[#9D113C] dark:text-[#fbc2d4]"
              >
                {effectiveReduced ? 'Fade tenang (opacity 0 → 1)' : 'Slide + Spring (y: 22 → 0)'}
              </motion.div>
            </div>

            {/* 8B. Rolling Number Swap */}
            <div className="rounded-lg border border-[#E5E7EB] dark:border-white/[0.10] bg-white dark:bg-[#1E222B] p-4 min-h-[112px] flex flex-col justify-between">
              <div className="text-[11px] font-medium text-[#525866] dark:text-gray-400">
                Angka Dinamis
              </div>
              <RollingNumber
                value={reducedMetric}
                forceReducedMotion={effectiveReduced}
                className="text-2xl text-gray-900 dark:text-[#F3F4F6]"
              />
              <div className="text-[11px] text-[#525866] dark:text-gray-400">
                {effectiveReduced ? 'Crossfade tanpa gulir vertikal' : 'Digit bergulir vertikal'}
              </div>
            </div>

            {/* 8C. Drawer / Overlay Swap */}
            <div className="relative rounded-lg border border-[#E5E7EB] dark:border-white/[0.10] bg-white dark:bg-[#1E222B] p-4 min-h-[112px] overflow-hidden flex flex-col justify-between">
              <div className="text-[11px] font-medium text-[#525866] dark:text-gray-400">
                Panel Overlay
              </div>
              <AnimatePresence mode="wait">
                {reducedDrawerOpen ? (
                  <motion.div
                    key="drawer-on"
                    initial={effectiveReduced ? { opacity: 0 } : { opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      effectiveReduced
                        ? { opacity: 0, transition: { duration: 0.11 } }
                        : { opacity: 0, y: 20, transition: { duration: 0.12 } }
                    }
                    transition={
                      effectiveReduced
                        ? { duration: 0.16 }
                        : { type: 'spring', stiffness: 420, damping: 28 }
                    }
                    className="rounded-lg bg-gray-900 dark:bg-[#252A34] text-white px-3 py-2 text-xs font-medium"
                  >
                    {effectiveReduced ? 'Panel muncul dengan fade' : 'Panel naik dari bawah'}
                  </motion.div>
                ) : (
                  <motion.div
                    key="drawer-off"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { duration: 0.14 } }}
                    exit={{ opacity: 0, transition: { duration: 0.1 } }}
                    className="text-xs text-[#525866] dark:text-gray-400"
                  >
                    Panel tertutup — klik Uji Transisi lagi
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </UiDocSection>
    </div>
  );
};
