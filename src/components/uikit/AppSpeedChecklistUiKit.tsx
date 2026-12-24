import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Gauge,
  RotateCcw,
  Smartphone,
} from 'lucide-react';
import { UiDocSection } from './UiDocBlock';
import { useApp } from '../../context/AppContext';
import { playUiMotionSound } from '../../utils/uiMotionSound';
import { ACTION_BTN_PRIMARY, ACTION_BTN_SECONDARY } from '../../constants/buttonStyles';

type SpeedPhase = 'all' | 'measure' | 'bundle' | 'network' | 'device';

interface SpeedChecklistItem {
  id: string;
  step: string;
  phase: Exclude<SpeedPhase, 'all'>;
  phaseLabel: string;
  title: string;
  target: string;
  whySlow: string;
  implementedInThisApp: boolean;
  appNote: string;
  fixPrompt: string;
}

const STORAGE_KEY = 'uikit_speed_checklist_v1';

const SPEED_PHASES: { id: SpeedPhase; label: string }[] = [
  { id: 'all', label: 'Semua (10)' },
  { id: 'measure', label: '1. Ukur' },
  { id: 'bundle', label: '2. Bundle & Aset' },
  { id: 'network', label: '3. Jaringan & Render' },
  { id: 'device', label: '4. Uji HP & 4G' },
];

