import React, { useState } from 'react';
import { Layers, RotateCcw } from 'lucide-react';
import { UiDocSection } from './UiDocBlock';
import { playUiMotionSound } from '../../utils/uiMotionSound';
import { ACTION_BTN_SECONDARY } from '../../constants/buttonStyles';

type ElevationTier = 'sm' | 'md' | 'lg';

const LAYER_SPECS: Record<
  ElevationTier,
  {
    label: string;
    tight: string;
    medium: string;
    wide: string;
  }
> = {
  sm: {
    label: 'Card Rest',
    tight: '0 1px 2px',
    medium: '0 4px 10px',
    wide: '0 12px 28px',
  },
  md: {
    label: 'Card Hover',
    tight: '0 2px 4px',
    medium: '0 8px 18px',
    wide: '0 20px 44px',
  },
  lg: {
    label: 'Popover / Modal',
    tight: '0 2px 4px',
    medium: '0 10px 24px',
    wide: '0 26px 56px',
  },
};

export const ShadowRulesSection: React.FC = () => {
  const [tier, setTier] = useState<ElevationTier>('sm');
  const [alphaPct, setAlphaPct] = useState<4 | 6 | 8 | 12>(6);
  const [layers, setLayers] = useState({ tight: true, medium: true, wide: true });

  const spec = LAYER_SPECS[tier];
  const alpha = (alphaPct / 100).toFixed(2);

  const activeLayers: string[] = [];
  if (layers.tight) activeLayers.push(`${spec.tight} rgba(0, 0, 0, ${alpha})`);
  if (layers.medium) activeLayers.push(`${spec.medium} rgba(0, 0, 0, ${alpha})`);
  if (layers.wide) activeLayers.push(`${spec.wide} rgba(0, 0, 0, ${alpha})`);

  const computedShadow = activeLayers.length > 0 ? activeLayers.join(', ') : 'none';
  const enabledCount = [layers.tight, layers.medium, layers.wide].filter(Boolean).length;

  const toggleLayer = (key: 'tight' | 'medium' | 'wide') => {
    playUiMotionSound('tick');
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const resetRecommended = () => {
    playUiMotionSound('pop');
    setTier('sm');
    setAlphaPct(6);
    setLayers({ tight: true, medium: true, wide: true });
  };

  return (
    <UiDocSection
      id="shadow-three-layer"
      title="3-Layer Stacked Shadow (Tight + Medium + Wide Soft · ~6% Black)"
      description="Satu bayangan berat membuat kartu terlihat menempel, sedangkan blur berlebih membuatnya tampak kotor. Tumpuk 3 lapisan bayangan tipis (rapat, sedang, dan lebar lembut) masing-masing sekitar 6% hitam agar elevasi terasa natural."
      classesHint=".shadow-layered | .shadow-layered-hover | .shadow-layered-float | .shadow-layered-top"
      actions={
        <button
          type="button"
          onClick={resetRecommended}
          className={`${ACTION_BTN_SECONDARY} h-8 px-3 text-xs`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset 6% (3 Layer)</span>
        </button>
      }
      codeSnippet={`/* 3-Layer Stacked Shadow: Tight + Medium + Wide Soft (~6% black each) */
.shadow-layered {
  box-shadow:
    0 1px 2px rgba(0, 0, 0, 0.06),   /* 1. Tight contact */
    0 4px 10px rgba(0, 0, 0, 0.06),  /* 2. Medium lift */
    0 12px 28px rgba(0, 0, 0, 0.06); /* 3. Wide soft ambient */
}

/* Hover / Popover Float */
<div className="rounded-xl bg-white shadow-layered shadow-layered-hover p-6">
  Kartu dengan 3 lapisan bayangan natural
</div>`}
    >
      <div className="space-y-6">
        {/* Controls Row: Elevation Tier + Faint Opacity */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-gray-100 dark:bg-[#1E222B]">
            {(['sm', 'md', 'lg'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  playUiMotionSound('tick');
                  setTier(t);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  tier === t
                    ? 'bg-white dark:bg-[#2E3440] text-gray-900 dark:text-white shadow-2xs'
                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {LAYER_SPECS[t].label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-gray-600 dark:text-gray-400">Opasitas tiap layer:</span>
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-gray-100 dark:bg-[#1E222B]">
              {([4, 6, 8, 12] as const).map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => {
                    playUiMotionSound('tick');
                    setAlphaPct(pct);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold tabular-nums transition-colors cursor-pointer ${
                    alphaPct === pct
                      ? 'bg-white dark:bg-[#2E3440] text-[#9D113C] dark:text-[#fbc2d4] shadow-2xs'
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 3-Layer Shadow Preview Stage (Light Surface Preserved for Accurate Shadow Contrast) */}
        <div
          data-dark-preserve="true"
          className="rounded-2xl bg-[#F5F6FA] border border-gray-200 p-6 sm:p-8"
        >
          <div className="max-w-xl mx-auto space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#9D113C]">
                3 Lapisan Bayangan Tipis ({enabledCount} aktif)
              </span>
              <span className="font-mono text-emerald-700 font-semibold tabular-nums">
                {enabledCount} layer · {alphaPct}% each
              </span>
            </div>

            <div
              style={{ boxShadow: computedShadow }}
              className="rounded-2xl bg-white border border-gray-200/60 p-6 space-y-2 transition-shadow duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
            >
              <div className="text-xs text-gray-500">Ringkasan Modul · Batch 24</div>
              <div className="text-base font-semibold text-gray-900">
                Tumpukan 3 Lapisan (~{alphaPct}%)
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                Lapisan rapat mengunci tepi kartu, lapisan sedang memberi elevasi, dan lapisan lebar lembut menciptakan kedalaman bersih.
              </p>
              <div className="pt-2 text-[11px] font-mono text-gray-500 tabular-nums">
                {enabledCount === 0 ? 'none' : `${spec.tight} · ${spec.medium} · ${spec.wide}`}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive 3-Layer Stack Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(
            [
              {
                key: 'tight' as const,
                num: 'Layer 1',
                title: 'Tight (Kontak Tepi)',
                value: `${spec.tight} rgba(0, 0, 0, ${alpha})`,
                desc: 'Menjaga batas bawah kartu tetap tajam agar tidak terasa melayang kabur.',
              },
              {
                key: 'medium' as const,
                num: 'Layer 2',
                title: 'Medium (Elevasi Utama)',
                value: `${spec.medium} rgba(0, 0, 0, ${alpha})`,
                desc: 'Membentuk transisi ketinggian antara permukaan kartu dan kanvas.',
              },
              {
                key: 'wide' as const,
                num: 'Layer 3',
                title: 'Wide Soft (Ambient Lembut)',
                value: `${spec.wide} rgba(0, 0, 0, ${alpha})`,
                desc: 'Menyebarkan bayangan halus nan luas tanpa kesan abu-abu kotor.',
              },
            ] as const
          ).map((item) => {
            const active = layers[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => toggleLayer(item.key)}
                aria-pressed={active}
                className={`text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer space-y-2 ${
                  active
                    ? 'border-[#FBC2D4] dark:border-[#ee2e65]/40 bg-[#FEF1F5]/70 dark:bg-[#ee2e65]/12'
                    : 'border-gray-200 dark:border-white/[0.10] bg-gray-50/70 dark:bg-[#181B21]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-gray-900 dark:text-gray-100">
                    <Layers className="w-3.5 h-3.5 text-[#ee2e65]" />
                    <span>{item.num} · {item.title}</span>
                  </span>
                  <span
                    className={`text-[11px] font-semibold ${
                      active
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    {active ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  {item.desc}
                </p>
                <div className="text-[11px] font-mono text-gray-700 dark:text-gray-300 tabular-nums">
                  {item.value}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </UiDocSection>
  );
};
