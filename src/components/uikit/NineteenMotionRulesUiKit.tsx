import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Play,
  ChevronLeft,
  ChevronRight,
  Check,
  Bell,
  Send,
  Search,
  Sparkles,
} from 'lucide-react';
import { UiDocSection } from './UiDocBlock';
import {
  NINETEEN_ANIMATION_RULES,
  MOTION_EASE,
  getCappedStaggerDelaySec,
  type AnimationRuleCategory,
  type UiAnimationRuleSpec,
} from '../../utils/motionRules';
import { playUiMotionSound } from '../../utils/uiMotionSound';
import { ACTION_BTN_PRIMARY, ACTION_BTN_SECONDARY } from '../../constants/buttonStyles';

type FilterTab = 'all' | AnimationRuleCategory;

const FILTER_TABS: { id: FilterTab; label: string; count: number }[] = [
  { id: 'all', label: 'Semua', count: 19 },
  { id: 'hci', label: 'HCI & Timing', count: 3 },
  { id: 'disney', label: 'Disney 9', count: 9 },
  { id: 'craft', label: 'Modern Craft', count: 7 },
];

const MINI_ROWS = ['Modul 01 · Keselamatan', 'Modul 02 · Evaluasi', 'Modul 03 · Simulasi', 'Modul 04 · Laporan', 'Modul 05 · Arsip'];
const NAV_TABS = ['Ringkasan', 'Peserta', 'Nilai'];

interface LiveRuleStageProps {
  rule: UiAnimationRuleSpec;
  seq: number;
  toggled: boolean;
  onToggle: () => void;
}