export const APP_SPEED_CHECKLIST_ITEMS: SpeedChecklistItem[] = [
  {
    id: 'fast-01-vitals',
    step: '01',
    phase: 'measure',
    phaseLabel: 'Ukur Baseline',
    title: 'Ukur Core Web Vitals & Temukan Bottleneck Sebelum Mengubah Kode',
    target: 'LCP < 2.5s · INP < 200ms · CLS < 0.1',
    whySlow:
      'Aplikasi vibe-coded sering dikirim tanpa pernah dicek waktu muatnya. Tanpa baseline Lighthouse Mobile & waterfall Network, optimasi hanya menebak-nebak.',
    implementedInThisApp: true,
    appNote: 'Terpasang di APP_SPEED_RULES.md + reportCompressedSize di Vite build',
    fixPrompt:
      'Audit performa aplikasi ini dari kode build dan entry point: identifikasi 5 penyebab terbesar yang memperlambat LCP (>2.5s), INP (>200ms), dan CLS (>0.1) pada perangkat mobile. Urutkan dari dampak terbesar ke terkecil, lalu perbaiki satu per satu secara terukur.',
  },
  {
    id: 'fast-02-splitting',
    step: '02',
    phase: 'bundle',
    phaseLabel: 'Bundle & Aset',
    title: 'Code Splitting per Halaman & Vendor Chunking Terpisah',
    target: 'Initial JS < 200KB gzip',
    whySlow:
      'Semua halaman, modal berat, dan library disatukan dalam satu bundle raksasa sehingga layar awal membeku saat pertama kali dibuka di jaringan seluler.',
    implementedInThisApp: true,
    appNote: 'Aktif: React.lazy + lazyWithRetry & Vite manualChunks (react, motion, icons)',
    fixPrompt:
      'Pisahkan halaman dan panel berat menggunakan React.lazy() + Suspense dengan fallback skeleton, dan konfigurasi bundler (Vite manualChunks / Next.js dynamic import) untuk memisahkan vendor stabil (react, animation, icons) agar ukuran initial JS di bawah 200KB gzip dan cache browser tahan lama.',
  },
  {
    id: 'fast-03-images',
    step: '03',
    phase: 'bundle',
    phaseLabel: 'Bundle & Aset',
    title: 'Optimasi Gambar, Lazy-Load & Dimensi Eksplisit (Anti-CLS)',
    target: 'WebP/AVIF · 0 layout shift',
    whySlow:
      'Gambar PNG/JPG mentah berukuran megabyte tanpa width/height menyebabkan LCP lambat dan konten melompat-lompat (CLS) saat gambar selesai diunduh.',
    implementedInThisApp: false,
    appNote: 'Checklist wajib saat menambah gambar/banner di project target',
    fixPrompt:
      'Audit semua tag <img> dan media: pastikan setiap gambar memiliki width/height atau aspect-ratio eksplisit (CLS = 0), gunakan loading="lazy" dan decoding="async" untuk gambar di bawah fold, set fetchpriority="high" hanya pada gambar hero LCP, serta rekomendasikan format WebP/AVIF sesuai ukuran tampilan.',
  },
  {
    id: 'fast-04-fonts',
    step: '04',
    phase: 'bundle',
    phaseLabel: 'Bundle & Aset',
    title: 'Font Loading Cepat (Preconnect, Swap & Pangkas Bobot)',
    target: '≤ 2 font family · display=swap',
    whySlow:
      'Memuat terlalu banyak keluarga font atau bobot yang tidak dipakai menahan render teks (FOIT) selama 1–3 detik pada koneksi 4G lambat.',
    implementedInThisApp: true,
    appNote: 'Aktif di index.html: preconnect fonts.gstatic.com + display=swap',
    fixPrompt:
      'Optimalkan pemuatan font di HTML/CSS: tambahkan rel="preconnect" ke host font, pastikan font-display: swap aktif agar teks langsung terbaca, pangkas bobot font yang tidak digunakan (maksimal 2 font family), dan gunakan font-variant-numeric: tabular-nums pada angka metrik.',
  },
  {
    id: 'fast-05-trim-deps',
    step: '05',
    phase: 'bundle',
    phaseLabel: 'Bundle & Aset',
    title: 'Pangkas Package Berat & Kunci Animasi ke GPU Compositor',
    target: '0 layout-thrashing · tree-shakeable',
    whySlow:
      'Mengimpor library utilitas penuh tanpa tree-shaking dan menganimasikan width/height/top/left memicu layout recalculation berat di CPU ponsel kelas menengah.',
    implementedInThisApp: true,
    appNote: 'Aktif: compositor-only transform/opacity & 100×/hari = 0ms instant',
    fixPrompt:
      'Periksa package.json dan seluruh import: hapus dependency tidak terpakai, ganti import penuh menjadi import modular yang tree-shakeable, dan audit semua animasi CSS/JS agar hanya menganimasikan transform dan opacity (hindari top/left/width/height/margin).',
  },
  {
    id: 'fast-06-waterfalls',
    step: '06',
    phase: 'network',
    phaseLabel: 'Jaringan & Render',
    title: 'Hilangkan Request Waterfall & Terapkan Cache-First SWR',
    target: '0 serial fetch · 0ms repeat open',
    whySlow:
      'Fetch berantai (tunggu API A selesai baru panggil API B) dan halaman yang selalu kosong setiap kali dibuka membuat pengguna menatap layar loading berulang kali.',
    implementedInThisApp: true,
    appNote: 'Aktif: parallel fetch + pola Cache-First SWR di UI Kit',
    fixPrompt:
      'Cari semua request API berurutan (waterfall) di komponen dan halaman: gabungkan fetch independen menggunakan Promise.all(), terapkan strategi Cache-First / Stale-While-Revalidate (tampilkan data terakhir dari cache seketika, lalu refresh diam-diam di latar), dan preload data halaman saat hover/focus.',
  },
  {
    id: 'fast-07-compression',
    step: '07',
    phase: 'network',
    phaseLabel: 'Jaringan & Render',
    title: 'Kompresi Server (Gzip/Brotli) & Cache Header Produksi',
    target: 'gzip/br · assets 1y immutable · HTML no-store',
    whySlow:
      'Mengirim JSON dan aset statis tanpa kompresi menggandakan payload hingga 3–5× lipat; cache header salah menyebabkan browser mengunduh ulang aset atau memuat chunk usang.',
    implementedInThisApp: true,
    appNote: 'Aktif di server.ts: native gzip API ≥1KB, assets 1y immutable, HTML no-store',
    fixPrompt:
      'Tambahkan kompresi gzip/brotli pada server API & aset teks (untuk payload ≥ 1KB) beserta header Vary: Accept-Encoding. Pastikan aset ber-hash di /assets memakai Cache-Control: public, max-age=31536000, immutable, dan index.html memakai Cache-Control: no-store agar pengguna tidak pernah terkena error stale chunk.',
  },
  {
    id: 'fast-08-rerenders',
    step: '08',
    phase: 'network',
    phaseLabel: 'Jaringan & Render',
    title: 'Cegah Re-Render Berlebih & Virtualisasi Daftar Panjang',
    target: 'INP < 200ms · ≤ 100 DOM rows aktif',
    whySlow:
      'Filter/sort berat yang berjalan di setiap ketikan atau merender ribuan baris tabel ke DOM sekaligus membuat input terasa lag saat diketik di HP.',
    implementedInThisApp: true,
    appNote: 'Aktif: useMemo catalog search, 0ms quick filter, paginated tables',
    fixPrompt:
      'Audit komponen dengan daftar besar, tabel, atau filter live: bungkus komputasi berat dengan useMemo, stabilkan callback dengan useCallback bila perlu, pisahkan state yang sering berubah agar tidak me-render ulang seluruh halaman, dan terapkan paginasi atau virtualisasi untuk daftar > 100 baris.',
  },
  {
    id: 'fast-09-optimistic',
    step: '09',
    phase: 'network',
    phaseLabel: 'Jaringan & Render',
    title: 'Optimistic UI & Shimmer Skeleton (Zero Blocking Spinner)',
    target: '< 100ms visual feedback',
    whySlow:
      'Tombol yang berubah menjadi spinner dan memblokir pengguna selama 800ms untuk aksi sederhana (like, toggle, simpan) membuat aplikasi terasa lambat meski server normal.',
    implementedInThisApp: true,
    appNote: 'Aktif: Optimistic UI + rollback, UiSkeleton, Offline Mutation Queue',
    fixPrompt:
      'Ubah aksi pengguna berfrekuensi tinggi (toggle, simpan, tandai selesai, bookmark) menjadi Optimistic UI: perbarui tampilan seketika (0ms), sinkronkan ke server di latar, dan lakukan rollback + toast error hanya jika gagal. Ganti spinner layar penuh dengan shimmer skeleton berbentuk konten asli.',
  },
  {
    id: 'fast-10-real-device',
    step: '10',
    phase: 'device',
    phaseLabel: 'Uji HP & 4G',
    title: 'Uji di HP Nyata & Jaringan Slow 4G + 4× CPU Throttling',
    target: 'Lancar di 375px · Slow 4G · Cold Cache',
    whySlow:
      'Menguji hanya di laptop kencang dan Wi-Fi kantor menyembunyikan lag sentuhan, layout 375px yang pecah, dan waktu buka awal 8 detik yang dialami pengguna sungguhan.',
    implementedInThisApp: false,
    appNote: 'Verifikasi manual wajib sebelum rilis ke pengguna',
    fixPrompt:
      'Susun checklist verifikasi pra-rilis khusus perangkat mobile nyata (375px) dengan Chrome DevTools Network = Slow 4G, CPU = 4× slowdown, dan Disable Cache: periksa waktu first paint, respons sentuhan tombol (≥ 44px), tidak ada horizontal overflow, dan setiap error jaringan tetap menampilkan fallback yang ramah.',
  },
];

