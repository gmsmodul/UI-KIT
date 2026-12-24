import React, { useState } from 'react';
import { CornerDownRight, RotateCcw } from 'lucide-react';
import { UiDocSection } from './UiDocBlock';
import { playUiMotionSound } from '../../utils/uiMotionSound';
import { ACTION_BTN_PRIMARY, ACTION_BTN_SECONDARY } from '../../constants/buttonStyles';

export interface ConcentricResult {
  rawInner: number;
  halfFloor: number;
  finalInner: number;
  floorApplied: boolean;
}

export function computeConcentricRadius(
  outerRadius: number,
  padding: number,
  borderWidth: number
): ConcentricResult {
  const rawInner = outerRadius - borderWidth - padding;
  const halfFloor = Math.round((outerRadius / 2) * 10) / 10;
  const floorApplied = rawInner < halfFloor;
  const finalInner = floorApplied ? halfFloor : Math.max(0, rawInner);
  return { rawInner, halfFloor, finalInner, floorApplied };
}

const PRESETS = [
  {
    id: 'compact',
    label: 'Compact (12 − 1 − 4 = 7px)',
    outer: 12,
    padding: 4,
    border: 1,
  },
  {
    id: 'standard',
    label: 'Standard Card (16 − 1 − 8 → 8px)',
    outer: 16,
    padding: 8,
    border: 1,
  },
  {
    id: 'spacious',
    label: 'Padding Lebar (24px · Floor ≥ 12px)',
    outer: 24,
    padding: 16,
    border: 1,
  },
] as const;

