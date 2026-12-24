/**
 * Motion & 19 Expensive UI Animation Rules Engine
 *
 * Sources:
 * - Doherty Threshold (< 400ms): IBM Research (1982)
 * - UI Timing Window (100–500ms): Nielsen Norman Group
 * - High-Frequency Rule (100x/day = don't animate): Emil Kowalski
 * - 9 Classical Motion Principles for UI: Disney's The Illusion of Life (1981)
 * - Capped Stagger (40ms step, 300ms cap, simultaneous exit)
 */

export const DOHERTY_THRESHOLD_MS = 400;

export const MOTION_TIMING = {
  /** High-frequency actions (100x/day): search typing, command filter, instant toggle */
  instant: 0,
  /** Micro feedback: press squash, hover tint, badge pop */
  micro: 140,
  /** Exits & dismissals: always faster than entrance */
  exit: 130,
  /** Standard entrances: popovers, menus, inline cards */
  standard: 220,
  /** Heavy surfaces: dialogs, modals, drawers */
  modal: 280,
  /** Full-height sheets & large layout transitions (stays under Doherty 400ms) */
  sheet: 340,
  /** Upper bound for interactive UI responses to preserve flow */
  maxBudget: DOHERTY_THRESHOLD_MS,
} as const;

export const MOTION_EASE = {
  out: [0.23, 1, 0.32, 1] as const,
  inOut: [0.65, 0, 0.35, 1] as const,
  anticipation: [0.36, 0, 0.66, -0.56] as const,
  overshoot: [0.34, 1.56, 0.64, 1] as const,
  linear: [0, 0, 1, 1] as const,
};

/**
 * Emil Kowalski Frequency Rule:
 * If a user performs an interaction ~100+ times per day (typing search,
 * cycling tabs rapidly, keyboard command jumps), skip entrance animation (0ms).
 */
export function shouldAnimateForFrequency(estimatedUsesPerDay: number): boolean {
  return estimatedUsesPerDay < 100;
}

/**
 * Capped Stagger Utility (40ms step, hard 300ms total cap, simultaneous exit).
 */
export function getCappedStaggerStepMs(
  totalCount: number,
  preferredStepMs = 40,
  maxTotalMs = 300
): number {
  if (totalCount <= 1) return 0;
  return Math.min(preferredStepMs, maxTotalMs / (totalCount - 1));
}

export function getCappedStaggerDelaySec(
  index: number,
  totalCount: number,
  preferredStepMs = 40,
  maxTotalMs = 300
): number {
  if (index <= 0 || totalCount <= 1) return 0;
  const stepMs = getCappedStaggerStepMs(totalCount, preferredStepMs, maxTotalMs);
  return Math.min(maxTotalMs, index * stepMs) / 1000;
}

export const UNIFIED_LIST_EXIT = {
  opacity: 0,
  y: -6,
  transition: {
    duration: MOTION_TIMING.exit / 1000,
    delay: 0,
    ease: MOTION_EASE.out,
  },
};

export type AnimationRuleCategory = 'hci' | 'disney' | 'craft';

export interface UiAnimationRuleSpec {
  id: number;
  slug: string;
  title: string;
  category: AnimationRuleCategory;
  categoryLabel: string;
  timing: string;
  easing: string;
  source: string;
  summary: string;
  withoutLabel: string;
  withLabel: string;
}

