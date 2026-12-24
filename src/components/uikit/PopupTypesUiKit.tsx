import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  CreditCard,
  Info,
  Maximize2,
  PanelBottom,
  PanelRight,
  Share2,
  SlidersHorizontal,
  Layers,
  Trash2,
  X,
} from 'lucide-react';
import { UiDocSection } from './UiDocBlock';
import { useApp } from '../../context/AppContext';
import {
  ACTION_BTN_DANGER_SOFT,
  ACTION_BTN_PRIMARY,
  ACTION_BTN_SECONDARY,
} from '../../constants/buttonStyles';
import { IconHitButton } from '../ui/IconHitButton';
import { playUiMotionSound } from '../../utils/uiMotionSound';
import { MOTION_EASE } from '../../utils/motionRules';

type PopupTypeId = 'modal' | 'bottom-sheet' | 'toast' | 'popover' | 'drawer' | 'takeover';

interface PopupPatternSpec {
  id: PopupTypeId;
  num: string;
  name: string;
  whenToUse: string;
  scenario: string;
  avoidWhen: string;
  interruption: string;
  triggerLabel: string;
  relatedNav?: { groupId: string; itemLabel: string; label: string };
}

const POPUP_PATTERNS: PopupPatternSpec[] = [
  {
    id: 'modal',
    num: '01',
    name: 'Modal',
    whenToUse: 'Decisions that can’t be undone',
    scenario: 'Hapus akun, hapus batch permanen, batalkan transaksi atau konfirmasi destruktif.',
    avoidWhen: 'Jangan dipakai untuk info ringan atau notifikasi sukses biasa — memutus alur pengguna.',
    interruption: 'Blocking · Pusat layar',
    triggerLabel: 'Coba Modal',
  },
  {
    id: 'bottom-sheet',
    num: '02',
    name: 'Bottom sheet',
    whenToUse: 'Quick choices on mobile',
    scenario: 'Pilih urutan, bagikan tautan, ganti akun, atau 2–5 opsi cepat dalam jangkauan jempol.',
    avoidWhen: 'Hindari formulir panjang multi-halaman di dalam bottom sheet.',
    interruption: 'Semi-blocking · Zona jempol',
    triggerLabel: 'Coba Bottom Sheet',
  },
  {
    id: 'toast',
    num: '03',
    name: 'Toast',
    whenToUse: 'Says “done” without stopping anyone',
    scenario: '“Perubahan tersimpan”, “Tautan disalin”, atau “Item diarsipkan” dengan auto-dismiss.',
    avoidWhen: 'Jangan taruh form atau pesan error kritis yang butuh dibaca lama di dalam toast.',
    interruption: 'Non-blocking · Sudut layar',
    triggerLabel: 'Coba Toast',
    relatedNav: { groupId: 'feedback', itemLabel: 'Toast Alerts', label: 'Doc Toast' },
  },
  {
    id: 'popover',
    num: '04',
    name: 'Popover',
    whenToUse: 'Extra detail, right where you tap',
    scenario: 'Detail pemilik item, pratinjau metrik singkat, pemilih tanggal/warna tepat di tombol.',
    avoidWhen: 'Jangan gunakan bila konten butuh ruang lebar penuh atau aksi destruktif.',
    interruption: 'Kontekstual · Menempel di pemicu',
    triggerLabel: 'Coba Popover',
    relatedNav: { groupId: 'datadisplay', itemLabel: 'Popovers', label: 'Doc Popover' },
  },
  {
    id: 'drawer',
    num: '05',
    name: 'Drawer',
    whenToUse: 'Filters, carts and menus',
    scenario: 'Panel filter multi-kriteria, keranjang belanja, riwayat aktivitas, atau menu navigasi.',
    avoidWhen: 'Jangan pakai drawer hanya untuk 1 pertanyaan Ya/Tidak — pakai Modal atau Popover.',
    interruption: 'Panel samping · Tinggi penuh',
    triggerLabel: 'Coba Drawer',
    relatedNav: { groupId: 'datadisplay', itemLabel: 'Drawers', label: 'Doc Drawer' },
  },
  {
    id: 'takeover',
    num: '06',
    name: 'Full-screen takeover',
    whenToUse: 'Checkout and onboarding',
    scenario: 'Alur checkout pembayaran, setup awal (onboarding), atau wizard pembuatan akun fokus penuh.',
    avoidWhen: 'Jangan pernah dipakai untuk promo iklan mendadak atau konfirmasi kecil.',
    interruption: 'Fokus penuh · Bebas distraksi',
    triggerLabel: 'Coba Full-Screen',
  },
];