export const ConcentricRadiusSection: React.FC = () => {
  const [outerRadius, setOuterRadius] = useState<number>(12);
  const [padding, setPadding] = useState<number>(4);
  const [borderWidth, setBorderWidth] = useState<number>(1);

  const calc = computeConcentricRadius(outerRadius, padding, borderWidth);

  const applyPreset = (outer: number, pad: number, border: number) => {
    playUiMotionSound('tick');
    setOuterRadius(outer);
    setPadding(pad);
    setBorderWidth(border);
  };

  return (
    <UiDocSection
      id="border-concentric"
      title="Concentric Border Radius (Card & Elemen di Dalamnya)"
      description="Jangan menyamakan border-radius card dengan tombol atau kotak di dalamnya. Hitung radius dalam secara konsentris agar titik pusat lengkungan sejajar: (1) Radius luar − padding, (2) kurangi ketebalan border, dan (3) jaga agar radius elemen dalam tidak turun di bawah setengah radius card saat padding sangat lebar."
      classesHint=".card-concentric | .card-concentric-inner | max(outer - border - pad, outer / 2)"
      actions={
        <button
          type="button"
          onClick={() => {
            playUiMotionSound('pop');
            setOuterRadius(12);
            setPadding(4);
            setBorderWidth(1);
          }}
          className={`${ACTION_BTN_SECONDARY} h-8 px-3 text-xs`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset (12 − 1 − 4 = 7px)</span>
        </button>
      }
      codeSnippet={`/* Concentric Border Radius (src/index.css) */
.card-concentric {
  --r-outer: ${outerRadius}px;
  --r-border: ${borderWidth}px;
  --r-pad: ${padding}px;
  border-radius: var(--r-outer);
  border-width: var(--r-border);
  padding: var(--r-pad);
}

.card-concentric-inner {
  /* Rule 1 & 2: outer - border - pad | Rule 3: floor >= outer / 2 */
  border-radius: max(
    calc(var(--r-outer) - var(--r-border) - var(--r-pad)),
    calc(var(--r-outer) / 2)
  ); /* Hasil saat ini: ${calc.finalInner}px */
}`}
    >
      <div className="space-y-6">
        {/* Preset & Parameter Controls */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {PRESETS.map((preset) => {
              const active =
                outerRadius === preset.outer &&
                padding === preset.padding &&
                borderWidth === preset.border;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.outer, preset.padding, preset.border)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    active
                      ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-950'
                      : 'bg-gray-100 dark:bg-[#1E222B] text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-2xl border border-gray-200 dark:border-white/[0.10] bg-gray-50/70 dark:bg-[#181B21] p-4">
            {/* Outer radius */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-gray-700 dark:text-gray-300">Radius Luar Card</span>
                <span className="font-mono font-semibold text-[#9D113C] dark:text-[#fbc2d4] tabular-nums">
                  {outerRadius}px
                </span>
              </div>
              <div className="flex gap-1.5">
                {[12, 16, 20, 24].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => {
                      playUiMotionSound('tick');
                      setOuterRadius(v);
                    }}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-semibold tabular-nums cursor-pointer transition-colors ${
                      outerRadius === v
                        ? 'bg-white dark:bg-[#2E3440] text-gray-900 dark:text-white border border-gray-300 dark:border-white/20'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {/* Padding */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-gray-700 dark:text-gray-300">Padding Card</span>
                <span className="font-mono font-semibold text-[#9D113C] dark:text-[#fbc2d4] tabular-nums">
                  {padding}px
                </span>
              </div>
              <div className="flex gap-1.5">
                {[4, 8, 12, 16, 24].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => {
                      playUiMotionSound('tick');
                      setPadding(v);
                    }}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-semibold tabular-nums cursor-pointer transition-colors ${
                      padding === v
                        ? 'bg-white dark:bg-[#2E3440] text-gray-900 dark:text-white border border-gray-300 dark:border-white/20'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {/* Border width */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-gray-700 dark:text-gray-300">Ketebalan Border</span>
                <span className="font-mono font-semibold text-[#9D113C] dark:text-[#fbc2d4] tabular-nums">
                  {borderWidth}px
                </span>
              </div>
              <div className="flex gap-1.5">
                {[0, 1, 2].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => {
                      playUiMotionSound('tick');
                      setBorderWidth(v);
                    }}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-semibold tabular-nums cursor-pointer transition-colors ${
                      borderWidth === v
                        ? 'bg-white dark:bg-[#2E3440] text-gray-900 dark:text-white border border-gray-300 dark:border-white/20'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    {v}px
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Live Concentric Card Showcase (Clean Single Standard — No Before/After Clutter) */}
        <div className="rounded-2xl border border-gray-200 dark:border-white/[0.10] bg-gray-50/70 dark:bg-[#13161D] p-6 sm:p-8">
          <div className="max-w-md mx-auto space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                Pratinjau Concentric Card
              </span>
              <span className="font-mono text-[#9D113C] dark:text-[#fbc2d4] font-semibold">
                {outerRadius} − {borderWidth} − {padding} = {calc.rawInner}px
                {calc.floorApplied ? ` → floor ${calc.finalInner}px` : ''}
              </span>
            </div>

            {/* Outer Card using exact concentric variables */}
            <div
              style={{
                borderRadius: `${outerRadius}px`,
                borderWidth: `${borderWidth}px`,
                padding: `${padding}px`,
              }}
              className="border-gray-300 dark:border-white/20 bg-white dark:bg-[#1A1E27] shadow-layered transition-all duration-200 space-y-2"
            >
              {/* Nested inner media/content box */}
              <div
                style={{ borderRadius: `${calc.finalInner}px` }}
                className="bg-gray-50 dark:bg-[#12151C] border border-gray-200/80 dark:border-white/[0.08] p-4 space-y-1.5 transition-all duration-200"
              >
                <div className="text-[11px] font-mono text-gray-500 dark:text-gray-400 tabular-nums">
                  Card {outerRadius}px · Border {borderWidth}px · Padding {padding}px
                </div>
                <div className="text-sm font-semibold text-gray-900 dark:text-white">
                  Sudut Dalam Terhitung: {calc.finalInner}px
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  {calc.floorApplied
                    ? `Padding lebar membuat hasil mentah (${calc.rawInner}px) di bawah setengah radius card (${calc.halfFloor}px), sehingga dikembalikan ke batas minimum ${calc.finalInner}px.`
                    : `Titik pusat lengkungan card dan tombol sejajar presisi dengan jarak sudut konsisten di keempat sisi.`}
                </p>
              </div>

              {/* Nested concentric buttons */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  style={{ borderRadius: `${calc.finalInner}px` }}
                  className={`${ACTION_BTN_SECONDARY} h-10 justify-center text-xs transition-all duration-200`}
                >
                  Detail ({calc.finalInner}px)
                </button>
                <button
                  type="button"
                  style={{ borderRadius: `${calc.finalInner}px` }}
                  className={`${ACTION_BTN_PRIMARY} h-10 justify-center text-xs transition-all duration-200`}
                >
                  Terapkan ({calc.finalInner}px)
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Concentric Rules Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              step: 'Aturan 1',
              title: 'Samakan titik pusat lengkungan',
              formula: 'R_dalam = R_luar − padding',
              desc: 'Saat padding sempit (mis. 4px pada card 12px), kurangi radius luar dengan padding agar jarak sudut tetap sejajar (12 − 4 = 8px).',
            },
            {
              step: 'Aturan 2',
              title: 'Hitung ketebalan border',
              formula: 'R_dalam = R_luar − border − padding',
              desc: 'Jika card memakai border 1px, kurangi juga ketebalan border tersebut agar lengkungan dalam tetap konsentris (12 − 1 − 4 = 7px).',
            },
            {
              step: 'Aturan 3',
              title: 'Cek batas pengecualian (≥ ½ R_luar)',
              formula: 'max(R_luar − border − pad, R_luar / 2)',
              desc: 'Jika padding card sangat lebar (16–24px), jangan biarkan radius tombol turun di bawah setengah radius card — kembalikan ke radius asli tombol.',
            },
          ].map((rule) => (
            <div
              key={rule.step}
              className="rounded-xl border border-gray-200 dark:border-white/[0.10] bg-white dark:bg-[#171A21] p-4 space-y-2"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-900 dark:text-gray-100">
                <CornerDownRight className="w-3.5 h-3.5 text-[#ee2e65] shrink-0" />
                <span className="text-[#9D113C] dark:text-[#fbc2d4]">{rule.step}</span>
                <span>·</span>
                <span>{rule.title}</span>
              </div>
              <div className="text-[11px] font-mono text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-[#1E222B] rounded-lg px-2.5 py-1.5 tabular-nums">
                {rule.formula}
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{rule.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </UiDocSection>
  );
};
