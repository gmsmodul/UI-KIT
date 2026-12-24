import React, { useState } from 'react';
import {
  Bookmark,
  Bell,
  Share2,
  Copy,
  MoreHorizontal,
  X,
  Eye,
  EyeOff,
  Smartphone,
  Monitor,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { UiDocSection } from './UiDocBlock';
import { IconHitButton, IconHitMode } from '../ui/IconHitButton';
import { playUiMotionSound } from '../../utils/uiMotionSound';

type DemoPlatformMode = Exclude<IconHitMode, 'auto'> | 'cramped-16';

const DEMO_ICONS = [
  { id: 'bookmark', label: 'Simpan', Icon: Bookmark },
  { id: 'bell', label: 'Notifikasi', Icon: Bell },
  { id: 'share', label: 'Bagikan', Icon: Share2 },
  { id: 'copy', label: 'Salin tautan', Icon: Copy },
  { id: 'more', label: 'Opsi lainnya', Icon: MoreHorizontal },
  { id: 'close', label: 'Tutup', Icon: X },
];

const MODE_META: Record<
  DemoPlatformMode,
  {
    label: string;
    hitSpec: string;
    visualSpec: string;
    verdict: string;
    isError?: boolean;
  }
> = {
  'web-24': {
    label: 'Web (Min 24×24px)',
    hitSpec: '24 × 24 CSS px',
    visualSpec: '16 × 16 px',
    verdict: 'Batas minimum kursor web (WCAG 2.2 Target Size AA).',
  },
  'ios-44': {
    label: 'iOS (44×44pt)',
    hitSpec: '44 × 44 pt',
    visualSpec: '16 × 16 px',
    verdict: 'Ikon tetap kecil & rapi, area sentuh jari penuh 44pt.',
  },
  'android-48': {
    label: 'Android (48×48dp)',
    hitSpec: '48 × 48 dp',
    visualSpec: '16 × 16 px',
    verdict: 'Standar Material Touch Target 48dp tanpa membesarkan ikon.',
  },
  'cramped-16': {
    label: 'Salah (16×16px)',
    hitSpec: '16 × 16 px',
    visualSpec: '16 × 16 px',
    verdict: 'Memaksa jari tepat mengenai piksel ikon — rawan salah tekan.',
    isError: true,
  },
};

export const IconHitTargetSection: React.FC = () => {
  const [mode, setMode] = useState<DemoPlatformMode>('ios-44');
  const [showHitZone, setShowHitZone] = useState(true);
  const [lastHit, setLastHit] = useState<string>('Ketuk salah satu ikon kecil di bawah untuk menguji hitbox.');
  const [bookmarked, setBookmarked] = useState(false);

  const meta = MODE_META[mode];

  return (
    <UiDocSection
      id="icon-hit-targets"
      title="Icon Hit Targets (24×24px Web · 44pt / 48dp Phones)"
      description="Ikon kecil tidak boleh menuntut jari yang super presisi. Pertahankan glyph ikon tetap kecil (16px–20px) agar tata letak lega, namun pastikan area klik minimal 24×24 CSS px di web dan 44pt (iOS) atau 48dp (Android) di ponsel menggunakan lapisan hit tak terlihat (::after)."
      classesHint=".icon-hit-target (min 24×24px web, otomatis 44×44pt di pointer: coarse) | .icon-hit-target-48 (48×48dp) | <IconHitButton />"
      codeSnippet={`/* CSS Utility: Ikon tetap kecil (16px), hitbox luas via ::after */
.icon-hit-target {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.icon-hit-target::after {
  content: "";
  position: absolute;
  left: 50%; top: 50%;
  transform: translate(-50%, -50%);
  min-width: 24px; min-height: 24px; /* Web minimum */
}
@media (pointer: coarse) {
  .icon-hit-target::after { min-width: 44px; min-height: 44px; } /* iOS 44pt */
  .icon-hit-target-48::after { min-width: 48px; min-height: 48px; } /* Android 48dp */
}

// Pemakaian React
<IconHitButton label="Simpan" hitMode="auto">
  <Bookmark className="w-4 h-4" />
</IconHitButton>`}
      actions={
        <button
          type="button"
          onClick={() => {
            setShowHitZone((v) => !v);
            playUiMotionSound('tick');
          }}
          className={`touch-target-44 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
            showHitZone
              ? 'bg-[#FEF1F5] dark:bg-[#ee2e65]/20 border-[#ee2e65]/50 text-[#9D113C] dark:text-[#fbc2d4]'
              : 'bg-white dark:bg-[#1E222B] border-[#D1D5DB] dark:border-white/[0.14] text-[#374151] dark:text-gray-200'
          }`}
        >
          {showHitZone ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          <span>{showHitZone ? 'Hitbox: Terlihat' : 'Hitbox: Tersembunyi'}</span>
        </button>
      }
    >
      <div className="space-y-5">
        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-gray-100 dark:bg-[#1E222B] border border-gray-200 dark:border-white/[0.10] text-xs w-fit">
          {(
            [
              { id: 'web-24' as const, icon: Monitor, text: 'Web · 24×24px' },
              { id: 'ios-44' as const, icon: Smartphone, text: 'iOS · 44pt' },
              { id: 'android-48' as const, icon: Smartphone, text: 'Android · 48dp' },
              { id: 'cramped-16' as const, icon: AlertTriangle, text: 'Tanpa Hitbox · 16px' },
            ]
          ).map((item) => {
            const Icon = item.icon;
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMode(item.id);
                  playUiMotionSound('tick');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md font-semibold cursor-pointer transition-colors ${
                  active
                    ? item.id === 'cramped-16'
                      ? 'bg-rose-600 text-white shadow-2xs'
                      : 'bg-white dark:bg-[#2E3440] text-[#9D113C] dark:text-[#fbc2d4] shadow-2xs'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.text}</span>
              </button>
            );
          })}
        </div>

        {/* Interactive Card Toolbar Preview */}
        <div className="max-w-2xl rounded-xl border border-[#D1D5DB] dark:border-white/[0.14] bg-white dark:bg-[#181B21] overflow-hidden">
          <div className="px-5 py-4 bg-[#F9FAFB] dark:bg-[#1E222B] border-b border-[#E5E7EB] dark:border-white/[0.10] flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-gray-900 dark:text-[#F3F4F6]">
                Kartu Ringkasan Modul
              </div>
              <div className="text-xs text-[#525866] dark:text-gray-400 tabular-nums">
                Ikon visual: {meta.visualSpec} · Area sentuh: {meta.hitSpec}
              </div>
            </div>

            {/* Compact visual icons with expanded hit layers */}
            <div
              className={`flex items-center ${
                mode === 'android-48'
                  ? 'gap-8'
                  : mode === 'ios-44'
                  ? 'gap-7'
                  : mode === 'web-24'
                  ? 'gap-4'
                  : 'gap-2.5'
              } transition-all duration-200`}
            >
              {DEMO_ICONS.map(({ id, label, Icon }) => {
                const isSaved = id === 'bookmark' && bookmarked;
                const onHit = () => {
                  if (id === 'bookmark') setBookmarked((v) => !v);
                  setLastHit(`Terkena "${label}" · Visual ${meta.visualSpec} · Hitbox ${meta.hitSpec}`);
                  playUiMotionSound(mode === 'cramped-16' ? 'land' : 'pop');
                };

                if (mode === 'cramped-16') {
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={onHit}
                      aria-label={label}
                      title={`${label} (16×16px — terlalu kecil)`}
                      className={`w-4 h-4 inline-flex items-center justify-center rounded text-gray-600 dark:text-gray-300 hover:text-[#ee2e65] cursor-pointer ${
                        showHitZone ? 'outline outline-1 outline-dashed outline-rose-500 bg-rose-500/10' : ''
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isSaved ? 'fill-[#ee2e65] text-[#ee2e65]' : ''}`} />
                    </button>
                  );
                }

                return (
                  <IconHitButton
                    key={id}
                    hitMode={mode}
                    showHitZone={showHitZone}
                    label={label}
                    onClick={onHit}
                    className="w-4 h-4 rounded text-gray-700 dark:text-gray-200 hover:text-[#ee2e65] dark:hover:text-[#f895b5] transition-colors"
                  >
                    <Icon className={`w-4 h-4 ${isSaved ? 'fill-[#ee2e65] text-[#ee2e65]' : ''}`} />
                  </IconHitButton>
                );
              })}
            </div>
          </div>

          <div className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-[#374151] dark:text-gray-200 font-medium">
              {meta.isError ? (
                <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
              <span>{lastHit}</span>
            </div>
            <span className="text-[#525866] dark:text-gray-400 shrink-0">{meta.verdict}</span>
          </div>
        </div>

        {/* 3-Column Platform Summary */}
        <div className="max-w-2xl grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {[
            {
              title: 'Web (Fine Pointer)',
              spec: 'Min 24 × 24 CSS px',
              note: 'Jaga ikon 16px tetap bersih sambil memberi bantalan klik minimal 24px.',
            },
            {
              title: 'iOS (Touch)',
              spec: '44 × 44 pt',
              note: 'Ukuran glyph tetap 16–20px, namun area sentuh tak terlihat diperluas ke 44pt.',
            },
            {
              title: 'Android (Touch)',
              spec: '48 × 48 dp',
              note: 'Beri ruang antar-ikon cukup agar hitbox 48dp tidak saling tumpang tindih.',
            },
          ].map((rule) => (
            <div
              key={rule.title}
              className="rounded-xl border border-[#E5E7EB] dark:border-white/[0.10] bg-[#F9FAFB] dark:bg-[#1E222B] p-3.5 space-y-1"
            >
              <div className="font-semibold text-gray-900 dark:text-gray-100">{rule.title}</div>
              <div className="font-mono text-[11px] font-semibold text-[#C11448] dark:text-[#f895b5] tabular-nums">
                {rule.spec}
              </div>
              <p className="text-[#525866] dark:text-gray-400 leading-[1.5]">{rule.note}</p>
            </div>
          ))}
        </div>
      </div>
    </UiDocSection>
  );
};