export const MASTER_SPEED_PROMPT = `Baca file APP_SPEED_RULES.md (atau .agent/rules/app-speed-rules.md) dan jalankan audit App Speed Checklist (FAST) secara bertahap pada aplikasi ini:
1. Ukur bottleneck LCP (<2.5s), INP (<200ms), CLS (<0.1), dan ukuran bundle awal.
2. Terapkan code splitting (React.lazy / dynamic import) dan vendor chunking (initial JS < 200KB gzip).
3. Pastikan semua gambar memiliki dimensi eksplisit, loading="lazy", decoding="async", dan format ringan.
4. Optimalkan font (preconnect, font-display: swap, maksimal 2 font family).
5. Hapus dependency berat yang tidak terpakai dan pastikan animasi hanya memakai transform/opacity.
6. Hilangkan request waterfall dengan Promise.all() dan terapkan Cache-First / SWR.
7. Aktifkan kompresi gzip/brotli, Cache-Control immutable untuk aset ber-hash, dan no-store untuk HTML.
8. Cegah re-render berlebih (useMemo, isolasi state, paginasi/virtualisasi untuk daftar > 100 baris).
9. Terapkan Optimistic UI (0ms feedback + rollback) dan shimmer skeleton tanpa blocking spinner.
10. Laporkan hasil sebelum vs sesudah tiap langkah dan verifikasi kesiapan uji di HP nyata (375px) pada jaringan Slow 4G + 4× CPU slowdown.`;

function loadCheckedIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return APP_SPEED_CHECKLIST_ITEMS.filter((item) => item.implementedInThisApp).map((i) => i.id);
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === 'string');
  } catch {
    return [];
  }
}

