import React, { useState } from 'react';
import {
  Minus,
  Plus,
  X,
  Check,
  Sparkles,
  Hand,
  Eye,
} from 'lucide-react';
import { UiDocPage, UiDocSection } from './UiDocBlock';
import { playUiMotionSound } from '../../utils/uiMotionSound';
import {
  ACTION_BTN_PRIMARY,
  ACTION_BTN_SECONDARY,
} from '../../constants/buttonStyles';

export const FiveUiRulesUiKit: React.FC = () => {
  // Rule 1: Space it in eights (8, 16, 24, 32)
  const [spaceAligned, setSpaceAligned] = useState(true);
  const [eightStep, setEightStep] = useState<8 | 16 | 24 | 32>(32);

  // Rule 2: Check the contrast (at least 4.5 : 1 for normal text)
  const [contrastFixed, setContrastFixed] = useState(true);

  // Rule 3: Make taps easy (44pt iOS / 48dp Android)
  const [easyTapFixed, setEasyTapFixed] = useState(true);
  const [tapTargetMode, setTapTargetMode] = useState<'ios-44' | 'android-48'>('ios-44');
  const [selectedTapOption, setSelectedTapOption] = useState<'minus' | 'plus' | 'clear'>('plus');

  // Rule 4: Let text breathe (line-height ~1.5 for body text)
  const [breatheFixed, setBreatheFixed] = useState(true);
  const [customLineHeight, setCustomLineHeight] = useState<number>(1.5);

  // Rule 5: One main button (make the next step obvious)
  const [oneMainFixed, setOneMainFixed] = useState(true);
  const [lastPrimaryNotice, setLastPrimaryNotice] = useState<string>('Siap diterbitkan');

  const activeLineHeight = breatheFixed ? customLineHeight : 1.0;

  return (
    <UiDocPage
      title="UI/UX Rules (5 Core)"
      description="5 aturan inti UI/UX yang menjadi standar desain sistem ini: ritme spasi kelipatan 8 (8/16/24/32px), kontras minimal 4.5:1 untuk teks normal, target sentuh 44pt iOS / 48dp Android, tinggi baris ~1.5 untuk keterbacaan teks isi, serta maksimal 1 tombol aksi utama."
      subLinks={[
        { id: 'uir-eights', label: '1. Space It in Eights' },
        { id: 'uir-contrast', label: '2. Check the Contrast' },
        { id: 'uir-taps', label: '3. Make Taps Easy' },
        { id: 'uir-breathe', label: '4. Let Text Breathe' },
        { id: 'uir-one-button', label: '5. One Main Button' },
      ]}
    >
      {/* ========================================================= */}
      {/* RULE 1 · SPACE IT IN EIGHTS */}
      {/* ========================================================= */}
      <UiDocSection
        id="uir-eights"
        title="Rule 1 of 5 · Space It in Eights (8, 16, 24, 32)"
        description="Gunakan kelipatan 8px secara konsisten (8, 16, 24, 32) untuk jarak antar elemen, padding kartu, dan margin layout agar ritme antarmuka terasa teratur tanpa angka acak."
        classesHint="gap-2 (8px) | gap-4 p-4 (16px) | gap-6 p-6 (24px) | gap-8 p-8 (32px)"
        actions={
          <button
            type="button"
            onClick={() => {
              playUiMotionSound('tick');
              setSpaceAligned((v) => !v);
            }}
            className={`${ACTION_BTN_SECONDARY} h-8 px-3 text-xs ui-btn-no-jump`}
          >
            <span className="ui-btn-layer">
              {spaceAligned ? 'Lihat Before (7px / 58px)' : 'Aktifkan 8pt Scale'}
            </span>
          </button>
        }
        codeSnippet={`/* Rule 1: Space it in eights (8 / 16 / 24 / 32px) */
<div className="p-6 space-y-4">   {/* padding: 24px, gap: 16px */}
  <div className="flex items-center gap-2">...</div> {/* 8px */}
  <div className="grid gap-8">...</div>             {/* 32px */}
</div>`}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
              Pilih langkah kelipatan 8 saat mode <strong>After</strong> aktif untuk melihat perbandingan ritme spasi:
            </div>
            <div className="inline-flex items-center gap-2 p-1 rounded-lg bg-gray-100 dark:bg-[#1E222B]">
              {([8, 16, 24, 32] as const).map((step) => (
                <button
                  key={step}
                  type="button"
                  onClick={() => {
                    playUiMotionSound('tick');
                    setEightStep(step);
                    setSpaceAligned(true);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold tabular-nums transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer ${
                    spaceAligned && eightStep === step
                      ? 'bg-white dark:bg-[#2E3440] text-gray-900 dark:text-white shadow-2xs'
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  {step}px
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Before */}
            <div
              className={`rounded-xl border p-4 transition-all duration-200 ${
                !spaceAligned
                  ? 'border-rose-300 dark:border-rose-500/40 bg-rose-50/40 dark:bg-rose-500/10'
                  : 'border-gray-200 dark:border-white/[0.08] bg-gray-50/70 dark:bg-[#181B21]'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                  Before · Jarak Acak
                </span>
                <span className="text-xs font-mono text-gray-600 dark:text-gray-400 tabular-nums">
                  Gaps: 7px &amp; 58px
                </span>
              </div>
              <div className="rounded-xl bg-white dark:bg-[#15181E] border border-gray-200 dark:border-white/[0.08] p-4">
                <div className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 dark:bg-[#1B1E24]">
                  <span className="w-7 h-7 rounded-full bg-indigo-500/80 shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-2.5 w-3/4 rounded-full bg-gray-800 dark:bg-gray-200" />
                    <div className="h-2 w-1/2 rounded-full bg-gray-300 dark:bg-gray-600" />
                  </div>
                </div>
                <div style={{ height: '7px' }} />
                <div className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 dark:bg-[#1B1E24]">
                  <span className="w-7 h-7 rounded-full bg-indigo-500/80 shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-2.5 w-2/3 rounded-full bg-gray-800 dark:bg-gray-200" />
                    <div className="h-2 w-2/5 rounded-full bg-gray-300 dark:bg-gray-600" />
                  </div>
                </div>
                <div style={{ height: '58px' }} />
                <div className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 dark:bg-[#1B1E24]">
                  <span className="w-7 h-7 rounded-full bg-indigo-500/80 shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-2.5 w-4/5 rounded-full bg-gray-800 dark:bg-gray-200" />
                    <div className="h-2 w-1/3 rounded-full bg-gray-300 dark:bg-gray-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* After */}
            <div
              className={`rounded-xl border p-4 transition-all duration-200 ${
                spaceAligned
                  ? 'border-[#FBC2D4] dark:border-[#ee2e65]/35 bg-[#FEF1F5]/55 dark:bg-[#ee2e65]/10'
                  : 'border-gray-200 dark:border-white/[0.08] bg-gray-50/70 dark:bg-[#181B21]'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold text-[#9D113C] dark:text-[#fbc2d4]">
                  After · Skala Kelipatan 8
                </span>
                <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 font-semibold tabular-nums">
                  Gaps: {eightStep}px &amp; {eightStep}px
                </span>
              </div>
              <div
                className="rounded-xl bg-white dark:bg-[#15181E] border border-[#FBC2D4]/70 dark:border-[#ee2e65]/25 p-4 flex flex-col transition-[gap] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
                style={{ gap: `${eightStep}px` }}
              >
                {[
                  { w1: 'w-3/4', w2: 'w-1/2' },
                  { w1: 'w-2/3', w2: 'w-2/5' },
                  { w1: 'w-4/5', w2: 'w-1/3' },
                ].map((row, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-4 p-2 rounded-lg bg-[#FAFBFD] dark:bg-[#1E222B]"
                  >
                    <span className="w-8 h-8 rounded-full bg-[#ee2e65] shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className={`h-2.5 ${row.w1} rounded-full bg-gray-900 dark:bg-gray-100`} />
                      <div className={`h-2 ${row.w2} rounded-full bg-gray-400 dark:bg-gray-500`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </UiDocSection>

      {/* ========================================================= */}
      {/* RULE 2 · CHECK THE CONTRAST */}
      {/* ========================================================= */}
      <UiDocSection
        id="uir-contrast"
        title="Rule 2 of 5 · Check the Contrast (Minimal 4.5 : 1)"
        description="Pastikan teks normal dan label tombol memiliki rasio kontras minimal 4.5 : 1 (WCAG AA) terhadap latar belakangnya agar terbaca jelas di layar ponsel maupun ruangan terang."
        classesHint="text-[#1C1D21] dark:text-[#F3F4F6] | text-[#5A5D67] dark:text-gray-300 | text-primary-700"
        actions={
          <button
            type="button"
            onClick={() => {
              playUiMotionSound('tick');
              setContrastFixed((v) => !v);
            }}
            className={`${ACTION_BTN_SECONDARY} h-8 px-3 text-xs ui-btn-no-jump`}
          >
            <span className="ui-btn-layer">
              {contrastFixed ? 'Lihat Before (1.9 : 1)' : 'Aktifkan Kontras >= 4.5:1'}
            </span>
          </button>
        }
        codeSnippet={`/* Rule 2: At least 4.5 : 1 for normal text (WCAG AA) */
<h3 className="text-gray-900 dark:text-[#F3F4F6]">Welcome back</h3>
<p className="text-[#5A5D67] dark:text-gray-300">Can you read this text easily?</p>
<button className="bg-[#ee2e65] text-white">Sign in</button>`}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Before (Low Contrast) */}
          <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] bg-gray-50/70 dark:bg-[#181B21] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                Before · Kontras Rendah (Sulit Dibaca)
              </span>
              <span className="text-xs font-mono font-bold text-rose-700 dark:text-rose-300 tabular-nums">
                1.9 : 1 · FAIL
              </span>
            </div>

            <div
              data-dark-preserve="true"
              className="rounded-xl bg-white border border-gray-200 p-6 text-center space-y-4"
            >
              <div className="space-y-1">
                <div className="text-lg font-bold" style={{ color: '#B8BDC7' }}>
                  Welcome back
                </div>
                <p className="text-xs leading-relaxed" style={{ color: '#C2C7D0' }}>
                  Can you read this text easily on your phone?
                </p>
              </div>
              <button
                type="button"
                tabIndex={-1}
                className="w-full max-w-[200px] h-10 rounded-full text-xs font-semibold cursor-default"
                style={{ backgroundColor: '#FAD6E1', color: '#FFFFFF' }}
              >
                Sign in
              </button>
            </div>
          </div>

          {/* After (WCAG AA >= 4.5 : 1) */}
          <div
            className={`rounded-xl border p-4 space-y-4 transition-colors duration-200 ${
              contrastFixed
                ? 'border-[#FBC2D4] dark:border-[#ee2e65]/35 bg-[#FEF1F5]/55 dark:bg-[#ee2e65]/10'
                : 'border-gray-200 dark:border-white/[0.08] bg-gray-50/70 dark:bg-[#181B21]'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#9D113C] dark:text-[#fbc2d4]">
                After · Kontras Terbaca Jelas
              </span>
              <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {contrastFixed ? '7.2 : 1 · WCAG AA PASS' : 'Pratinjau Perbandingan'}
              </span>
            </div>

            <div className="rounded-xl bg-white dark:bg-[#15181E] border border-gray-200 dark:border-white/[0.10] p-6 text-center space-y-4">
              <div className="space-y-1">
                <div className="text-lg font-bold text-[#1C1D21] dark:text-[#F3F4F6]">
                  Welcome back
                </div>
                <p className="text-xs text-[#5A5D67] dark:text-gray-300 leading-relaxed">
                  Can you read this text easily on your phone?
                </p>
              </div>
              <button
                type="button"
                onClick={() => playUiMotionSound('pop')}
                className={`${ACTION_BTN_PRIMARY} w-full max-w-[200px]`}
              >
                <span>Sign in</span>
              </button>
            </div>
          </div>
        </div>
      </UiDocSection>

      {/* ========================================================= */}
      {/* RULE 3 · MAKE TAPS EASY */}
      {/* ========================================================= */}
      <UiDocSection
        id="uir-taps"
        title="Rule 3 of 5 · Make Taps Easy (44pt iOS / 48dp Android)"
        description="Tombol sentuh minimal berukuran 44 × 44px pada iOS dan 48 × 48px pada Android agar mudah ditekan ibu jari tanpa meleset. Kelas .touch-target-44 dan .touch-target-48 otomatis aktif pada perangkat sentuh."
        classesHint=".touch-target-44 (44×44px) | .touch-target-48 (48×48px) | min-w-[44px] min-h-[44px]"
        actions={
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-gray-100 dark:bg-[#1E222B]">
              <button
                type="button"
                onClick={() => {
                  playUiMotionSound('tick');
                  setTapTargetMode('ios-44');
                  setEasyTapFixed(true);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold tabular-nums cursor-pointer ${
                  easyTapFixed && tapTargetMode === 'ios-44'
                    ? 'bg-white dark:bg-[#2E3440] text-gray-900 dark:text-white shadow-2xs'
                    : 'text-gray-600 dark:text-gray-300'
                }`}
              >
                44pt iOS
              </button>
              <button
                type="button"
                onClick={() => {
                  playUiMotionSound('tick');
                  setTapTargetMode('android-48');
                  setEasyTapFixed(true);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold tabular-nums cursor-pointer ${
                  easyTapFixed && tapTargetMode === 'android-48'
                    ? 'bg-white dark:bg-[#2E3440] text-gray-900 dark:text-white shadow-2xs'
                    : 'text-gray-600 dark:text-gray-300'
                }`}
              >
                48dp Android
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                playUiMotionSound('tick');
                setEasyTapFixed((v) => !v);
              }}
              className={`${ACTION_BTN_SECONDARY} h-8 px-3 text-xs ui-btn-no-jump`}
            >
              <span className="ui-btn-layer">{easyTapFixed ? 'Lihat Before (24px)' : 'Aktifkan 44/48px'}</span>
            </button>
          </div>
        }
        codeSnippet={`/* Rule 3: 44pt on iOS, 48dp on Android */
@media (pointer: coarse) {
  .touch-target-44 { min-height: 44px; min-width: 44px; }
  .touch-target-48 { min-height: 48px; min-width: 48px; }
}

<button className="touch-target-44 w-11 h-11 rounded-full grid place-items-center">
  <Plus className="w-4 h-4" />
</button>`}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Before */}
          <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] bg-gray-50/70 dark:bg-[#181B21] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                Before · Terlalu Kecil (24 × 24px)
              </span>
              <span className="text-xs font-mono text-rose-700 dark:text-rose-300 tabular-nums">
                Too small to tap
              </span>
            </div>

            <div className="rounded-xl bg-white dark:bg-[#15181E] border border-gray-200 dark:border-white/[0.08] p-6 flex flex-col items-center gap-4">
              <div className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                Choose an option
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedTapOption('minus')}
                  aria-label="Kurangi (target kecil)"
                  className="w-6 h-6 rounded-md bg-gray-200 dark:bg-white/15 text-gray-700 dark:text-gray-200 flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTapOption('plus')}
                  aria-label="Tambah (target kecil)"
                  className="w-6 h-6 rounded-md bg-[#ee2e65] text-white flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTapOption('clear')}
                  aria-label="Hapus (target kecil)"
                  className="w-6 h-6 rounded-md bg-gray-200 dark:bg-white/15 text-gray-700 dark:text-gray-200 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
              <span className="text-xs text-gray-600 dark:text-gray-400 tabular-nums">
                Hit area: 24 × 24px (rentan salah tekan)
              </span>
            </div>
          </div>

          {/* After */}
          <div className="rounded-xl border border-[#FBC2D4] dark:border-[#ee2e65]/35 bg-[#FEF1F5]/55 dark:bg-[#ee2e65]/10 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#9D113C] dark:text-[#fbc2d4]">
                After · Nyaman untuk Ibu Jari
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                <Hand className="w-3.5 h-3.5" />
                <span>{tapTargetMode === 'ios-44' ? '44 × 44px' : '48 × 48px'}</span>
              </span>
            </div>

            <div className="rounded-xl bg-white dark:bg-[#15181E] border border-[#FBC2D4]/70 dark:border-[#ee2e65]/25 p-6 flex flex-col items-center gap-4">
              <div className="text-xs font-semibold text-gray-900 dark:text-white">
                Choose an option
              </div>
              <div className="flex items-center gap-4">
                {(
                  [
                    { key: 'minus' as const, icon: Minus, label: 'Kurangi' },
                    { key: 'plus' as const, icon: Plus, label: 'Tambah' },
                    { key: 'clear' as const, icon: X, label: 'Tutup' },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = selectedTapOption === item.key;
                  const sizePx = tapTargetMode === 'ios-44' ? 44 : 48;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      aria-label={item.label}
                      onClick={() => {
                        playUiMotionSound('pop');
                        setSelectedTapOption(item.key);
                      }}
                      style={{ width: `${sizePx}px`, height: `${sizePx}px` }}
                      className={`rounded-full flex items-center justify-center ring-2 ring-offset-2 dark:ring-offset-[#15181E] transition-all duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-95 cursor-pointer ${
                        active
                          ? 'bg-[#ee2e65] text-white ring-[#ee2e65]/40 shadow-sm'
                          : 'bg-[#FEF1F5] dark:bg-[#2E3440] text-[#9D113C] dark:text-gray-200 ring-[#FBC2D4]/60 dark:ring-white/[0.14] hover:bg-[#FDE0E9] dark:hover:bg-[#373E4C]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </button>
                  );
                })}
              </div>
              <span className="text-xs text-gray-600 dark:text-gray-300 tabular-nums">
                Aktif: <strong className="text-gray-900 dark:text-white">{selectedTapOption}</strong> ·{' '}
                {tapTargetMode === 'ios-44' ? '44 pt (iOS HIG)' : '48 dp (Material 3)'}
              </span>
            </div>
          </div>
        </div>
      </UiDocSection>

      {/* ========================================================= */}
      {/* RULE 4 · LET TEXT BREATHE */}
      {/* ========================================================= */}
      <UiDocSection
        id="uir-breathe"
        title="Rule 4 of 5 · Let Text Breathe (Line Height ~ 1.5)"
        description="Gunakan tinggi baris sekitar 1.5 untuk paragraf dan teks isi (leading-relaxed / line-height: 1.5) agar mata pembaca mudah berpindah antar baris tanpa merasa sesak."
        classesHint="body { line-height: 1.5 } | leading-[1.5] / leading-relaxed"
        actions={
          <button
            type="button"
            onClick={() => {
              playUiMotionSound('tick');
              setBreatheFixed((v) => !v);
            }}
            className={`${ACTION_BTN_SECONDARY} h-8 px-3 text-xs ui-btn-no-jump`}
          >
            <span className="ui-btn-layer">
              {breatheFixed ? 'Lihat Before (1.0)' : 'Aktifkan Line-Height 1.5'}
            </span>
          </button>
        }
        codeSnippet={`/* Rule 4: Line height around 1.5 for body text */
body {
  line-height: 1.5;
}

<p className="text-sm leading-relaxed text-[#5A5D67] dark:text-gray-300">
  Good text is easy to read. Give every line some space.
</p>`}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="flex items-center gap-3 text-xs text-gray-600 dark:text-gray-300">
              <Eye className="w-4 h-4 text-[#ee2e65] shrink-0" />
              <span>Line height interaktif:</span>
              <input
                type="range"
                min={1.0}
                max={1.8}
                step={0.1}
                value={activeLineHeight}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setBreatheFixed(val > 1.05);
                  setCustomLineHeight(val);
                }}
                className="w-32 accent-[#ee2e65] cursor-pointer"
              />
              <span className="font-mono font-bold text-gray-900 dark:text-white tabular-nums">
                {activeLineHeight.toFixed(1)}
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Before */}
            <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] bg-gray-50/70 dark:bg-[#181B21] p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                  Before · Baris Terjepit
                </span>
                <span className="text-xs font-mono text-rose-700 dark:text-rose-300 tabular-nums">
                  Line height 1.0
                </span>
              </div>
              <div className="rounded-xl bg-white dark:bg-[#15181E] border border-gray-200 dark:border-white/[0.08] p-6">
                <p
                  className="text-sm text-gray-800 dark:text-gray-200 text-center"
                  style={{ lineHeight: 1.0 }}
                >
                  Good text is easy to read. Give every line some space. Your reader will relax and
                  keep reading to the end. Small change, big difference.
                </p>
              </div>
            </div>

            {/* After */}
            <div className="rounded-xl border border-[#FBC2D4] dark:border-[#ee2e65]/35 bg-[#FEF1F5]/55 dark:bg-[#ee2e65]/10 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#9D113C] dark:text-[#fbc2d4]">
                  After · Napas Antar Baris Lega
                </span>
                <span className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  Line height {activeLineHeight.toFixed(1)}
                </span>
              </div>
              <div className="rounded-xl bg-white dark:bg-[#15181E] border border-[#FBC2D4]/70 dark:border-[#ee2e65]/25 p-6">
                <p
                  className="text-sm text-gray-800 dark:text-gray-200 text-center transition-[line-height] duration-200"
                  style={{ lineHeight: activeLineHeight }}
                >
                  Good text is easy to read. Give every line some space. Your reader will relax and
                  keep reading to the end. Small change, big difference.
                </p>
              </div>
            </div>
          </div>
        </div>
      </UiDocSection>

      {/* ========================================================= */}
      {/* RULE 5 · ONE MAIN BUTTON */}
      {/* ========================================================= */}
      <UiDocSection
        id="uir-one-button"
        title="Rule 5 of 5 · One Main Button (Make the Next Step Obvious)"
        description="Jangan tampilkan beberapa tombol utama penuh sekaligus dalam satu grup aksi. Sorot 1 aksi utama dengan warna primer, dan turunkan aksi pendukung menjadi tombol teks atau sekunder."
        classesHint="1× ACTION_BTN_PRIMARY + secondary / text link actions"
        actions={
          <button
            type="button"
            onClick={() => {
              playUiMotionSound('tick');
              setOneMainFixed((v) => !v);
            }}
            className={`${ACTION_BTN_SECONDARY} h-8 px-3 text-xs ui-btn-no-jump`}
          >
            <span className="ui-btn-layer">
              {oneMainFixed ? 'Lihat Before (3 Primary)' : 'Aktifkan 1 Tombol Utama'}
            </span>
          </button>
        }
        codeSnippet={`/* Rule 5: One main button — make the next step obvious */
<div className="flex flex-col items-center gap-2">
  <button className={ACTION_BTN_PRIMARY}>Publish</button>
  <button className="px-4 py-2 text-xs font-medium text-primary-700 hover:underline">
    Share
  </button>
  <button className="px-4 py-2 text-xs font-medium text-primary-700 hover:underline">
    Export
  </button>
</div>`}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Before */}
          <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] bg-gray-50/70 dark:bg-[#181B21] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                Before · 3 Tombol Bersaing
              </span>
              <span className="text-xs font-mono text-rose-700 dark:text-rose-300">
                Which one do I tap?
              </span>
            </div>
            <div className="rounded-xl bg-white dark:bg-[#15181E] border border-gray-200 dark:border-white/[0.08] p-6 text-center space-y-4">
              <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                Your design is ready
              </div>
              <div className="flex flex-col items-center gap-2">
                {['Publish', 'Share', 'Export'].map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => {
                      playUiMotionSound('tick');
                      setLastPrimaryNotice(`${lbl} (saling berebut fokus)`);
                    }}
                    className={`${ACTION_BTN_PRIMARY} w-full max-w-[180px]`}
                  >
                    <span>{lbl}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* After */}
          <div className="rounded-xl border border-[#FBC2D4] dark:border-[#ee2e65]/35 bg-[#FEF1F5]/55 dark:bg-[#ee2e65]/10 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#9D113C] dark:text-[#fbc2d4]">
                After · Satu Langkah Utama Jelas
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                <Sparkles className="w-3.5 h-3.5" />
                <span>One clear action</span>
              </span>
            </div>
            <div className="rounded-xl bg-white dark:bg-[#15181E] border border-[#FBC2D4]/70 dark:border-[#ee2e65]/25 p-6 text-center space-y-4">
              <div className="text-sm font-semibold text-gray-900 dark:text-white">
                Your design is ready
              </div>
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playUiMotionSound('success');
                    setLastPrimaryNotice('Published successfully!');
                  }}
                  className={`${ACTION_BTN_PRIMARY} w-full max-w-[180px]`}
                >
                  <Check className="w-4 h-4" />
                  <span>Publish</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playUiMotionSound('tick');
                    setLastPrimaryNotice('Link copied to share');
                  }}
                  className="touch-target-44 px-4 py-1.5 text-xs font-semibold text-[#9D113C] dark:text-[#fbc2d4] hover:underline cursor-pointer"
                >
                  Share
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playUiMotionSound('tick');
                    setLastPrimaryNotice('Exported to PDF');
                  }}
                  className="touch-target-44 px-4 py-1.5 text-xs font-semibold text-[#9D113C] dark:text-[#fbc2d4] hover:underline cursor-pointer"
                >
                  Export
                </button>
              </div>
              <div className="text-xs text-gray-600 dark:text-gray-300">{lastPrimaryNotice}</div>
            </div>
          </div>
        </div>
      </UiDocSection>
    </UiDocPage>
  );
};