const LiveRuleStage: React.FC<LiveRuleStageProps> = ({ rule, seq, toggled, onToggle }) => {
  // Specific stateful helpers for interactive demos
  const [dohertySlowBusy, setDohertySlowBusy] = useState(false);
  const [dohertySlowDone, setDohertySlowDone] = useState(false);
  const [dohertyFastDone, setDohertyFastDone] = useState(false);
  const [freqStep, setFreqStep] = useState(0);
  const [dirTab, setDirTab] = useState(0);
  const [prevDirTab, setPrevDirTab] = useState(0);

  // Reset internal demo states when switching rule or replaying
  useEffect(() => {
    setDohertySlowBusy(false);
    setDohertySlowDone(false);
    setDohertyFastDone(false);
    setFreqStep(0);
    setDirTab(0);
    setPrevDirTab(0);
  }, [rule.slug, seq]);

  const triggerDoherty = () => {
    playUiMotionSound('pop');
    // Without rule: 950ms dead wait
    setDohertySlowDone(false);
    setDohertySlowBusy(true);
    window.setTimeout(() => {
      setDohertySlowBusy(false);
      setDohertySlowDone(true);
    }, 950);

    // With rule: optimistic instant visual feedback inside 180ms (< 400ms Doherty threshold)
    setDohertyFastDone(false);
    window.setTimeout(() => {
      setDohertyFastDone(true);
    }, 140);
  };

  const renderPair = (withRule: boolean) => {
    switch (rule.slug) {
      /* 1. DOHERTY THRESHOLD (< 400ms) */
      case 'doherty-threshold': {
        const done = withRule ? dohertyFastDone : dohertySlowDone;
        const busy = !withRule && dohertySlowBusy;
        return (
          <div className="flex flex-col items-center justify-center gap-4 min-h-[144px]">
            <button
              type="button"
              onClick={triggerDoherty}
              className="px-4 h-10 rounded-xl bg-[#ee2e65] hover:bg-[#d82256] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer transition-transform active:scale-95"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{done ? 'Tersimpan!' : busy ? 'Menunggu 950ms...' : 'Klik Simpan'}</span>
            </button>
            <div className="h-6 flex items-center text-xs tabular-nums">
              {done ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
                  <Check className="w-3.5 h-3.5" />
                  <span>{withRule ? 'Terkonfirmasi dalam 140ms (dalam flow)' : 'Baru selesai setelah 950ms'}</span>
                </span>
              ) : (
                <span className="text-gray-500 dark:text-gray-400">
                  {busy ? 'Layar terasa tersendat...' : 'Tekan tombol untuk rasakan bedanya'}
                </span>
              )}
            </div>
          </div>
        );
      }

      /* 2. TIMING WINDOW (100-500ms) */
      case 'timing-window':
        return (
          <div className="flex flex-col items-center justify-center gap-4 min-h-[144px]">
            <motion.div
              key={`${seq}-${toggled}-${withRule}`}
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                duration: withRule ? 0.24 : 1.05,
                ease: MOTION_EASE.out,
              }}
              className="w-full max-w-[230px] rounded-xl bg-white dark:bg-[#1B1E24] border border-gray-200 dark:border-white/[0.12] p-4 shadow-layered space-y-1.5"
            >
              <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                Kartu Notifikasi Baru
              </div>
              <div className="text-[11px] font-mono text-gray-500 dark:text-gray-400 tabular-nums">
                Durasi: {withRule ? '240ms (NN/g sweet spot)' : '1050ms (terlalu lamban)'}
              </div>
            </motion.div>
          </div>
        );

      /* 3. FREQUENCY RULE (100x/DAY = 0ms) */
      case 'frequency-rule': {
        const items = ['Grid', 'Spacing', 'Shadow', 'Buttons'];
        const activeLabel = items[freqStep % items.length];
        return (
          <div className="flex flex-col items-center justify-center gap-3 min-h-[144px]">
            <div className="flex items-center gap-2">
              {items.map((lbl, idx) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => {
                    playUiMotionSound('tick');
                    setFreqStep(idx);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                    freqStep % items.length === idx
                      ? 'bg-[#ee2e65] text-white'
                      : 'bg-gray-100 dark:bg-[#1E222B] text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <div className="w-full max-w-[240px] rounded-xl bg-white dark:bg-[#1B1E24] border border-gray-200 dark:border-white/[0.10] px-3 py-2.5 flex items-center gap-2 text-xs">
              <Search className="w-3.5 h-3.5 text-gray-500 shrink-0" />
              {withRule ? (
                <span className="font-semibold text-gray-900 dark:text-gray-100">
                  Hasil instan: {activeLabel} (0ms)
                </span>
              ) : (
                <motion.span
                  key={`slow-freq-${freqStep}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.34, ease: MOTION_EASE.out }}
                  className="font-semibold text-gray-900 dark:text-gray-100"
                >
                  Animasi 340ms: {activeLabel}
                </motion.span>
              )}
            </div>
          </div>
        );
      }

      /* 4. SQUASH & STRETCH */
      case 'squash-stretch':
        return (
          <div className="flex flex-col items-center justify-center gap-3 min-h-[144px]">
            {withRule ? (
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scaleX: 1.04, scaleY: 0.93 }}
                transition={{ type: 'spring', stiffness: 520, damping: 24 }}
                onClick={() => playUiMotionSound('pop')}
                className="px-6 h-12 rounded-xl bg-[#ee2e65] text-white text-xs font-semibold cursor-pointer shadow-layered"
              >
                Tekan & Tahan (Squash)
              </motion.button>
            ) : (
              <button
                type="button"
                onClick={() => playUiMotionSound('tick')}
                className="px-6 h-12 rounded-xl bg-[#ee2e65] text-white text-xs font-semibold cursor-pointer"
              >
                Tekan & Tahan (Kaku)
              </button>
            )}
            <span className="text-[11px] text-gray-500 dark:text-gray-400">
              {withRule ? 'Kompresi taktil + pantulan spring' : 'Tidak ada respons bobot saat ditekan'}
            </span>
          </div>
        );

      /* 5. ANTICIPATION */
      case 'anticipation':
        return (
          <div className="flex flex-col items-center justify-center gap-4 min-h-[144px]">
            <div className="w-full max-w-[240px] h-14 rounded-xl bg-gray-100 dark:bg-[#1E222B] px-3 flex items-center overflow-hidden">
              <motion.div
                key={`ant-${seq}-${toggled}-${withRule}`}
                initial={{ x: 0 }}
                animate={
                  toggled
                    ? withRule
                      ? { x: [0, -10, 148] }
                      : { x: 148 }
                    : { x: 0 }
                }
                transition={
                  withRule
                    ? { duration: 0.42, times: [0, 0.25, 1], ease: MOTION_EASE.out }
                    : { duration: 0.24, ease: 'linear' }
                }
                className="w-10 h-10 rounded-xl bg-[#ee2e65] text-white flex items-center justify-center shadow-layered shrink-0"
              >
                <Send className="w-4 h-4" />
              </motion.div>
            </div>
            <span className="text-[11px] text-gray-500 dark:text-gray-400">
              {withRule ? 'Mundur halus -10px lalu meluncur' : 'Langsung bergeser tanpa ancang-ancang'}
            </span>
          </div>
        );

      /* 6. STAGING */
      case 'staging':
        return (
          <div className="relative h-[144px] rounded-xl bg-gray-100 dark:bg-[#1E222B] p-3 overflow-hidden flex items-center justify-center">
            <div className="grid grid-cols-3 gap-2 w-full opacity-80">
              <div className="h-24 rounded-lg bg-white dark:bg-[#15181E] border border-gray-200 dark:border-white/[0.08]" />
              <div className="h-24 rounded-lg bg-white dark:bg-[#15181E] border border-gray-200 dark:border-white/[0.08]" />
              <div className="h-24 rounded-lg bg-white dark:bg-[#15181E] border border-gray-200 dark:border-white/[0.08]" />
            </div>
            {toggled && (
              <>
                {withRule && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 bg-gray-950/35 backdrop-blur-[1.5px]"
                  />
                )}
                <motion.div
                  initial={withRule ? { opacity: 0, scale: 0.94, y: 6 } : false}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: MOTION_EASE.out }}
                  className="relative z-10 w-44 rounded-xl bg-white dark:bg-[#252A34] border border-gray-200 dark:border-white/[0.14] p-3 shadow-layered-float text-center space-y-1"
                >
                  <div className="text-xs font-semibold text-gray-900 dark:text-white">Konfirmasi Aksi</div>
                  <div className="text-[11px] text-gray-500 dark:text-gray-300">
                    {withRule ? 'Fokus tunggal jelas' : 'Menyatu dengan latar'}
                  </div>
                </motion.div>
              </>
            )}
          </div>
        );

      /* 7. FOLLOW THROUGH & OVERLAP */
      case 'follow-through':
        return (
          <div className="flex items-center justify-center min-h-[144px]">
            <motion.div
              key={`ft-${seq}-${toggled}-${withRule}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: MOTION_EASE.out }}
              className="w-full max-w-[240px] rounded-xl bg-white dark:bg-[#1B1E24] border border-gray-200 dark:border-white/[0.12] p-4 shadow-layered space-y-2"
            >
              <motion.div
                initial={withRule ? { opacity: 0, y: 10 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: withRule ? 0.05 : 0, ease: MOTION_EASE.out }}
                className="text-xs font-semibold text-gray-900 dark:text-gray-100"
              >
                Laporan Mingguan
              </motion.div>
              <motion.div
                initial={withRule ? { opacity: 0, y: 10 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: withRule ? 0.1 : 0, ease: MOTION_EASE.out }}
                className="text-xl font-bold text-[#ee2e65] tabular-nums"
              >
                96.4%
              </motion.div>
              <motion.div
                initial={withRule ? { opacity: 0, y: 8 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: withRule ? 0.14 : 0, ease: MOTION_EASE.out }}
                className="text-[11px] text-gray-500 dark:text-gray-400"
              >
                {withRule ? 'Isi menyusul +50ms setelah kartu' : 'Semua membeku serentak'}
              </motion.div>
            </motion.div>
          </div>
        );

      /* 8. SLOW IN & SLOW OUT */
      case 'slow-in-slow-out':
        return (
          <div className="flex flex-col items-center justify-center gap-3 min-h-[144px]">
            <div className="w-full max-w-[240px] h-12 rounded-xl bg-gray-100 dark:bg-[#1E222B] px-2 flex items-center">
              <motion.div
                animate={{ x: toggled ? 176 : 0 }}
                transition={{
                  duration: 0.38,
                  ease: withRule ? MOTION_EASE.out : 'linear',
                }}
                className="w-8 h-8 rounded-lg bg-[#ee2e65] shadow-layered"
              />
            </div>
            <span className="text-[11px] font-mono text-gray-500 dark:text-gray-400">
              {withRule ? 'cubic-bezier(0.23, 1, 0.32, 1)' : 'linear (berhenti mendadak)'}
            </span>
          </div>
        );

      /* 9. ARCS */
      case 'arcs':
        return (
          <div className="flex flex-col items-center justify-center gap-2 min-h-[144px]">
            <div className="relative w-full max-w-[240px] h-24 rounded-xl bg-gray-100 dark:bg-[#1E222B] p-3 overflow-hidden">
              <motion.div
                key={`arc-${seq}-${toggled}-${withRule}`}
                initial={{ x: 0, y: 44 }}
                animate={
                  toggled
                    ? withRule
                      ? { x: 174, y: [44, -4, 4] }
                      : { x: 174, y: 4 }
                    : { x: 0, y: 44 }
                }
                transition={{
                  x: { duration: 0.38, ease: 'linear' },
                  y: { duration: 0.38, ease: withRule ? MOTION_EASE.out : 'linear' },
                }}
                className="w-8 h-8 rounded-full bg-[#ee2e65] text-white flex items-center justify-center shadow-layered"
              >
                <Sparkles className="w-4 h-4" />
              </motion.div>
              <div className="absolute right-3 top-3 text-[10px] font-mono text-gray-500 dark:text-gray-400">
                Target
              </div>
            </div>
            <span className="text-[11px] text-gray-500 dark:text-gray-400">
              {withRule ? 'Lintasan lengkung parabola' : 'Garis lurus diagonal kaku'}
            </span>
          </div>
        );

      /* 10. SECONDARY ACTION */
      case 'secondary-action':
        return (
          <div className="flex flex-col items-center justify-center gap-3 min-h-[144px]">
            <button
              type="button"
              onClick={onToggle}
              className="relative px-4 h-11 rounded-xl border border-gray-300 dark:border-white/[0.14] bg-white dark:bg-[#1B1E24] inline-flex items-center gap-2 text-xs font-semibold text-gray-900 dark:text-gray-100 cursor-pointer"
            >
              <motion.span
                key={`bell-${toggled}-${seq}`}
                animate={
                  withRule && toggled
                    ? { rotate: [0, -18, 16, -10, 6, 0], scale: [1, 1.12, 1] }
                    : { rotate: 0, scale: 1 }
                }
                transition={{ duration: 0.42, ease: MOTION_EASE.out }}
                className="inline-flex"
              >
                <Bell className={`w-4 h-4 ${toggled ? 'text-[#ee2e65]' : 'text-gray-500'}`} />
              </motion.span>
              <span>{toggled ? 'Pengingat Aktif' : 'Aktifkan Pengingat'}</span>
            </button>
            <span className="text-[11px] text-gray-500 dark:text-gray-400">
              {withRule ? 'Ikon lonceng bergoyang memperkuat aksi' : 'Hanya ganti warna teks tanpa gestur'}
            </span>
          </div>
        );

      /* 11. TIMING & WEIGHT */
      case 'timing-weight':
        return (
          <div className="flex items-center justify-center gap-4 min-h-[144px]">
            <motion.div
              key={`tw-tip-${seq}-${toggled}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: withRule ? 0.13 : 0.34, ease: MOTION_EASE.out }}
              className="px-3 py-1.5 rounded-lg bg-gray-900 dark:bg-[#2E3440] text-white text-[11px] font-medium tabular-nums"
            >
              Tooltip · {withRule ? '130ms' : '340ms'}
            </motion.div>
            <motion.div
              key={`tw-panel-${seq}-${toggled}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: withRule ? 0.3 : 0.34, ease: MOTION_EASE.out }}
              className="px-4 py-4 rounded-xl bg-white dark:bg-[#1B1E24] border border-gray-200 dark:border-white/[0.12] shadow-layered text-xs font-semibold text-gray-900 dark:text-gray-100 tabular-nums"
            >
              Drawer · {withRule ? '300ms' : '340ms'}
            </motion.div>
          </div>
        );

      /* 12. SUBTLE EXAGGERATION (MICRO OVERSHOOT) */
      case 'exaggeration':
        return (
          <div className="flex flex-col items-center justify-center gap-3 min-h-[144px]">
            <button
              type="button"
              onClick={onToggle}
              aria-label="Toggle switch"
              className={`w-14 h-8 rounded-full p-1 transition-colors cursor-pointer ${
                toggled ? 'bg-[#ee2e65]' : 'bg-gray-300 dark:bg-[#2E3440]'
              }`}
            >
              <motion.div
                animate={{ x: toggled ? 24 : 0 }}
                transition={
                  withRule
                    ? { type: 'spring', stiffness: 460, damping: 18 }
                    : { duration: 0.2, ease: 'linear' }
                }
                className="w-6 h-6 rounded-full bg-white shadow-sm"
              />
            </button>
            <span className="text-[11px] text-gray-500 dark:text-gray-400">
              {withRule ? 'Micro-overshoot spring yang renyah' : 'Berhenti datar tanpa elastisitas'}
            </span>
          </div>
        );

      /* 13. INTERRUPTIBLE MOTION */
      case 'interruptible':
        return (
          <div className="flex flex-col items-center justify-center gap-3 min-h-[144px]">
            <div className="w-full max-w-[240px] h-12 rounded-xl bg-gray-100 dark:bg-[#1E222B] px-2 flex items-center">
              <motion.div
                key={withRule ? 'stable-spring' : `reset-${toggled}`}
                animate={{ x: toggled ? 176 : 0 }}
                transition={
                  withRule
                    ? { type: 'spring', stiffness: 260, damping: 24 }
                    : { duration: 0.45, ease: 'linear' }
                }
                className="w-8 h-8 rounded-lg bg-[#ee2e65] shadow-layered"
              />
            </div>
            <span className="text-[11px] text-gray-500 dark:text-gray-400">
              {withRule ? 'Klik cepat berulang: berbalik mulus' : 'Klik cepat: melompat reset'}
            </span>
          </div>
        );

      /* 14. ORIGIN-AWARE CONTINUITY */
      case 'origin-aware':
        return (
          <div className="flex flex-col items-end justify-start gap-2 min-h-[144px] w-full max-w-[240px] mx-auto pt-2">
            <button
              type="button"
              onClick={onToggle}
              className="px-3 py-1.5 rounded-lg bg-[#ee2e65] text-white text-xs font-semibold cursor-pointer"
            >
              Menu ▾
            </button>
            <AnimatePresence>
              {toggled && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.86 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.12 } }}
                  transition={{ duration: 0.2, ease: MOTION_EASE.out }}
                  style={{ transformOrigin: withRule ? 'top right' : 'center center' }}
                  className="w-44 rounded-xl bg-white dark:bg-[#252A34] border border-gray-200 dark:border-white/[0.14] p-2.5 shadow-layered-float text-xs space-y-1 text-gray-700 dark:text-gray-200"
                >
                  <div>Edit Profil</div>
                  <div>Pengaturan Tema</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );

      /* 15. EXIT FASTER THAN ENTER */
      case 'faster-exit':
        return (
          <div className="flex flex-col items-center justify-center gap-3 min-h-[144px]">
            <AnimatePresence mode="wait">
              {toggled ? (
                <motion.div
                  key="fe-card"
                  initial={{ opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.24, ease: MOTION_EASE.out } }}
                  exit={{
                    opacity: 0,
                    y: -6,
                    scale: 0.96,
                    transition: { duration: withRule ? 0.12 : 0.42, ease: MOTION_EASE.out },
                  }}
                  className="px-4 py-3 rounded-xl bg-white dark:bg-[#1B1E24] border border-gray-200 dark:border-white/[0.12] shadow-layered text-xs font-semibold text-gray-900 dark:text-gray-100 tabular-nums"
                >
                  Exit: {withRule ? '120ms (2× lebih cepat)' : '420ms (lambat saat tutup)'}
                </motion.div>
              ) : (
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Klik Putar / Toggle untuk buka &amp; tutup
                </span>
              )}
            </AnimatePresence>
          </div>
        );

      /* 16. CAPPED STAGGER (40ms / 300ms CAP & UNIFIED EXIT) */
      case 'capped-stagger':
        return (
          <div className="min-h-[144px] flex flex-col justify-center gap-1.5 w-full max-w-[240px] mx-auto">
            <AnimatePresence>
              {toggled &&
                MINI_ROWS.map((row, idx) => (
                  <motion.div
                    key={row}
                    initial={withRule ? { opacity: 0, y: 8 } : { opacity: 1, y: 0 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      transition: {
                        duration: 0.18,
                        delay: withRule ? getCappedStaggerDelaySec(idx, MINI_ROWS.length, 40, 300) : 0,
                        ease: MOTION_EASE.out,
                      },
                    }}
                    exit={{
                      opacity: 0,
                      y: -4,
                      transition: {
                        duration: withRule ? 0.12 : 0.18,
                        delay: withRule ? 0 : idx * 0.06,
                        ease: MOTION_EASE.out,
                      },
                    }}
                    className="px-3 py-1 rounded-lg bg-white dark:bg-[#1B1E24] border border-gray-200 dark:border-white/[0.10] text-[11px] font-medium text-gray-800 dark:text-gray-200"
                  >
                    {row}
                  </motion.div>
                ))}
            </AnimatePresence>
          </div>
        );

      /* 17. PURPOSEFUL DIRECTIONALITY */
      case 'directional-nav': {
        const direction = dirTab >= prevDirTab ? 1 : -1;
        return (
          <div className="flex flex-col items-center justify-center gap-3 min-h-[144px] w-full max-w-[240px] mx-auto">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-gray-100 dark:bg-[#1E222B]">
              {NAV_TABS.map((tab, i) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    playUiMotionSound('tick');
                    setPrevDirTab(dirTab);
                    setDirTab(i);
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    dirTab === i
                      ? 'bg-white dark:bg-[#2E3440] text-gray-900 dark:text-white shadow-2xs'
                      : 'text-gray-600 dark:text-gray-300'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="w-full h-14 relative overflow-hidden rounded-xl bg-white dark:bg-[#1B1E24] border border-gray-200 dark:border-white/[0.10] flex items-center justify-center">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={`dir-${dirTab}`}
                  initial={{ opacity: 0, x: withRule ? direction * 28 : 28 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: withRule ? direction * -20 : -20 }}
                  transition={{ duration: 0.2, ease: MOTION_EASE.out }}
                  className="text-xs font-semibold text-gray-900 dark:text-gray-100"
                >
                  Halaman: {NAV_TABS[dirTab]}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        );
      }

      /* 18. COMPOSITOR-ONLY GPU */
      case 'compositor-only':
        return (
          <div className="flex flex-col items-center justify-center gap-3 min-h-[144px]">
            <div className="w-full max-w-[240px] h-12 rounded-xl bg-gray-100 dark:bg-[#1E222B] px-2 flex items-center overflow-hidden">
              {withRule ? (
                <div
                  style={{
                    transform: toggled ? 'translate3d(172px, 0, 0)' : 'translate3d(0, 0, 0)',
                    transition: 'transform 220ms cubic-bezier(0.23, 1, 0.32, 1)',
                  }}
                  className="w-8 h-8 rounded-lg bg-emerald-600 shadow-layered"
                />
              ) : (
                <div
                  style={{
                    marginLeft: toggled ? '172px' : '0px',
                    transition: 'margin-left 220ms ease',
                  }}
                  className="w-8 h-8 rounded-lg bg-rose-500"
                />
              )}
            </div>
            <span className="text-[11px] font-mono text-gray-500 dark:text-gray-400">
              {withRule ? 'transform: translate3d (GPU 60fps)' : 'margin-left (memicu layout reflow)'}
            </span>
          </div>
        );

      /* 19. REDUCED MOTION RESPECT */
      case 'reduced-motion':
      default:
        return (
          <div className="flex items-center justify-center min-h-[144px]">
            <motion.div
              key={`rm-${seq}-${toggled}-${withRule}`}
              initial={withRule ? { opacity: 0 } : { opacity: 0, y: 28, scale: 0.85, rotate: -4 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
              transition={
                withRule
                  ? { duration: 0.14, ease: 'easeOut' }
                  : { type: 'spring', stiffness: 320, damping: 18 }
              }
              className="px-4 py-3 rounded-xl bg-white dark:bg-[#1B1E24] border border-gray-200 dark:border-white/[0.12] shadow-layered text-xs font-semibold text-gray-900 dark:text-gray-100"
            >
              {withRule ? 'Cross-fade 140ms (nyaman)' : 'Slide + scale + rotate penuh'}
            </motion.div>
          </div>
        );
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* WITHOUT RULE */}
      <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] bg-gray-50/70 dark:bg-[#181B21] p-4 space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-rose-700 dark:text-rose-300">Tanpa Aturan</span>
          <span className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
            {rule.withoutLabel}
          </span>
        </div>
        {renderPair(false)}
      </div>

      {/* WITH RULE */}
      <div className="rounded-xl border border-[#FBC2D4] dark:border-[#ee2e65]/35 bg-[#FEF1F5]/55 dark:bg-[#ee2e65]/10 p-4 space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#9D113C] dark:text-[#fbc2d4]">Dengan Aturan #{rule.id}</span>
          <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium truncate">
            {rule.withLabel}
          </span>
        </div>
        {renderPair(true)}
      </div>
    </div>
  );
};

export const NineteenMotionRulesUiKit: React.FC = () => {
  const [filter, setFilter] = useState<FilterTab>('all');
  const [selectedId, setSelectedId] = useState<number>(1);
  const [seq, setSeq] = useState(1);
  const [toggled, setToggled] = useState(true);

  const visibleRules =
    filter === 'all'
      ? NINETEEN_ANIMATION_RULES
      : NINETEEN_ANIMATION_RULES.filter((r) => r.category === filter);

  const activeRule =
    NINETEEN_ANIMATION_RULES.find((r) => r.id === selectedId) || NINETEEN_ANIMATION_RULES[0];

  const activeIndex = visibleRules.findIndex((r) => r.id === activeRule.id);

  const stepRule = (delta: number) => {
    if (visibleRules.length === 0) return;
    playUiMotionSound('tick');
    const nextIdx = (activeIndex + delta + visibleRules.length) % visibleRules.length;
    setSelectedId(visibleRules[nextIdx].id);
    setToggled(true);
    setSeq((s) => s + 1);
  };

  const replayStage = () => {
    playUiMotionSound('pop');
    setToggled((prev) => !prev);
    setSeq((s) => s + 1);
  };

  return (
    <UiDocSection
      id="mot-19-rules"
      title="19 UI Animation Rules (Live Without vs With Cheat Sheet)"
      description="19 aturan animasi UI berbasis riset (Doherty <400ms IBM 1982, timing 100–500ms NN/g, aturan frekuensi 100×/hari = 0ms Emil Kowalski, 9 prinsip Disney 1981, dan 7 aturan craft UI modern). Setiap aturan dapat dimainkan langsung dengan layar yang sama: tanpa aturan vs dengan aturan."
      classesHint="MOTION_TIMING (< 400ms) | shouldAnimateForFrequency(usesPerDay) | .ui-instant | .ui-press-squash | NINETEEN_ANIMATION_RULES"
      actions={
        <>
          <button
            type="button"
            onClick={() => stepRule(-1)}
            aria-label="Aturan sebelumnya"
            className={`${ACTION_BTN_SECONDARY} h-8 px-2.5 text-xs`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => stepRule(1)}
            aria-label="Aturan berikutnya"
            className={`${ACTION_BTN_SECONDARY} h-8 px-2.5 text-xs`}
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={replayStage}
            className={`${ACTION_BTN_PRIMARY} h-8 px-3 text-xs`}
          >
            <Play className="w-3.5 h-3.5" />
            <span>Putar / Toggle</span>
          </button>
        </>
      }
      codeSnippet={`import {
  DOHERTY_THRESHOLD_MS,
  MOTION_TIMING,
  MOTION_EASE,
  shouldAnimateForFrequency,
  getCappedStaggerDelaySec,
} from '../../utils/motionRules';

// 1. Doherty Threshold (< 400ms) & NN/g Timing (100–500ms)
const durationSec = MOTION_TIMING.standard / 1000; // 0.22s

// 2. Frequency Rule (Emil Kowalski): 100x/day = 0ms (no animation)
const animateSearch = shouldAnimateForFrequency(120); // false -> 0ms instant

// 3. Capped Stagger (40ms step, 300ms max, exit together)
const delay = getCappedStaggerDelaySec(index, items.length, 40, 300);`}
    >
      <div className="space-y-6">
        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-gray-100 dark:bg-[#1E222B]">
            {FILTER_TABS.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    playUiMotionSound('tick');
                    setFilter(tab.id);
                    const nextList =
                      tab.id === 'all'
                        ? NINETEEN_ANIMATION_RULES
                        : NINETEEN_ANIMATION_RULES.filter((r) => r.category === tab.id);
                    if (nextList.length > 0 && !nextList.some((r) => r.id === selectedId)) {
                      setSelectedId(nextList[0].id);
                      setToggled(true);
                      setSeq((s) => s + 1);
                    }
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                    active
                      ? 'bg-white dark:bg-[#2E3440] text-gray-900 dark:text-white shadow-2xs'
                      : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>

          <div className="text-xs text-gray-600 dark:text-gray-400 tabular-nums">
            Aturan <strong className="text-gray-900 dark:text-gray-100">#{activeRule.id}</strong> dari 19 · {activeRule.source}
          </div>
        </div>

        {/* Active Rule Header + Timing & Easing Cheat Specs */}
        <div className="rounded-xl border border-gray-200 dark:border-white/[0.10] bg-white dark:bg-[#16191F] p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs text-[#9D113C] dark:text-[#fbc2d4] font-semibold">
                {String(activeRule.id).padStart(2, '0')} · {activeRule.categoryLabel} · {activeRule.source}
              </div>
              <h4 className="text-base font-semibold text-gray-900 dark:text-white">
                {activeRule.title}
              </h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed max-w-2xl">
                {activeRule.summary}
              </p>
            </div>

            <div className="flex flex-col gap-1 text-xs sm:text-right shrink-0 font-mono tabular-nums">
              <div className="text-gray-900 dark:text-gray-100 font-semibold">
                Timing: {activeRule.timing}
              </div>
              <div className="text-gray-500 dark:text-gray-400">
                Easing: {activeRule.easing}
              </div>
            </div>
          </div>

          {/* Live Side-by-Side Stage */}
          <LiveRuleStage
            rule={activeRule}
            seq={seq}
            toggled={toggled}
            onToggle={replayStage}
          />
        </div>

        {/* One-Page Cheat Sheet Selector Grid (All 19 Rules) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {visibleRules.map((rule) => {
            const isSelected = rule.id === activeRule.id;
            return (
              <button
                key={rule.id}
                type="button"
                onClick={() => {
                  playUiMotionSound('tick');
                  setSelectedId(rule.id);
                  setToggled(true);
                  setSeq((s) => s + 1);
                }}
                aria-pressed={isSelected}
                className={`text-left p-4 rounded-xl border transition-colors cursor-pointer space-y-1 ${
                  isSelected
                    ? 'border-[#FBC2D4] dark:border-[#ee2e65]/45 bg-[#FEF1F5]/75 dark:bg-[#ee2e65]/15'
                    : 'border-gray-200 dark:border-white/[0.08] bg-white dark:bg-[#15181E] hover:bg-gray-50 dark:hover:bg-[#1B1E24]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      isSelected ? 'text-[#9D113C] dark:text-[#fbc2d4]' : 'text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    {String(rule.id).padStart(2, '0')} · {rule.categoryLabel}
                  </span>
                  <span className="font-mono text-gray-500 dark:text-gray-400 truncate max-w-[115px] tabular-nums">
                    {rule.timing.split(' ')[0]}
                  </span>
                </div>
                <div className="text-xs font-semibold text-gray-900 dark:text-gray-100 truncate">
                  {rule.title}
                </div>
                <div className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                  {rule.source}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </UiDocSection>
  );
};