export const AppSpeedChecklistSection: React.FC = () => {
  const { triggerToast } = useApp();
  const [phase, setPhase] = useState<SpeedPhase>('all');
  const [checkedIds, setCheckedIds] = useState<string[]>(() => loadCheckedIds());
  const [expandedId, setExpandedId] = useState<string | null>('fast-01-vitals');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedIds]);

  const visibleItems = useMemo(
    () =>
      phase === 'all'
        ? APP_SPEED_CHECKLIST_ITEMS
        : APP_SPEED_CHECKLIST_ITEMS.filter((item) => item.phase === phase),
    [phase]
  );

  const completedCount = checkedIds.length;
  const totalCount = APP_SPEED_CHECKLIST_ITEMS.length;
  const progressPct = Math.round((completedCount / totalCount) * 100);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      playUiMotionSound(exists ? 'tick' : 'success');
      return next;
    });
  };

  const handleCopyPrompt = async (key: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      playUiMotionSound('pop');
      triggerToast('Prompt Tersalin', `Prompt "${label}" siap ditempel ke Antigravity.`, 'success');
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1800);
    } catch {
      triggerToast('Salin Manual', 'Gagal menyalin otomatis — pilih teks prompt secara manual.', 'warning');
    }
  };

  const handleResetChecklist = () => {
    setCheckedIds([]);
    playUiMotionSound('tick');
    triggerToast('Checklist Direset', 'Progress direset ke 0/10 untuk audit project baru.', 'info');
  };

  return (
    <UiDocSection
      id="opt-speed-checklist"
      title="Opt 0 · App Speed Checklist (FAST) + Copy-Paste Fix Prompts"
      description="Aplikasi lambat diam-diam kehilangan pengguna. Gunakan 10 langkah audit kecepatan ini satu per satu — setiap langkah dilengkapi target metrik konkret, status penerapan di app ini, dan tombol salin prompt fix untuk Antigravity Windows (juga tersedia di file portabel APP_SPEED_RULES.md)."
      classesHint="APP_SPEED_RULES.md · Vite manualChunks · server.ts gzip · Core Web Vitals · Slow 4G"
      codeSnippet={`// 1. Pasang di Antigravity Windows (berdampingan dengan design-system.md):
//    .agent/rules/design-system.md   <-- salinan DESIGN_SYSTEM.md
//    .agent/rules/app-speed-rules.md <-- salinan APP_SPEED_RULES.md

// 2. Vite Vendor Chunking (vite.config.ts)
build: {
  reportCompressedSize: true,
  rollupOptions: {
    output: {
      manualChunks(id) {
        if (!id.includes('node_modules')) return undefined;
        if (id.includes('react-dom') || id.includes('/react/')) return 'vendor-react';
        if (id.includes('motion')) return 'vendor-motion';
        if (id.includes('lucide-react')) return 'vendor-icons';
      },
    },
  },
}`}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleCopyPrompt('master', MASTER_SPEED_PROMPT, 'Master Prompt FAST')}
            className={`${ACTION_BTN_PRIMARY} inline-flex items-center gap-2 text-xs`}
          >
            {copiedKey === 'master' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedKey === 'master' ? 'Master Prompt Tersalin' : 'Salin Master Prompt (FAST)'}</span>
          </button>
          <button
            type="button"
            onClick={handleResetChecklist}
            className={`${ACTION_BTN_SECONDARY} inline-flex items-center gap-1.5 text-xs`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset 0/10</span>
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Progress & Portable Rule Banner */}
        <div className="rounded-2xl border border-gray-200 dark:border-zinc-800 bg-gray-50/80 dark:bg-zinc-900/70 p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-500/10 dark:bg-primary-500/20 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0">
                <Gauge className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-gray-900 dark:text-zinc-100">
                  Progress Audit Kecepatan Aplikasi
                </div>
                <p className="text-xs text-gray-600 dark:text-zinc-400 mt-0.5 leading-relaxed">
                  Aktif di app ini: Vite vendor chunking · Server gzip API ≥ 1KB · React.lazy + retry · Cache-First SWR · Instant 0ms search. File portabel: <span className="font-mono font-medium text-gray-800 dark:text-zinc-200">APP_SPEED_RULES.md</span>
                </p>
              </div>
            </div>
            <div className="text-left sm:text-right shrink-0">
              <div className="text-lg font-bold text-gray-900 dark:text-zinc-100 tabular-nums">
                {completedCount} / {totalCount} <span className="text-xs font-medium text-gray-500 dark:text-zinc-400">({progressPct}%)</span>
              </div>
              <div className="text-[11px] text-gray-500 dark:text-zinc-400">
                Tersimpan otomatis di browser
              </div>
            </div>
          </div>

          <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-primary-500 transition-[width] duration-300 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Phase Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {SPEED_PHASES.map((tab) => {
              const active = phase === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setPhase(tab.id);
                    playUiMotionSound('tick');
                  }}
                  className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-gray-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                      : 'bg-white dark:bg-zinc-950 text-gray-600 dark:text-zinc-400 border border-gray-200 dark:border-zinc-800 hover:text-gray-900 dark:hover:text-zinc-100'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 10 Speed Checklist Rows */}
        <div className="space-y-3">
          {visibleItems.map((item) => {
            const isChecked = checkedIds.includes(item.id);
            const isExpanded = expandedId === item.id;
            const isCopied = copiedKey === item.id;

            return (
              <div
                key={item.id}
                className={`rounded-2xl border transition-colors p-4 sm:p-5 ${
                  isChecked
                    ? 'border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/30 dark:bg-emerald-950/15'
                    : 'border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-950'
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Accessible Check Button */}
                  <button
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-label={`Tandai langkah ${item.step} ${item.title}`}
                    aria-pressed={isChecked}
                    className="w-10 h-10 -ml-2 -mt-1.5 flex items-center justify-center rounded-xl shrink-0 cursor-pointer hover:bg-gray-100 dark:hover:bg-zinc-800/80 transition-colors"
                  >
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                        isChecked
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    </span>
                  </button>

                  {/* Content Column */}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[11px] font-medium text-gray-500 dark:text-zinc-400 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
                          <span className="font-semibold text-gray-800 dark:text-zinc-200">
                            Step {item.step}
                          </span>
                          <span>·</span>
                          <span>{item.phaseLabel}</span>
                          <span>·</span>
                          <span className="font-mono text-primary-600 dark:text-primary-400">
                            {item.target}
                          </span>
                        </div>
                        <h4
                          className={`text-sm font-semibold mt-1 ${
                            isChecked
                              ? 'text-gray-700 dark:text-zinc-300 line-through decoration-emerald-500/60'
                              : 'text-gray-900 dark:text-zinc-100'
                          }`}
                        >
                          {item.title}
                        </h4>
                      </div>

                      {/* Row Actions */}
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopyPrompt(item.id, item.fixPrompt, `Step ${item.step}`)}
                          className="min-h-[36px] px-3 py-1.5 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium text-gray-800 dark:text-zinc-200 hover:bg-gray-50 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                        >
                          {isCopied ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-gray-500 dark:text-zinc-400" />
                          )}
                          <span>{isCopied ? 'Tersalin' : 'Salin Prompt'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? null : item.id)}
                          className="min-h-[36px] px-2.5 py-1.5 rounded-xl text-xs font-medium text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
                          aria-expanded={isExpanded}
                        >
                          <span>{isExpanded ? 'Tutup' : 'Prompt'}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-gray-600 dark:text-zinc-400 leading-relaxed">
                      {item.whySlow}
                    </p>

                    <div className="text-[11px] text-gray-500 dark:text-zinc-400">
                      <span
                        className={`font-semibold ${
                          item.implementedInThisApp
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {item.implementedInThisApp ? 'Aktif di app ini' : 'Audit manual'}
                      </span>
                      {' · '}
                      <span>{item.appNote}</span>
                    </div>

                    {/* Expandable Copy-Paste Fix Prompt */}
                    {isExpanded && (
                      <div className="mt-3 rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-900/90 p-3.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                            Fix prompt · Siap tempel ke Antigravity
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyPrompt(item.id, item.fixPrompt, `Step ${item.step}`)}
                            className="text-[11px] font-semibold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
                          >
                            {isCopied ? 'Sudah disalin' : 'Salin teks ini'}
                          </button>
                        </div>
                        <p className="text-xs font-mono text-gray-800 dark:text-zinc-200 leading-relaxed select-all">
                          {item.fixPrompt}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Real-Phone & Slow-4G Verification Protocol Footer */}
        <div className="rounded-2xl border border-gray-200 dark:border-zinc-800 bg-gray-50/70 dark:bg-zinc-900/50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-gray-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0 space-y-1">
            <div className="text-sm font-semibold text-gray-900 dark:text-zinc-100">
              Pasang di Antigravity Windows (Bersama DESIGN_SYSTEM.md)
            </div>
            <p className="text-xs text-gray-600 dark:text-zinc-400 leading-relaxed">
              Karena aturan kecepatan bukan bagian dari komponen visual UI Kit, simpan file <span className="font-mono font-medium text-gray-800 dark:text-zinc-200">APP_SPEED_RULES.md</span> ke <span className="font-mono font-medium text-gray-800 dark:text-zinc-200">.agent/rules/app-speed-rules.md</span> berdampingan dengan <span className="font-mono font-medium text-gray-800 dark:text-zinc-200">.agent/rules/design-system.md</span> agar desain & performa selalu diterapkan otomatis di setiap fitur baru.
            </p>
          </div>
        </div>
      </div>
    </UiDocSection>
  );
};