export const NINETEEN_ANIMATION_RULES: UiAnimationRuleSpec[] = [
  // HCI & Timing Foundations (3)
  {
    id: 1,
    slug: 'doherty-threshold',
    title: 'Doherty Threshold (< 400ms)',
    category: 'hci',
    categoryLabel: 'HCI & Timing',
    timing: '< 400ms (ideal 120–240ms)',
    easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    source: 'IBM Research, 1982',
    summary: 'Balas interaksi di bawah 400ms (atau tampilkan feedback optimis langsung) agar pengguna tetap dalam kondisi flow.',
    withoutLabel: 'Respon lambat 950ms (flow terputus)',
    withLabel: 'Respon optimis 180ms (< 400ms)',
  },
  {
    id: 2,
    slug: 'timing-window',
    title: 'Timing Window (100–500ms)',
    category: 'hci',
    categoryLabel: 'HCI & Timing',
    timing: '100–500ms (sweet spot 180–300ms)',
    easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    source: 'Nielsen Norman Group',
    summary: 'Hampir semua gerak UI hidup di rentang 100–500ms: di bawah 100ms terasa patah, di atas 500ms terasa lamban.',
    withoutLabel: 'Durasi 1050ms (lamban & mengganggu)',
    withLabel: 'Durasi 240ms (tajam & mantap)',
  },
  {
    id: 3,
    slug: 'frequency-rule',
    title: 'Frequency Rule (100×/Hari = 0ms)',
    category: 'hci',
    categoryLabel: 'HCI & Timing',
    timing: '0ms (instant)',
    easing: 'none (instant state swap)',
    source: 'Emil Kowalski',
    summary: 'Jika aksi dipakai 100 kali sehari (ketik filter, lompat shortcut, command palette), jangan dianimasikan—langsung muncul.',
    withoutLabel: 'Animasi 320ms setiap ketik/klik',
    withLabel: 'Instan 0ms tanpa hambatan',
  },

  // 9 Disney Principles Adapted for UI (9)
  {
    id: 4,
    slug: 'squash-stretch',
    title: 'Squash & Stretch (Tekanan Taktil)',
    category: 'disney',
    categoryLabel: 'Disney (1/9)',
    timing: '140ms press · spring release',
    easing: 'spring(520, 28)',
    source: 'Disney · Illusion of Life, 1981',
    summary: 'Kompresi halus scale(0.96) saat ditekan memberi bobot fisik pada tombol tanpa terasa lembek.',
    withoutLabel: 'Tombol kaku tanpa respons tekan',
    withLabel: 'Squash halus scale(0.96) + spring balik',
  },
  {
    id: 5,
    slug: 'anticipation',
    title: 'Anticipation (Ancang-Ancang Halus)',
    category: 'disney',
    categoryLabel: 'Disney (2/9)',
    timing: '180ms pullback · 240ms launch',
    easing: 'cubic-bezier(0.36, 0, 0.66, -0.56)',
    source: 'Disney · Illusion of Life, 1981',
    summary: 'Gerakan kecil berlawanan arah sesaat sebelum meluncur memberi isyarat arah aksi berikutnya.',
    withoutLabel: 'Melompat langsung tanpa isyarat',
    withLabel: 'Tarik sedikit (-4px) lalu meluncur',
  },
  {
    id: 6,
    slug: 'staging',
    title: 'Staging (Fokus Panggung Utama)',
    category: 'disney',
    categoryLabel: 'Disney (3/9)',
    timing: '220ms backdrop + scale 0.96→1',
    easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    source: 'Disney · Illusion of Life, 1981',
    summary: 'Redupkan latar belakang saat dialog aktif agar mata langsung tertuju pada satu titik keputusan.',
    withoutLabel: 'Dialog muncul tanpa pemisah latar',
    withLabel: 'Scrim halus + fokus tajam ke dialog',
  },
  {
    id: 7,
    slug: 'follow-through',
    title: 'Follow Through & Overlap',
    category: 'disney',
    categoryLabel: 'Disney (4/9)',
    timing: '220ms card · +45ms inner items',
    easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    source: 'Disney · Illusion of Life, 1981',
    summary: 'Elemen di dalam kartu (judul, angka, tombol) mendarat selisih 40–50ms setelah wadahnya berhenti.',
    withoutLabel: 'Semua membeku serentak seperti papan',
    withLabel: 'Wadah mendarat, isi menyusul mulus',
  },
  {
    id: 8,
    slug: 'slow-in-slow-out',
    title: 'Slow In & Slow Out (Non-Linear)',
    category: 'disney',
    categoryLabel: 'Disney (5/9)',
    timing: '260ms',
    easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    source: 'Disney · Illusion of Life, 1981',
    summary: 'Benda nyata tidak pernah bergerak dengan kecepatan konstan (linear); gunakan perlambatan alami di akhir.',
    withoutLabel: 'Linear (robotik & berhenti mendadak)',
    withLabel: 'Ease-out (cepat mulai, mendarat lembut)',
  },
  {
    id: 9,
    slug: 'arcs',
    title: 'Arcs (Lintasan Melengkung)',
    category: 'disney',
    categoryLabel: 'Disney (6/9)',
    timing: '340ms',
    easing: 'X linear · Y ease-out curve',
    source: 'Disney · Illusion of Life, 1981',
    summary: 'Elemen yang berpindah lintas sumbu X & Y (mis. item masuk keranjang/arsip) terasa organik bila melengkung.',
    withoutLabel: 'Garis diagonal lurus kaku',
    withLabel: 'Lintasan parabola melengkung alami',
  },
  {
    id: 10,
    slug: 'secondary-action',
    title: 'Secondary Action (Aksi Pendukung)',
    category: 'disney',
    categoryLabel: 'Disney (7/9)',
    timing: '240ms primary · 180ms accent',
    easing: 'spring(420, 22)',
    source: 'Disney · Illusion of Life, 1981',
    summary: 'Aksi mikro pendukung (ikon lonceng bergoyang atau cincin sukses) memperkuat status utama tanpa merebut fokus.',
    withoutLabel: 'Hanya ganti teks status secara datar',
    withLabel: 'Status berubah + ikon centang/cincin hidup',
  },
  {
    id: 11,
    slug: 'timing-weight',
    title: 'Timing & Weight (Bobot Elemen)',
    category: 'disney',
    categoryLabel: 'Disney (8/9)',
    timing: 'Tooltip 130ms · Drawer 300ms',
    easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    source: 'Disney · Illusion of Life, 1981',
    summary: 'Elemen ringan (tooltip/chip) bergerak singkat, sedangkan permukaan besar (drawer/modal) membawa bobot lebih dalam.',
    withoutLabel: 'Tooltip & modal pakai durasi sama (320ms)',
    withLabel: 'Tooltip 130ms sigap · Drawer 300ms berbobot',
  },
  {
    id: 12,
    slug: 'exaggeration',
    title: 'Subtle Exaggeration (Micro Overshoot)',
    category: 'disney',
    categoryLabel: 'Disney (9/9)',
    timing: '260ms',
    easing: 'spring(420, 20)',
    source: 'Disney · Illusion of Life, 1981',
    summary: 'Overshoot tipis 2–4% pada switch atau lencana sukses memberi rasa hidup yang mahal tanpa terlihat kartun.',
    withoutLabel: 'Berhenti datar tanpa elastisitas',
    withLabel: 'Spring micro-overshoot 3% yang renyah',
  },

  // Modern Product UI Motion Craft (7)
  {
    id: 13,
    slug: 'interruptible',
    title: 'Interruptible Motion (Bisa Dibatalkan)',
    category: 'craft',
    categoryLabel: 'Modern Craft',
    timing: 'Spring physics (velocity-preserving)',
    easing: 'spring(380, 30)',
    source: 'Apple HIG / Motion Physics',
    summary: 'Klik berulang di tengah animasi harus langsung berbalik arah mulus mengikuti kecepatan terakhir, tidak patah.',
    withoutLabel: 'Reset kaku saat diklik di tengah jalan',
    withLabel: 'Spring berbalik arah tanpa jeda patah',
  },
  {
    id: 14,
    slug: 'origin-aware',
    title: 'Origin-Aware Continuity',
    category: 'craft',
    categoryLabel: 'Modern Craft',
    timing: '200ms · origin-top-right',
    easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    source: 'Spatial UI Design',
    summary: 'Menu dan popover harus tumbuh keluar dari titik tombol pemicunya, bukan muncul dari tengah ruang kosong.',
    withoutLabel: 'Muncul dari tengah (origin-center)',
    withLabel: 'Tumbuh langsung dari tombol pemicu',
  },
  {
    id: 15,
    slug: 'faster-exit',
    title: 'Exit Faster Than Enter',
    category: 'craft',
    categoryLabel: 'Modern Craft',
    timing: 'Enter 240ms · Exit 120ms',
    easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    source: 'Material 3 / Emil Kowalski',
    summary: 'Pengguna sudah selesai saat menutup elemen—buat animasi keluar 2× lebih cepat daripada animasi masuk.',
    withoutLabel: 'Keluar sama lambatnya dengan masuk (280ms)',
    withLabel: 'Masuk 240ms lembut · Keluar 120ms sigap',
  },
  {
    id: 16,
    slug: 'capped-stagger',
    title: 'Capped Stagger (40ms / 300ms Cap)',
    category: 'craft',
    categoryLabel: 'Modern Craft',
    timing: '40ms/baris · cap 300ms · exit 0ms',
    easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
    source: 'Cielo Web Design',
    summary: 'Jeda 40ms per baris dengan batas total 300ms seberapa panjang daftarnya, dan tutup semua baris serempak.',
    withoutLabel: 'Muncul sekaligus / keluar satu per satu',
    withLabel: 'Cascade 40ms (cap 300ms) + keluar serempak',
  },
  {
    id: 17,
    slug: 'directional-nav',
    title: 'Purposeful Directionality',
    category: 'craft',
    categoryLabel: 'Modern Craft',
    timing: '220ms',
    easing: 'spring(420, 30)',
    source: 'Spatial Navigation',
    summary: 'Navigasi maju menggeser konten sesuai arah langkah (kanan→kiri), sedangkan mundur membalik arahnya secara konsisten.',
    withoutLabel: 'Semua tab meluncur dari arah yang sama',
    withLabel: 'Arah geser mengikuti urutan indeks tab',
  },
  {
    id: 18,
    slug: 'compositor-only',
    title: 'Compositor-Only 60fps GPU',
    category: 'craft',
    categoryLabel: 'Modern Craft',
    timing: '200ms',
    easing: 'transform & opacity only',
    source: 'Web Performance / Chrome DevRel',
    summary: 'Hanya animasikan transform, opacity, dan filter agar berjalan di GPU tanpa memicu reflow layout.',
    withoutLabel: 'Animasi margin-left (memicu reflow)',
    withLabel: 'Animasi translate3d (murni GPU 60fps)',
  },
  {
    id: 19,
    slug: 'reduced-motion',
    title: 'Reduced Motion Respect',
    category: 'craft',
    categoryLabel: 'Modern Craft',
    timing: '140ms opacity cross-fade',
    easing: 'ease-out',
    source: 'WCAG 2.1 / prefers-reduced-motion',
    summary: 'Saat pengguna mengaktifkan Reduce Motion, ganti seluruh pergeseran & zoom besar menjadi fade opacity halus.',
    withoutLabel: 'Tetap menggeser & memantul penuh',
    withLabel: 'Otomatis beralih ke cross-fade 140ms',
  },
];
