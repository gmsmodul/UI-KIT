import React, { useState, useEffect } from 'react';
import {
  Play,
  Home,
  Search,
  Bookmark,
  Bell,
  Eye,
  EyeOff,
  Check,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { UiDocPage, UiDocSection } from './UiDocBlock';
import { playUiMotionSound } from '../../utils/uiMotionSound';
import {
  ACTION_BTN_PRIMARY,
  ACTION_BTN_SECONDARY,
} from '../../constants/buttonStyles';

export const VisualUxTricksUiKit: React.FC = () => {
  // 01. Simultaneous contrast
  const [compensateContrast, setCompensateContrast] = useState(true);

  // 02. Optical centering & 04. Optical overshoot guides
  const [showPlayGuides, setShowPlayGuides] = useState(true);
  const [showOvershootGuides, setShowOvershootGuides] = useState(true);

  // 03. Concentric corners live slider
  const [outerRadius, setOuterRadius] = useState(24);
  const [innerPadding, setInnerPadding] = useState(10);
  const computedInnerRadius = Math.max(4, outerRadius - innerPadding);

  // 05. Icon weight match
  const [unifiedStroke, setUnifiedStroke] = useState(true);

  // 07. Tabular figures live timer
  const [timerRunning, setTimerRunning] = useState(true);
  const [elapsedTenths, setElapsedTenths] = useState(1248);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setElapsedTenths((prev) => (prev + 1) % 10000);
    }, 95);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const formatTimer = (t: number) => {
    const mins = Math.floor(t / 600);
    const secs = Math.floor((t % 600) / 10);
    const tenths = t % 10;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
  };

  // 08. Balanced headings width toggle
  const [narrowHeadingBox, setNarrowHeadingBox] = useState(false);

  // 09. Optical kerning
  const [kernSampleWord, setKernSampleWord] = useState<'AVATAR' | 'WAVE' | 'ToDo'>('AVATAR');

  // 13. Text over photo scrim
  const [scrimEnabled, setScrimEnabled] = useState(true);

  // 16. Dark mode surface elevation
  const [liftDarkSurface, setLiftDarkSurface] = useState(true);

  // 17. Focal cropping
  const [focalCropEnabled, setFocalCropEnabled] = useState(true);

  // 18. Honest bar chart baseline
  const [honestZeroBaseline, setHonestZeroBaseline] = useState(true);

  const barMetrics = [
    { label: 'Kelas A', value: 84 },
    { label: 'Kelas B', value: 88 },
    { label: 'Kelas C', value: 92 },
  ];

  return (
    <UiDocPage
      title="Visual UX Polish"
      description="18 penyempurnaan optikal, tipografi, spasi, warna, dan visualisasi data yang membedakan antarmuka berkelas dari tata letak mekanis standar."
      subLinks={[
        { id: 'vux-optical', label: '01–05 · Optikal & Geometri' },
        { id: 'vux-typography', label: '06–10 · Tipografi & Angka' },
        { id: 'vux-layout', label: '11–14 · Spasi & Hierarki' },
        { id: 'vux-surface', label: '15–18 · Netral, Dark & Data' },
      ]}
    >
      {/* ========================================================= */}
      {/* 01–05 · OPTIKAL & GEOMETRI */}
      {/* ========================================================= */}
      <UiDocSection
        id="vux-optical"
        title="01–05 · Persepsi & Geometri Optikal"
        description="Mata manusia menilai kontras relatif, berat sudut melengkung, dan pusat gravitasi bentuk—bukan sekadar koordinat matematis mentah."
        classesHint=".ui-optical-play | .ui-concentric-outer / .ui-concentric-inner | strokeWidth={1.75}"
        codeSnippet={`/* 02. Optical Centering (Play Triangle) */
<button className="w-12 h-12 rounded-full grid place-items-center bg-[#ee2e65] text-white">
  <Play className="w-5 h-5 fill-current ui-optical-play" />
</button>

/* 03. Concentric Corners: R_inner = max(4px, R_outer - padding) */
<div style={{ borderRadius: 24, padding: 10 }}>
  <div style={{ borderRadius: 14 }}>Inner Surface</div>
</div>`}
      >
        <div className="space-y-6">
          {/* 01. Simultaneous contrast */}
          <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                  01 · Simultaneous Contrast
                </div>
                <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Titik abu-abu identik terbaca berbeda di latar terang vs gelap
                </h4>
              </div>
              <button
                type="button"
                onClick={() => {
                  playUiMotionSound('tick');
                  setCompensateContrast((v) => !v);
                }}
                className={`${ACTION_BTN_SECONDARY} h-8 px-3 text-xs ui-btn-no-jump`}
              >
                <span className="ui-btn-layer">
                  {compensateContrast ? 'Tampilkan Tanpa Kompensasi' : 'Aktifkan Kompensasi Optikal'}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" data-dark-preserve="true">
              <div className="rounded-lg border border-gray-200 bg-white p-5 flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-gray-900">Latar Terang (#FFFFFF)</div>
                  <div className="text-[11px] text-gray-500 tabular-nums">
                    Dot: {compensateContrast ? '#6E727D (Kompensasi)' : '#8E929D (Identik)'}
                  </div>
                </div>
                <span
                  className="w-8 h-8 rounded-full transition-colors duration-200"
                  style={{ backgroundColor: compensateContrast ? '#6E727D' : '#8E929D' }}
                />
              </div>

              <div className="rounded-lg border border-white/[0.08] bg-[#121418] p-5 flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-gray-100">Latar Gelap (#121418)</div>
                  <div className="text-[11px] text-gray-400 tabular-nums">
                    Dot: {compensateContrast ? '#A8ADB8 (Kompensasi)' : '#8E929D (Identik)'}
                  </div>
                </div>
                <span
                  className="w-8 h-8 rounded-full transition-colors duration-200"
                  style={{ backgroundColor: compensateContrast ? '#A8ADB8' : '#8E929D' }}
                />
              </div>
            </div>
          </div>

          {/* 02. Optical centering & 04. Optical overshoot */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 02 */}
            <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                    02 · Optical Centering
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Geser ikon segitiga Play ke kanan (+1.5px) agar terlihat pas di tengah
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playUiMotionSound('tick');
                    setShowPlayGuides((v) => !v);
                  }}
                  className="p-1.5 rounded-lg border border-gray-200 dark:border-white/[0.12] text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#1B1E24] cursor-pointer"
                  aria-label="Toggle crosshair guide"
                >
                  {showPlayGuides ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-lg bg-gray-50 dark:bg-[#181B21] border border-gray-200 dark:border-white/[0.08] p-4 flex flex-col items-center gap-2.5">
                  <div className="relative w-14 h-14 rounded-full bg-gray-800 text-white grid place-items-center">
                    {showPlayGuides && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-1.5 left-1/2 w-px -translate-x-1/2 bg-rose-400/75"
                      />
                    )}
                    <Play className="w-6 h-6 fill-current" />
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-semibold text-gray-800 dark:text-gray-200">Matematis (0px)</div>
                    <div className="text-[11px] text-gray-500">Terlihat berat ke kiri</div>
                  </div>
                </div>

                <div className="rounded-lg bg-[#FEF1F5]/55 dark:bg-[#ee2e65]/10 border border-[#FBC2D4] dark:border-[#ee2e65]/30 p-4 flex flex-col items-center gap-2.5">
                  <div className="relative w-14 h-14 rounded-full bg-[#ee2e65] text-white grid place-items-center shadow-xs">
                    {showPlayGuides && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-1.5 left-1/2 w-px -translate-x-1/2 bg-white/65"
                      />
                    )}
                    <Play className="w-6 h-6 fill-current ui-optical-play" />
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-semibold text-[#9D113C] dark:text-[#fbc2d4]">Optikal (+1.5px)</div>
                    <div className="text-[11px] text-gray-600 dark:text-gray-300">Seimbang secara visual</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 04 */}
            <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                    04 · Optical Overshoot
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Bentuk bulat perlu +2px lebih tinggi dari persegi agar sejajar
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playUiMotionSound('tick');
                    setShowOvershootGuides((v) => !v);
                  }}
                  className="p-1.5 rounded-lg border border-gray-200 dark:border-white/[0.12] text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#1B1E24] cursor-pointer"
                  aria-label="Toggle cap-height guides"
                >
                  {showOvershootGuides ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-lg bg-gray-50 dark:bg-[#181B21] border border-gray-200 dark:border-white/[0.08] p-4 flex flex-col items-center gap-3">
                  <div className="relative flex items-center gap-2.5 px-2">
                    {showOvershootGuides && (
                      <>
                        <span aria-hidden="true" className="pointer-events-none absolute top-0 inset-x-0 border-t border-dashed border-rose-400/75" />
                        <span aria-hidden="true" className="pointer-events-none absolute bottom-0 inset-x-0 border-b border-dashed border-rose-400/75" />
                      </>
                    )}
                    <span className="w-8 h-8 rounded-[4px] bg-gray-800 dark:bg-gray-200" />
                    <span className="w-8 h-8 rounded-full bg-gray-800 dark:bg-gray-200" />
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-semibold text-gray-800 dark:text-gray-200">32px &amp; 32px</div>
                    <div className="text-[11px] text-gray-500">Lingkaran tampak lebih kecil</div>
                  </div>
                </div>

                <div className="rounded-lg bg-[#FEF1F5]/55 dark:bg-[#ee2e65]/10 border border-[#FBC2D4] dark:border-[#ee2e65]/30 p-4 flex flex-col items-center gap-3">
                  <div className="relative flex items-center gap-2.5 px-2">
                    {showOvershootGuides && (
                      <>
                        <span aria-hidden="true" className="pointer-events-none absolute top-0 inset-x-0 border-t border-dashed border-[#ee2e65]/70" />
                        <span aria-hidden="true" className="pointer-events-none absolute bottom-0 inset-x-0 border-b border-dashed border-[#ee2e65]/70" />
                      </>
                    )}
                    <span className="w-8 h-8 rounded-[4px] bg-[#ee2e65]" />
                    <span className="w-[34px] h-[34px] -my-[1px] rounded-full bg-[#ee2e65]" />
                  </div>
                  <div className="text-center">
                    <div className="text-xs font-semibold text-[#9D113C] dark:text-[#fbc2d4]">32px &amp; 34px (+2px)</div>
                    <div className="text-[11px] text-gray-600 dark:text-gray-300">Bobot visual setara</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 03. Concentric corners */}
          <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                  03 · Concentric Corners
                </div>
                <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Kurangi padding dari radius luar: R_dalam = R_luar - padding
                </h4>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums">
                <label className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                  <span>R_luar: {outerRadius}px</span>
                  <input
                    type="range"
                    min={12}
                    max={36}
                    value={outerRadius}
                    onChange={(e) => setOuterRadius(Number(e.target.value))}
                    className="w-24 accent-[#ee2e65] cursor-pointer"
                  />
                </label>
                <label className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                  <span>Padding: {innerPadding}px</span>
                  <input
                    type="range"
                    min={4}
                    max={20}
                    value={innerPadding}
                    onChange={(e) => setInnerPadding(Number(e.target.value))}
                    className="w-24 accent-[#ee2e65] cursor-pointer"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="text-xs font-medium text-gray-500 tabular-nums">
                  Salah · R_luar ({outerRadius}px) &amp; R_dalam identik ({outerRadius}px)
                </div>
                <div
                  className="bg-gray-100 dark:bg-[#1B1E24] border border-gray-300 dark:border-white/[0.12]"
                  style={{ borderRadius: outerRadius, padding: innerPadding }}
                >
                  <div
                    className="bg-white dark:bg-[#121418] border border-gray-200 dark:border-white/[0.08] p-4 text-xs text-gray-600 dark:text-gray-300"
                    style={{ borderRadius: outerRadius }}
                  >
                    Sudut dalam terlalu membulat dan menumpuk tidak paralel di pojok.
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-[#9D113C] dark:text-[#fbc2d4] tabular-nums">
                  Presisi · R_dalam = {outerRadius} - {innerPadding} = {computedInnerRadius}px
                </div>
                <div
                  className="bg-[#FEF1F5] dark:bg-[#ee2e65]/15 border border-[#FBC2D4] dark:border-[#ee2e65]/35"
                  style={{ borderRadius: outerRadius, padding: innerPadding }}
                >
                  <div
                    className="bg-white dark:bg-[#121418] border border-[#FBC2D4]/80 dark:border-[#ee2e65]/30 p-4 text-xs text-gray-800 dark:text-gray-100"
                    style={{ borderRadius: computedInnerRadius }}
                  >
                    Kelengkungan paralel sempurna di seluruh empat sudut bingkai.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 05. Icon weight */}
          <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                  05 · Icon Weight Consistency
                </div>
                <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Samakan ketebalan garis (stroke-width) dalam satu baris ikon
                </h4>
              </div>
              <button
                type="button"
                onClick={() => {
                  playUiMotionSound('tick');
                  setUnifiedStroke((v) => !v);
                }}
                className={`${ACTION_BTN_SECONDARY} h-8 px-3 text-xs ui-btn-no-jump`}
              >
                <span className="ui-btn-layer">
                  {unifiedStroke ? 'Bandingkan Ketebalan Campur' : 'Samakan Stroke (1.75px)'}
                </span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-gray-50 dark:bg-[#181B21] border border-gray-200 dark:border-white/[0.08] px-4 py-3">
              <div className="flex items-center gap-5 text-gray-800 dark:text-gray-100">
                <Home className="w-5 h-5" strokeWidth={unifiedStroke ? 1.75 : 1.15} />
                <Search className="w-5 h-5" strokeWidth={unifiedStroke ? 1.75 : 2.6} />
                <Bookmark className="w-5 h-5" strokeWidth={unifiedStroke ? 1.75 : 1.25} />
                <Bell className="w-5 h-5" strokeWidth={unifiedStroke ? 1.75 : 2.4} />
              </div>
              <span className="text-xs text-gray-600 dark:text-gray-300 tabular-nums">
                {unifiedStroke
                  ? 'Seragam: semua 1.75px — ritme toolbar harmonis'
                  : 'Campur: 1.15px · 2.6px · 1.25px · 2.4px — bobot visual pincang'}
              </span>
            </div>
          </div>
        </div>
      </UiDocSection>

      {/* ========================================================= */}
      {/* 06–10 · TIPOGRAFI & PRESISI ANGKA */}
      {/* ========================================================= */}
      <UiDocSection
        id="vux-typography"
        title="06–10 · Tipografi & Presisi Angka"
        description="Penyelarasan baseline harga, lebar digit tabular pada timer, pemenggalan judul seimbang, kerning optikal, dan tanda kutip menggantung."
        classesHint="items-baseline | tabular-nums | .ui-text-balance | .ui-optical-kern | .ui-hanging-quote"
        codeSnippet={`/* 06. Shared Baseline & 07. Tabular Figures */
<div className="flex items-baseline gap-1.5 tabular-nums">
  <span className="text-3xl font-bold">Rp 249.000</span>
  <span className="text-xs text-gray-500">/ bulan</span>
</div>

/* 08. Balanced Headings · 09. Optical Kerning · 10. Hanging Quote */
<h2 className="ui-text-balance">Judul dua baris seimbang</h2>
<span className="ui-optical-kern">AVATAR</span>
<blockquote className="ui-hanging-quote">“Kutipan tetap lurus di tepi kiri.”</blockquote>`}
      >
        <div className="space-y-6">
          {/* 06. Shared baseline & 07. Tabular figures */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 06 */}
            <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] p-4 space-y-3">
              <div>
                <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                  06 · Shared Baseline
                </div>
                <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Sejajarkan garis dasar (baseline) angka besar dan satuan kecil
                </h4>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-gray-50 dark:bg-[#181B21] border border-gray-200 dark:border-white/[0.08] p-3.5 space-y-2">
                  <div className="text-[11px] text-gray-500">items-center (mengambang)</div>
                  <div className="flex items-center gap-1 text-gray-900 dark:text-white">
                    <span className="text-2xl font-bold tabular-nums">Rp 249K</span>
                    <span className="text-xs text-gray-500">/ bln</span>
                  </div>
                </div>

                <div className="rounded-lg bg-[#FEF1F5]/55 dark:bg-[#ee2e65]/10 border border-[#FBC2D4] dark:border-[#ee2e65]/30 p-3.5 space-y-2">
                  <div className="text-[11px] font-semibold text-[#9D113C] dark:text-[#fbc2d4]">
                    items-baseline (selaras)
                  </div>
                  <div className="flex items-baseline gap-1 text-gray-900 dark:text-white">
                    <span className="text-2xl font-bold tabular-nums">Rp 249K</span>
                    <span className="text-xs text-gray-600 dark:text-gray-300">/ bln</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 07 */}
            <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                    07 · Tabular Figures
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Kunci lebar digit agar timer langsung berhenti bergetar
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playUiMotionSound('tick');
                    setTimerRunning((v) => !v);
                  }}
                  className={`${ACTION_BTN_SECONDARY} h-7 px-2.5 text-[11px] ui-btn-no-jump`}
                >
                  <span className="ui-btn-layer">{timerRunning ? 'Jeda' : 'Jalankan'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-gray-50 dark:bg-[#181B21] border border-gray-200 dark:border-white/[0.08] p-3.5 space-y-1">
                  <div className="text-[11px] text-gray-500">Proportional (bergeser)</div>
                  <div
                    className="text-2xl font-bold text-gray-900 dark:text-gray-100 inline-block bg-white dark:bg-[#121418] px-2 py-0.5 rounded border border-gray-200 dark:border-white/[0.08]"
                    style={{ fontVariantNumeric: 'proportional-nums' }}
                  >
                    {formatTimer(elapsedTenths)}
                  </div>
                </div>

                <div className="rounded-lg bg-[#FEF1F5]/55 dark:bg-[#ee2e65]/10 border border-[#FBC2D4] dark:border-[#ee2e65]/30 p-3.5 space-y-1">
                  <div className="text-[11px] font-semibold text-[#9D113C] dark:text-[#fbc2d4]">
                    tabular-nums (diam kokoh)
                  </div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white tabular-nums inline-block bg-white dark:bg-[#121418] px-2 py-0.5 rounded border border-[#FBC2D4] dark:border-[#ee2e65]/30">
                    {formatTimer(elapsedTenths)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 08. Balanced headings */}
          <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                  08 · Balanced Headings
                </div>
                <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Hindari satu kata tersisa sendirian di baris kedua (text-wrap: balance)
                </h4>
              </div>
              <button
                type="button"
                onClick={() => {
                  playUiMotionSound('tick');
                  setNarrowHeadingBox((v) => !v);
                }}
                className={`${ACTION_BTN_SECONDARY} h-8 px-3 text-xs ui-btn-no-jump`}
              >
                <span className="ui-btn-layer">
                  {narrowHeadingBox ? 'Lebar Standar' : 'Uji Lebar Sempit'}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-lg bg-gray-50 dark:bg-[#181B21] border border-gray-200 dark:border-white/[0.08] p-4 space-y-1.5">
                <div className="text-[11px] text-gray-500">Default wrap (baris kedua pincang)</div>
                <h3
                  className={`${narrowHeadingBox ? 'max-w-[230px]' : 'max-w-[300px]'} text-lg font-bold text-gray-900 dark:text-gray-100 leading-snug`}
                  style={{ textWrap: 'wrap' }}
                >
                  Sistem Evaluasi Kelas Terpadu untuk Pengajar
                </h3>
              </div>

              <div className="rounded-lg bg-[#FEF1F5]/55 dark:bg-[#ee2e65]/10 border border-[#FBC2D4] dark:border-[#ee2e65]/30 p-4 space-y-1.5">
                <div className="text-[11px] font-semibold text-[#9D113C] dark:text-[#fbc2d4]">
                  text-wrap: balance (.ui-text-balance)
                </div>
                <h3
                  className={`${narrowHeadingBox ? 'max-w-[230px]' : 'max-w-[300px]'} text-lg font-bold text-gray-900 dark:text-white leading-snug ui-text-balance`}
                >
                  Sistem Evaluasi Kelas Terpadu untuk Pengajar
                </h3>
              </div>
            </div>
          </div>

          {/* 09. Optical kerning & 10. Hanging punctuation */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 09 */}
            <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                    09 · Optical Kerning
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Rapatkan celah antar huruf miring seperti A &amp; V atau T &amp; o
                  </h4>
                </div>
                <div className="inline-flex rounded-lg bg-gray-100 dark:bg-[#1B1E24] p-0.5 text-[11px]">
                  {(['AVATAR', 'WAVE', 'ToDo'] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => {
                        playUiMotionSound('tick');
                        setKernSampleWord(w);
                      }}
                      className={`px-2 py-1 rounded-md font-medium cursor-pointer transition-colors ${
                        kernSampleWord === w
                          ? 'bg-white dark:bg-[#121418] text-gray-900 dark:text-white shadow-2xs'
                          : 'text-gray-500 dark:text-gray-400'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-gray-50 dark:bg-[#181B21] border border-gray-200 dark:border-white/[0.08] p-3.5 space-y-1">
                  <div className="text-[11px] text-gray-500">Tanpa kerning (+0.03em)</div>
                  <div
                    className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-gray-100"
                    style={{ fontKerning: 'none', letterSpacing: '0.03em' }}
                  >
                    {kernSampleWord}
                  </div>
                </div>
                <div className="rounded-lg bg-[#FEF1F5]/55 dark:bg-[#ee2e65]/10 border border-[#FBC2D4] dark:border-[#ee2e65]/30 p-3.5 space-y-1">
                  <div className="text-[11px] font-semibold text-[#9D113C] dark:text-[#fbc2d4]">
                    Optical kern (.ui-optical-kern)
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white ui-optical-kern">
                    {kernSampleWord}
                  </div>
                </div>
              </div>
            </div>

            {/* 10 */}
            <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] p-4 space-y-3">
              <div>
                <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                  10 · Hanging Punctuation
                </div>
                <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Gantung tanda kutip pembuka di luar tepi kiri agar kolom teks tetap lurus
                </h4>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-gray-50 dark:bg-[#181B21] border border-gray-200 dark:border-white/[0.08] p-4 space-y-1.5">
                  <div className="text-[11px] text-gray-500">Flush di dalam (terdorong)</div>
                  <blockquote className="pl-2 border-l border-rose-300 text-xs font-medium text-gray-800 dark:text-gray-200 leading-relaxed">
                    “Desain yang baik terasa tak kasatmata namun mudah dipahami.”
                  </blockquote>
                </div>

                <div className="rounded-lg bg-[#FEF1F5]/55 dark:bg-[#ee2e65]/10 border border-[#FBC2D4] dark:border-[#ee2e65]/30 p-4 space-y-1.5">
                  <div className="text-[11px] font-semibold text-[#9D113C] dark:text-[#fbc2d4]">
                    Hanging (.ui-hanging-quote)
                  </div>
                  <blockquote className="pl-2 border-l border-[#ee2e65]/50 text-xs font-medium text-gray-900 dark:text-white leading-relaxed ui-hanging-quote">
                    “Desain yang baik terasa tak kasatmata namun mudah dipahami.”
                  </blockquote>
                </div>
              </div>
            </div>
          </div>
        </div>
      </UiDocSection>

      {/* ========================================================= */}
      {/* 11–14 · HIERARKI SPASI & KONTRAS AKSI */}
      {/* ========================================================= */}
      <UiDocSection
        id="vux-layout"
        title="11–14 · Hierarki Spasi & Kontras Aksi"
        description="Hukum kedekatan (Proximity), inset pembatas daftar di tepi teks, scrim gelap di atas foto, serta pembatasan 1 warna aksen utama."
        classesHint="space-y-0.5 + space-y-4 | ml-12 border-t | .ui-photo-scrim | One Primary CTA"
        codeSnippet={`/* 12. Divider Insets (mulai sejajar teks, melewati avatar) */
<div className="ml-[52px] border-t border-gray-200" />

/* 13. Dark Bottom Scrim di atas foto/banner */
<div className="relative rounded-xl overflow-hidden">
  <img src="..." className="w-full h-44 object-cover" />
  <div className="ui-photo-scrim absolute inset-0 flex items-end p-4 text-white">
    <h3>Judul Terbaca Jelas</h3>
  </div>
</div>`}
      >
        <div className="space-y-6">
          {/* 11. Proximity & 12. Divider insets */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 11 */}
            <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] p-4 space-y-3">
              <div>
                <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                  11 · Law of Proximity
                </div>
                <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Dekatkan harga ke judul miliknya sendiri daripada ke item berikutnya
                </h4>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-gray-50 dark:bg-[#181B21] border border-gray-200 dark:border-white/[0.08] p-3.5 space-y-3">
                  <div className="text-[11px] text-gray-500">Jarak seragam (membingungkan)</div>
                  <div className="space-y-3">
                    <div className="font-semibold text-gray-900 dark:text-gray-100">Modul Kalkulus Pro</div>
                    <div className="text-gray-500 tabular-nums">Rp 150.000</div>
                    <div className="font-semibold text-gray-900 dark:text-gray-100">Paket Tryout UTBK</div>
                    <div className="text-gray-500 tabular-nums">Rp 95.000</div>
                  </div>
                </div>

                <div className="rounded-lg bg-[#FEF1F5]/55 dark:bg-[#ee2e65]/10 border border-[#FBC2D4] dark:border-[#ee2e65]/30 p-3.5 space-y-3">
                  <div className="text-[11px] font-semibold text-[#9D113C] dark:text-[#fbc2d4]">
                    Dekat ke grupnya (gap-0.5 / gap-3.5)
                  </div>
                  <div className="space-y-3.5">
                    <div className="space-y-0.5">
                      <div className="font-semibold text-gray-900 dark:text-white">Modul Kalkulus Pro</div>
                      <div className="text-[#9D113C] dark:text-[#fbc2d4] font-medium tabular-nums">Rp 150.000</div>
                    </div>
                    <div className="space-y-0.5">
                      <div className="font-semibold text-gray-900 dark:text-white">Paket Tryout UTBK</div>
                      <div className="text-[#9D113C] dark:text-[#fbc2d4] font-medium tabular-nums">Rp 95.000</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 12 */}
            <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] p-4 space-y-3">
              <div>
                <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                  12 · Divider Insets
                </div>
                <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Mulai garis pemisah daftar dari tepi teks, melewati avatar
                </h4>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-gray-50 dark:bg-[#181B21] border border-gray-200 dark:border-white/[0.08] overflow-hidden">
                  <div className="px-3 pt-2.5 pb-1 text-[11px] text-gray-500">Full-bleed (memotong avatar)</div>
                  <div className="divide-y divide-gray-200 dark:divide-white/[0.08]">
                    {[
                      { init: 'NP', name: 'Nadia Putri', role: 'Pengajar' },
                      { init: 'DA', name: 'Dimas Arya', role: 'Kurikulum' },
                    ].map((row) => (
                      <div key={row.name} className="flex items-center gap-2.5 px-3 py-2.5">
                        <span className="w-8 h-8 rounded-full bg-gray-200 dark:bg-[#232730] text-gray-700 dark:text-gray-200 font-semibold grid place-items-center shrink-0">
                          {row.init}
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold text-gray-900 dark:text-gray-100 truncate">{row.name}</div>
                          <div className="text-[11px] text-gray-500 truncate">{row.role}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg bg-[#FEF1F5]/55 dark:bg-[#ee2e65]/10 border border-[#FBC2D4] dark:border-[#ee2e65]/30 overflow-hidden">
                  <div className="px-3 pt-2.5 pb-1 text-[11px] font-semibold text-[#9D113C] dark:text-[#fbc2d4]">
                    Inset Divider (ml-[52px])
                  </div>
                  {[
                    { init: 'NP', name: 'Nadia Putri', role: 'Pengajar' },
                    { init: 'DA', name: 'Dimas Arya', role: 'Kurikulum' },
                  ].map((row, idx) => (
                    <div key={row.name}>
                      {idx > 0 && <div className="ml-[52px] mr-3 border-t border-[#FBC2D4]/80 dark:border-[#ee2e65]/30" />}
                      <div className="flex items-center gap-2.5 px-3 py-2.5">
                        <span className="w-8 h-8 rounded-full bg-[#ee2e65] text-white font-semibold grid place-items-center shrink-0">
                          {row.init}
                        </span>
                        <div className="min-w-0">
                          <div className="font-semibold text-gray-900 dark:text-white truncate">{row.name}</div>
                          <div className="text-[11px] text-gray-600 dark:text-gray-300 truncate">{row.role}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 13. Text over photos & 14. One accent color */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 13 */}
            <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                    13 · Text Over Photos
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Tambahkan scrim gelap di bagian bawah foto agar judul putih terbaca
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playUiMotionSound('tick');
                    setScrimEnabled((v) => !v);
                  }}
                  className={`${ACTION_BTN_SECONDARY} h-7 px-2.5 text-[11px] ui-btn-no-jump`}
                >
                  <span className="ui-btn-layer">{scrimEnabled ? 'Matikan Scrim' : 'Aktifkan Scrim'}</span>
                </button>
              </div>

              <div
                className="relative h-40 rounded-xl overflow-hidden border border-gray-200 dark:border-white/[0.08]"
                data-dark-preserve="true"
              >
                {/* Bright studio sunlight backdrop simulation (high luminance bottom) */}
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(135deg, #F8FAFC 0%, #FFE4EC 38%, #FDE68A 72%, #E0E7FF 100%)',
                  }}
                />
                <svg
                  aria-hidden="true"
                  viewBox="0 0 320 160"
                  className="absolute inset-0 w-full h-full opacity-75"
                  preserveAspectRatio="xMidYMid slice"
                >
                  <circle cx="255" cy="42" r="28" fill="#FFFFFF" fillOpacity="0.85" />
                  <path d="M0 130 Q 95 78 190 116 T 320 96 L 320 160 L 0 160 Z" fill="#F1F5F9" fillOpacity="0.92" />
                </svg>
                {scrimEnabled && (
                  <div className="ui-photo-scrim absolute inset-0 transition-opacity duration-200" />
                )}
                <div className="relative z-10 h-full flex flex-col justify-end p-4 text-white">
                  <div className="text-[11px] font-medium text-white/85">
                    Workshop Studio · 18 Des 2026
                  </div>
                  <div className="text-base font-bold leading-snug">
                    {scrimEnabled
                      ? 'Judul Putih Kontras > 4.5:1 Berkat Scrim Bawah'
                      : 'Tanpa Scrim — Teks Putih Hilang di Area Terang'}
                  </div>
                </div>
              </div>
            </div>

            {/* 14 */}
            <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] p-4 space-y-3">
              <div>
                <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                  14 · One Accent Color
                </div>
                <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Berikan warna aksen pekat hanya pada satu aksi utama di baris tombol
                </h4>
              </div>

              <div className="space-y-3">
                <div className="rounded-lg bg-gray-50 dark:bg-[#181B21] border border-gray-200 dark:border-white/[0.08] p-3 space-y-2">
                  <div className="text-[11px] text-gray-500">Semua tombol aksen (kompetisi visual)</div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={`${ACTION_BTN_PRIMARY} h-8 px-3 text-xs`}>
                      Batal
                    </button>
                    <button type="button" className={`${ACTION_BTN_PRIMARY} h-8 px-3 text-xs`}>
                      Pratinjau
                    </button>
                    <button type="button" className={`${ACTION_BTN_PRIMARY} h-8 px-3 text-xs`}>
                      Terbitkan
                    </button>
                  </div>
                </div>

                <div className="rounded-lg bg-[#FEF1F5]/55 dark:bg-[#ee2e65]/10 border border-[#FBC2D4] dark:border-[#ee2e65]/30 p-3 space-y-2">
                  <div className="text-[11px] font-semibold text-[#9D113C] dark:text-[#fbc2d4]">
                    Satu aksen utama · sekunder netral · tersier halus
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => playUiMotionSound('tick')}
                      className="h-8 px-2.5 text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() => playUiMotionSound('tick')}
                      className={`${ACTION_BTN_SECONDARY} h-8 px-3 text-xs`}
                    >
                      Pratinjau
                    </button>
                    <button
                      type="button"
                      onClick={() => playUiMotionSound('pop')}
                      className={`${ACTION_BTN_PRIMARY} h-8 px-3.5 text-xs inline-flex items-center gap-1.5`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Terbitkan</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </UiDocSection>

      {/* ========================================================= */}
      {/* 15–18 · WARNA NETRAL, DARK MODE & DATA */}
      {/* ========================================================= */}
      <UiDocSection
        id="vux-surface"
        title="15–18 · Warna Netral, Dark Mode & Kejujuran Data"
        description="Campurkan nuansa merek pada abu-abu netral, angkat permukaan sheet dark mode satu tingkat, arahkan titik fokus crop potret, dan mulai sumbu grafik batang dari nol."
        classesHint="Tinted Neutrals | #0B0D10 -> #15181E -> #252A34 -> #2E3440 | .ui-focal-portrait | Zero Baseline"
        codeSnippet={`/* 16. Apple Elevated Dark Mode (closer = brighter) */
backdrop: #0B0D10 -> card: #15181E -> elevated sheet/popover: #252A34 -> inner control: #2E3440

/* 17. Focal Cropping (jaga area mata di 22% atas) */
<img src={avatarUrl} className="w-full h-36 ui-focal-portrait" />

/* 18. Honest Bar Chart Baseline (mulai dari 0, bukan 80%) */
const barWidthPct = (value / maxScale) * 100;`}
      >
        <div className="space-y-6">
          {/* 15. Tinted neutrals & 16. Dark mode surfaces */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 15 */}
            <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] p-4 space-y-3">
              <div>
                <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                  15 · Tinted Neutrals
                </div>
                <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Campurkan sedikit warna merek (#ee2e65) ke skala abu-abu agar terasa hidup
                </h4>
              </div>

              <div className="space-y-2.5 text-xs" data-dark-preserve="true">
                <div className="space-y-1">
                  <div className="text-[11px] text-gray-500">Abu-abu datar (saturasi 0%)</div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {['#F2F2F2', '#D9D9D9', '#808080', '#262626'].map((hex, i) => (
                      <div
                        key={hex}
                        className={`h-10 rounded-lg border border-black/10 flex items-center justify-center font-mono text-[10px] ${
                          i >= 2 ? 'text-white' : 'text-gray-800'
                        }`}
                        style={{ backgroundColor: hex }}
                      >
                        {hex}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-[#9D113C] dark:text-[#fbc2d4]">
                    Tinted neutrals (selaras dengan aksen #ee2e65)
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {['#F8F6F8', '#EAE4E9', '#756871', '#211C20'].map((hex, i) => (
                      <div
                        key={hex}
                        className={`h-10 rounded-lg border border-[#ee2e65]/15 flex items-center justify-center font-mono text-[10px] ${
                          i >= 2 ? 'text-white' : 'text-[#211C20]'
                        }`}
                        style={{ backgroundColor: hex }}
                      >
                        {hex}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 16 */}
            <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                    16 · Dark Mode Surfaces
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Angkat sheet/panel gelap satu tingkat kecerahan di atas latar belakangnya
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playUiMotionSound('tick');
                    setLiftDarkSurface((v) => !v);
                  }}
                  className={`${ACTION_BTN_SECONDARY} h-7 px-2.5 text-[11px] ui-btn-no-jump`}
                >
                  <span className="ui-btn-layer">{liftDarkSurface ? 'Datar (#121418)' : 'Angkat (+1 Shade)'}</span>
                </button>
              </div>

              <div
                data-dark-preserve="true"
                className="rounded-xl p-4 bg-[#0B0D10] border border-white/[0.08] space-y-2.5"
              >
                <div className="flex items-center justify-between text-[11px] text-gray-400 tabular-nums">
                  <span>Canvas: #121418</span>
                  <span>{liftDarkSurface ? 'Card #15181E · Sheet/Popup #252A34' : 'Semua #121418 (datar)'}</span>
                </div>
                <div
                  className="rounded-lg p-3 transition-colors duration-200 border border-white/[0.08] space-y-2"
                  style={{ backgroundColor: liftDarkSurface ? '#15181E' : '#121418' }}
                >
                  <div className="text-xs font-semibold text-gray-100">Kartu Dasar (#15181E)</div>
                  <div
                    className="rounded-lg p-2.5 transition-all duration-200 border border-white/[0.14] space-y-2 text-xs text-gray-100"
                    style={{
                      backgroundColor: liftDarkSurface ? '#252A34' : '#121418',
                      boxShadow: liftDarkSurface
                        ? 'inset 0 1px 0 rgba(255,255,255,0.08), 0 14px 28px -10px rgba(0,0,0,0.65)'
                        : 'none',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Sheet / Pop-up di Depan (#252A34)</span>
                      <Sparkles className="w-3.5 h-3.5 text-[#f45d8e]" />
                    </div>
                    <div
                      className="rounded-md px-2.5 py-1.5 text-[11px] text-gray-200 border border-white/[0.10] transition-colors duration-200"
                      style={{ backgroundColor: liftDarkSurface ? '#2E3440' : '#121418' }}
                    >
                      Kontrol &amp; baris di dalam sheet (#2E3440)
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 17. Focal cropping & 18. Honest bar lengths */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 17 */}
            <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                    17 · Focal Cropping
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Geser posisi crop ke atas agar mata subjek selalu masuk bingkai
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playUiMotionSound('tick');
                    setFocalCropEnabled((v) => !v);
                  }}
                  className={`${ACTION_BTN_SECONDARY} h-7 px-2.5 text-[11px] ui-btn-no-jump`}
                >
                  <span className="ui-btn-layer">{focalCropEnabled ? 'Reset Center (50%)' : 'Aktifkan Focal (20%)'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="space-y-1.5">
                  <div className="text-[11px] text-gray-500">object-center (mata terpotong)</div>
                  <div className="h-28 rounded-lg overflow-hidden border border-gray-200 dark:border-white/[0.08] bg-[#F3E9EE] relative">
                    <svg
                      viewBox="0 0 160 220"
                      className="w-full h-full object-cover object-bottom"
                      preserveAspectRatio="xMidYMax slice"
                      aria-label="Ilustrasi potret dengan crop tengah"
                    >
                      <rect width="160" height="220" fill="#ECE8F0" />
                      <circle cx="80" cy="54" r="28" fill="#D4A38D" />
                      <path d="M52 50 C52 28 108 28 108 50 C102 36 58 36 52 50Z" fill="#2A2433" />
                      <circle cx="70" cy="52" r="3" fill="#1F1B24" />
                      <circle cx="90" cy="52" r="3" fill="#1F1B24" />
                      <path d="M36 168 C36 122 124 122 124 168 L124 220 L36 220 Z" fill="#6852EC" />
                    </svg>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-[#9D113C] dark:text-[#fbc2d4]">
                    {focalCropEnabled ? 'Focal 50% 18% (mata terlihat)' : 'Center 50% 50% (perbandingan)'}
                  </div>
                  <div className="h-28 rounded-lg overflow-hidden border border-[#FBC2D4] dark:border-[#ee2e65]/35 bg-[#F3E9EE] relative">
                    <svg
                      viewBox="0 0 160 220"
                      className={`w-full h-full object-cover transition-all duration-300 ${
                        focalCropEnabled ? 'object-[50%_18%]' : 'object-bottom'
                      }`}
                      preserveAspectRatio={focalCropEnabled ? 'xMidYMin slice' : 'xMidYMax slice'}
                      aria-label="Ilustrasi potret dengan focal crop"
                    >
                      <rect width="160" height="220" fill="#ECE8F0" />
                      <circle cx="80" cy="54" r="28" fill="#D4A38D" />
                      <path d="M52 50 C52 28 108 28 108 50 C102 36 58 36 52 50Z" fill="#2A2433" />
                      <circle cx="70" cy="52" r="3" fill="#1F1B24" />
                      <circle cx="90" cy="52" r="3" fill="#1F1B24" />
                      <path d="M36 168 C36 122 124 122 124 168 L124 220 L36 220 Z" fill="#ee2e65" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* 18 */}
            <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                    18 · Honest Bar Lengths
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Mulai sumbu batang dari angka 0 agar perbandingan proporsional
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playUiMotionSound('tick');
                    setHonestZeroBaseline((v) => !v);
                  }}
                  className={`${ACTION_BTN_SECONDARY} h-7 px-2.5 text-[11px] inline-flex items-center gap-1 ui-btn-no-jump`}
                >
                  <RotateCcw className="w-3 h-3 shrink-0" />
                  <span className="ui-btn-layer">
                    {honestZeroBaseline ? 'Lihat Sumbu Terpotong (80%)' : 'Mulai Dari 0% (Jujur)'}
                  </span>
                </button>
              </div>

              <div className="rounded-lg bg-gray-50 dark:bg-[#181B21] border border-gray-200 dark:border-white/[0.08] p-3.5 space-y-2.5 text-xs">
                <div className="flex items-center justify-between text-[11px] text-gray-500 tabular-nums">
                  <span>Baseline: {honestZeroBaseline ? '0% (Proporsi Nyata)' : '80% (Menyesatkan — selisih 8% terlihat 3x)'}</span>
                  <span>0 – 100%</span>
                </div>
                {barMetrics.map((m) => {
                  const pct = honestZeroBaseline
                    ? m.value
                    : Math.max(6, Math.round(((m.value - 80) / 20) * 100));
                  return (
                    <div key={m.label} className="flex items-center gap-2.5">
                      <span className="w-14 text-gray-700 dark:text-gray-300 font-medium shrink-0">
                        {m.label}
                      </span>
                      <div className="flex-1 h-2.5 rounded-full bg-gray-200 dark:bg-[#121418] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-[width,background-color] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                            honestZeroBaseline ? 'bg-[#ee2e65]' : 'bg-rose-400'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-9 text-right font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                        {m.value}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </UiDocSection>
    </UiDocPage>
  );
};