export const PopupTypesSection: React.FC = () => {
  const { triggerToast, selectUiNode } = useApp();

  const [selectedScenario, setSelectedScenario] = useState<PopupTypeId>('modal');
  const [modalOpen, setModalOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [takeoverOpen, setTakeoverOpen] = useState(false);

  // Interactive demo states inside Drawer & Takeover
  const [drawerFilters, setDrawerFilters] = useState<{ status: string; level: string }>({
    status: 'Aktif',
    level: 'Semua',
  });
  const [takeoverStep, setTakeoverStep] = useState<1 | 2 | 3>(1);
  const [selectedPlan, setSelectedPlan] = useState<'pro' | 'team'>('pro');

  const popoverRef = useRef<HTMLDivElement | null>(null);

  // Close anchored popover on click outside
  useEffect(() => {
    if (!popoverOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [popoverOpen]);

  // Esc key closes any active overlay
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setModalOpen(false);
      setSheetOpen(false);
      setPopoverOpen(false);
      setDrawerOpen(false);
      setTakeoverOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const launchDemo = (id: PopupTypeId) => {
    setSelectedScenario(id);
    playUiMotionSound('pop');
    if (id === 'modal') {
      setModalOpen(true);
    } else if (id === 'bottom-sheet') {
      setSheetOpen(true);
    } else if (id === 'toast') {
      triggerToast(
        'Perubahan tersimpan',
        'Toast memberi tahu “selesai” tanpa menghentikan aktivitas pengguna.',
        'success'
      );
    } else if (id === 'popover') {
      setPopoverOpen((prev) => !prev);
    } else if (id === 'drawer') {
      setDrawerOpen(true);
    } else if (id === 'takeover') {
      setTakeoverStep(1);
      setTakeoverOpen(true);
    }
  };

  const renderIcon = (id: PopupTypeId) => {
    const cls = 'w-4 h-4 text-[#ee2e65] shrink-0';
    switch (id) {
      case 'modal':
        return <AlertTriangle className={cls} />;
      case 'bottom-sheet':
        return <PanelBottom className={cls} />;
      case 'toast':
        return <Bell className={cls} />;
      case 'popover':
        return <Info className={cls} />;
      case 'drawer':
        return <PanelRight className={cls} />;
      case 'takeover':
        return <Maximize2 className={cls} />;
    }
  };

  const activeSpec = POPUP_PATTERNS.find((p) => p.id === selectedScenario) || POPUP_PATTERNS[0];

  return (
    <UiDocSection
      id="mdl-six-popups"
      title="6 Types of Pop-ups & When to Use Each One"
      description="Pop-up yang salah membuat pengguna kesal. Pilih jenis overlay sesuai tingkat interupsi: Modal untuk keputusan permanen, Bottom sheet untuk pilihan cepat di ponsel, Toast untuk konfirmasi non-blocking, Popover untuk detail di titik ketuk, Drawer untuk filter/keranjang/menu, dan Full-screen takeover untuk checkout & onboarding."
      classesHint="Modal · Bottom Sheet · Toast · Popover · Drawer · Full-Screen Takeover"
      codeSnippet={`// Decision Matrix — 6 Types of Pop-ups (DESIGN_SYSTEM.md §10)
// 01 Modal                -> Decisions that can't be undone (destructive / irreversible)
// 02 Bottom sheet         -> Quick choices on mobile (thumb-zone 48px actions)
// 03 Toast                -> Says "done" without stopping anyone (non-blocking)
// 04 Popover              -> Extra detail, right where you tap (anchored trigger)
// 05 Drawer               -> Filters, carts and menus (full-height side panel)
// 06 Full-screen takeover -> Checkout and onboarding (distraction-free multi-step)`}
    >
      <div className="space-y-6">
        {/* Scenario Quick Selector */}
        <div className="rounded-2xl border border-gray-200 dark:border-white/[0.10] bg-gray-50/80 dark:bg-[#181B21] p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                Pemilih Skenario Cepat · Wrong Pop-up = Annoyed Customers
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                Klik kebutuhan UX di bawah untuk melihat pop-up yang paling tepat dan coba langsung demonya.
              </p>
            </div>
            <button
              type="button"
              onClick={() => launchDemo(activeSpec.id)}
              className={`${ACTION_BTN_PRIMARY} h-9 px-3.5 text-xs shrink-0 self-start sm:self-auto`}
            >
              <span>{activeSpec.triggerLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {POPUP_PATTERNS.map((item) => {
              const active = selectedScenario === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playUiMotionSound('tick');
                    setSelectedScenario(item.id);
                  }}
                  className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-950'
                      : 'bg-white dark:bg-[#1E222B] text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-white/[0.10] hover:border-gray-300 dark:hover:border-white/20'
                  }`}
                >
                  <span className="font-mono tabular-nums opacity-70 mr-1.5">{item.num}</span>
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] bg-white dark:bg-[#12151C] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="text-xs text-gray-500 dark:text-gray-400 flex flex-wrap items-center gap-x-2">
                <span className="font-mono font-semibold text-[#9D113C] dark:text-[#fbc2d4] tabular-nums">
                  {activeSpec.num} · {activeSpec.name}
                </span>
                <span>·</span>
                <span>{activeSpec.interruption}</span>
              </div>
              <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {activeSpec.whenToUse}
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                <span className="font-medium text-gray-800 dark:text-gray-200">Kapan dipakai:</span>{' '}
                {activeSpec.scenario}{' '}
                <span className="text-rose-700 dark:text-rose-400 font-medium">Hindari:</span>{' '}
                {activeSpec.avoidWhen}
              </p>
            </div>
          </div>
        </div>

        {/* 6 Cards Grid — Each with Live Interactive Trigger */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {POPUP_PATTERNS.map((item) => {
            const isSelected = selectedScenario === item.id;
            const isPopoverCard = item.id === 'popover';

            return (
              <div
                key={item.id}
                className={`relative rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors duration-200 ${
                  isSelected
                    ? 'border-[#FBC2D4] dark:border-[#ee2e65]/40 bg-[#FEF1F5]/40 dark:bg-[#ee2e65]/[0.08] shadow-layered'
                    : 'border-gray-200 dark:border-white/[0.10] bg-white dark:bg-[#151821] shadow-layered'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-2 font-semibold text-gray-900 dark:text-gray-100">
                      {renderIcon(item.id)}
                      <span className="font-mono text-[#9D113C] dark:text-[#fbc2d4] tabular-nums">
                        {item.num}
                      </span>
                      <span>{item.name}</span>
                    </span>
                    <span className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                      {item.interruption.split(' · ')[0]}
                    </span>
                  </div>

                  <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    {item.whenToUse}
                  </div>

                  <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                    {item.scenario}
                  </p>
                </div>

                <div className="pt-2 border-t border-gray-200/70 dark:border-white/[0.08] flex items-center justify-between gap-2">
                  <div className="relative" ref={isPopoverCard ? popoverRef : undefined}>
                    <button
                      type="button"
                      onClick={() => launchDemo(item.id)}
                      className={`${
                        isSelected ? ACTION_BTN_PRIMARY : ACTION_BTN_SECONDARY
                      } h-9 px-3 text-xs`}
                    >
                      <span>{item.triggerLabel}</span>
                    </button>

                    {/* 04 LIVE POPOVER (Anchored directly where user tapped) */}
                    <AnimatePresence>
                      {isPopoverCard && popoverOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 6, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 4, scale: 0.97 }}
                          transition={{ duration: 0.16, ease: MOTION_EASE.out }}
                          className="absolute left-0 bottom-full mb-2.5 w-64 rounded-xl border border-gray-200 dark:border-white/[0.12] bg-white dark:bg-[#1E222B] p-4 shadow-layered-float z-40 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                                Detail Modul · Batch 24
                              </div>
                              <div className="text-[11px] text-gray-500 dark:text-gray-400">
                                Pemilik: Nadia Putri · Diperbarui 4 mnt lalu
                              </div>
                            </div>
                            <IconHitButton
                              label="Tutup popover"
                              onClick={() => setPopoverOpen(false)}
                              className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                            >
                              <X className="w-3.5 h-3.5" />
                            </IconHitButton>
                          </div>
                          <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                            Popover muncul tepat di titik klik tanpa menutup seluruh layar atau memindahkan fokus halaman.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setPopoverOpen(false);
                              triggerToast('Tautan disalin', 'URL modul siap dibagikan.', 'info');
                            }}
                            className="text-xs font-semibold text-[#9D113C] dark:text-[#fbc2d4] hover:underline cursor-pointer"
                          >
                            Salin tautan detail →
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {item.relatedNav && (
                    <button
                      type="button"
                      onClick={() => selectUiNode(item.relatedNav!.groupId, item.relatedNav!.itemLabel)}
                      className="text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-[#9D113C] dark:hover:text-[#fbc2d4] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {item.relatedNav.label} →
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 01 LIVE MODAL: Decisions that can't be undone */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-50 bg-gray-950/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="demo-irreversible-modal-title"
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 4 }}
              transition={{ duration: 0.2, ease: MOTION_EASE.out }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-gray-200 dark:border-white/[0.12] bg-white dark:bg-[#171A21] shadow-layered-float p-6 space-y-5"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-mono text-rose-600 dark:text-rose-400 font-semibold">
                    01 · MODAL · IRREVERSIBLE ACTION
                  </div>
                  <h3
                    id="demo-irreversible-modal-title"
                    className="text-base font-bold text-gray-900 dark:text-white mt-0.5"
                  >
                    Hapus arsip Batch 23 secara permanen?
                  </h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1.5 leading-relaxed">
                    Seluruh 24 nilai ujian dan catatan kehadiran pada batch ini akan dihapus permanen dan tidak dapat dipulihkan.
                  </p>
                </div>
                <IconHitButton
                  label="Tutup modal"
                  onClick={() => setModalOpen(false)}
                  className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </IconHitButton>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className={`${ACTION_BTN_SECONDARY} h-10 px-4 text-xs`}
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    playUiMotionSound('success');
                    triggerToast(
                      'Batch 23 dihapus',
                      'Keputusan permanen telah dikonfirmasi lewat Modal.',
                      'warning'
                    );
                  }}
                  className={`${ACTION_BTN_DANGER_SOFT} h-10 px-4 text-xs font-semibold`}
                >
                  Hapus permanen
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 02 LIVE BOTTOM SHEET: Quick choices on mobile */}
      <AnimatePresence>
        {sheetOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setSheetOpen(false)}
            className="fixed inset-0 z-50 bg-gray-950/50 backdrop-blur-[2px] flex items-end justify-center sm:p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Pilihan cepat Bottom Sheet"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-t-3xl sm:rounded-2xl border border-gray-200 dark:border-white/[0.12] bg-white dark:bg-[#171A21] shadow-layered-float p-6 safe-area-pb space-y-4"
            >
              <div className="w-10 h-1 rounded-full bg-gray-300 dark:bg-white/20 mx-auto" />
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-mono text-[#9D113C] dark:text-[#fbc2d4] font-semibold">
                    02 · BOTTOM SHEET · ZONA JEMPOL 48PX
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white mt-0.5">
                    Pilihan cepat modul
                  </h3>
                </div>
                <IconHitButton
                  label="Tutup bottom sheet"
                  onClick={() => setSheetOpen(false)}
                  className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </IconHitButton>
              </div>

              <div className="space-y-2">
                {[
                  {
                    icon: Share2,
                    label: 'Bagikan tautan modul ke kelas',
                    sub: 'Salin tautan baca-saja untuk peserta',
                  },
                  {
                    icon: SlidersHorizontal,
                    label: 'Urutkan berdasarkan nilai tertinggi',
                    sub: 'Terapkan pada tampilan daftar saat ini',
                  },
                  {
                    icon: CheckCircle2,
                    label: 'Tandai semua materi selesai dibaca',
                    sub: 'Perbarui progres langsung tanpa modal penuh',
                  },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      setSheetOpen(false);
                      playUiMotionSound('success');
                      triggerToast('Pilihan diterapkan', opt.label, 'success');
                    }}
                    className="w-full min-h-[48px] px-4 py-3 rounded-xl border border-gray-200 dark:border-white/[0.10] bg-gray-50/70 dark:bg-[#1E222B] hover:bg-gray-100 dark:hover:bg-[#262B36] flex items-center gap-3 text-left transition-colors cursor-pointer"
                  >
                    <opt.icon className="w-4 h-4 text-[#ee2e65] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                        {opt.label}
                      </div>
                      <div className="text-[11px] text-gray-500 dark:text-gray-400">{opt.sub}</div>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 05 LIVE DRAWER: Filters, carts and menus */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-50 bg-gray-950/50 backdrop-blur-[2px] flex justify-end"
          >
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Panel Filter Drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24, ease: MOTION_EASE.out }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm h-full bg-white dark:bg-[#171A21] border-l border-gray-200 dark:border-white/[0.10] shadow-layered-float flex flex-col"
            >
              <div className="px-6 py-5 border-b border-gray-200 dark:border-white/[0.10] flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-mono text-[#9D113C] dark:text-[#fbc2d4] font-semibold">
                    05 · DRAWER · FILTERS &amp; MENUS
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white mt-0.5">
                    Filter daftar modul
                  </h3>
                </div>
                <IconHitButton
                  label="Tutup drawer"
                  onClick={() => setDrawerOpen(false)}
                  className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </IconHitButton>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                    Status modul
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {['Aktif', 'Draf', 'Terjadwal', 'Arsip'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setDrawerFilters((p) => ({ ...p, status: st }))}
                        className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                          drawerFilters.status === st
                            ? 'border-[#ee2e65] bg-[#FEF1F5] dark:bg-[#ee2e65]/15 text-[#9D113C] dark:text-[#fbc2d4]'
                            : 'border-gray-200 dark:border-white/[0.10] text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                    Tingkat kelas
                  </div>
                  <div className="space-y-2">
                    {['Semua', 'Grade 10', 'Grade 11', 'Grade 12'].map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setDrawerFilters((p) => ({ ...p, level: lvl }))}
                        className={`w-full min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium border flex items-center justify-between transition-colors cursor-pointer ${
                          drawerFilters.level === lvl
                            ? 'border-[#ee2e65] bg-[#FEF1F5] dark:bg-[#ee2e65]/15 text-[#9D113C] dark:text-[#fbc2d4]'
                            : 'border-gray-200 dark:border-white/[0.10] text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        <span>{lvl}</span>
                        {drawerFilters.level === lvl && <Check className="w-3.5 h-3.5" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-gray-200 dark:border-white/[0.10] flex items-center gap-2 safe-area-pb">
                <button
                  type="button"
                  onClick={() => setDrawerFilters({ status: 'Aktif', level: 'Semua' })}
                  className={`${ACTION_BTN_SECONDARY} h-10 px-4 text-xs`}
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    playUiMotionSound('success');
                    triggerToast(
                      'Filter diterapkan',
                      `Status: ${drawerFilters.status} · Tingkat: ${drawerFilters.level}`,
                      'success'
                    );
                  }}
                  className={`${ACTION_BTN_PRIMARY} h-10 px-4 text-xs flex-1 justify-center`}
                >
                  Terapkan filter
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 06 LIVE FULL-SCREEN TAKEOVER: Checkout and onboarding */}
      <AnimatePresence>
        {takeoverOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Full-screen Takeover Onboarding & Checkout"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2, ease: MOTION_EASE.out }}
            className="fixed inset-0 z-50 bg-white dark:bg-[#0F1218] flex flex-col overflow-y-auto"
          >
            {/* Distraction-free top bar */}
            <header className="px-4 sm:px-6 h-16 border-b border-gray-200 dark:border-white/[0.10] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5 text-xs">
                <Layers className="w-4 h-4 text-[#ee2e65]" />
                <span className="font-mono font-semibold text-[#9D113C] dark:text-[#fbc2d4]">
                  06 · Full-screen takeover
                </span>
                <span className="text-gray-400">·</span>
                <span className="text-gray-600 dark:text-gray-400 tabular-nums">
                  Langkah {takeoverStep} dari 3
                </span>
              </div>
              <button
                type="button"
                onClick={() => setTakeoverOpen(false)}
                className={`${ACTION_BTN_SECONDARY} h-9 px-3 text-xs`}
              >
                <X className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </header>

            {/* Centered focused flow */}
            <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
              <div className="w-full max-w-lg space-y-6">
                {/* Progress bar */}
                <div className="h-1.5 w-full rounded-full bg-gray-100 dark:bg-white/[0.08] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#ee2e65] transition-[width] duration-250 ease-out"
                    style={{ width: `${(takeoverStep / 3) * 100}%` }}
                  />
                </div>

                {takeoverStep === 1 && (
                  <div className="space-y-4">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                        Pilih paket workspace Anda
                      </h2>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        Full-screen takeover menghilangkan sidebar dan menu lain agar fokus pengguna 100% pada alur checkout atau onboarding.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {(
                        [
                          { id: 'pro', name: 'Workspace Pro', price: 'Rp 149.000/bln', desc: 'Untuk tim produk hingga 10 orang' },
                          { id: 'team', name: 'Workspace Team', price: 'Rp 349.000/bln', desc: 'Kolaborasi penuh & audit performa' },
                        ] as const
                      ).map((plan) => (
                        <button
                          key={plan.id}
                          type="button"
                          onClick={() => setSelectedPlan(plan.id)}
                          className={`text-left p-5 rounded-2xl border transition-all cursor-pointer space-y-1.5 ${
                            selectedPlan === plan.id
                              ? 'border-[#ee2e65] bg-[#FEF1F5]/50 dark:bg-[#ee2e65]/12 shadow-layered'
                              : 'border-gray-200 dark:border-white/[0.10] bg-white dark:bg-[#171A21]'
                          }`}
                        >
                          <div className="text-sm font-bold text-gray-900 dark:text-white">{plan.name}</div>
                          <div className="text-base font-bold text-[#9D113C] dark:text-[#fbc2d4] tabular-nums">
                            {plan.price}
                          </div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">{plan.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {takeoverStep === 2 && (
                  <div className="space-y-4">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                        Konfirmasi metode pembayaran
                      </h2>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        Ringkasan paket {selectedPlan === 'pro' ? 'Workspace Pro' : 'Workspace Team'} dengan aktivasi instan.
                      </p>
                    </div>
                    <div className="rounded-2xl border border-gray-200 dark:border-white/[0.10] bg-gray-50/80 dark:bg-[#171A21] p-5 flex items-center gap-3">
                      <CreditCard className="w-5 h-5 text-[#ee2e65] shrink-0" />
                      <div className="text-xs">
                        <div className="font-semibold text-gray-900 dark:text-white">
                          Kartu Visa berakhir •••• 4242
                        </div>
                        <div className="text-gray-500 dark:text-gray-400">
                          Tagihan bulanan otomatis · Bisa dibatalkan kapan saja
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {takeoverStep === 3 && (
                  <div className="text-center space-y-3 py-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                      Workspace siap digunakan
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Seluruh langkah onboarding &amp; checkout selesai dengan bersih tanpa gangguan.
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      takeoverStep === 1
                        ? setTakeoverOpen(false)
                        : setTakeoverStep((s) => (s === 3 ? 2 : 1))
                    }
                    className={`${ACTION_BTN_SECONDARY} h-11 px-4 text-xs`}
                  >
                    {takeoverStep === 1 ? 'Batal' : 'Kembali'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (takeoverStep < 3) {
                        playUiMotionSound('tick');
                        setTakeoverStep((s) => (s === 1 ? 2 : 3));
                      } else {
                        setTakeoverOpen(false);
                        playUiMotionSound('success');
                        triggerToast(
                          'Onboarding selesai',
                          'Alur Full-Screen Takeover berhasil diselesaikan.',
                          'success'
                        );
                      }
                    }}
                    className={`${ACTION_BTN_PRIMARY} h-11 px-5 text-xs`}
                  >
                    <span>{takeoverStep < 3 ? 'Lanjutkan' : 'Masuk ke aplikasi'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </main>
          </motion.div>
        )}
      </AnimatePresence>
    </UiDocSection>
  );
};
