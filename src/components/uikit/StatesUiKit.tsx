import React, { useState, useRef, useEffect } from 'react';
import {
  CheckCircle2,
  RefreshCw,
  Lock,
  Archive,
  AlertCircle,
  AlertTriangle,
  Wifi,
  WifiOff,
  Clock,
  FileEdit,
  XCircle,
  Inbox,
  RotateCcw,
  Plus,
  Loader2,
  ShieldAlert,
  MousePointerClick,
  Check,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { UiDocPage, UiDocSection } from './UiDocBlock';
import { UiSkeleton, UiSkeletonGroup } from '../ui/UiSkeleton';
import { useApp } from '../../context/AppContext';
import { playUiMotionSound } from '../../utils/uiMotionSound';
import {
  ACTION_BTN_PRIMARY,
  ACTION_BTN_SECONDARY,
} from '../../constants/buttonStyles';

type ComponentStateKey =
  | 'default'
  | 'hover'
  | 'focus'
  | 'active'
  | 'selected'
  | 'loading'
  | 'disabled'
  | 'error';

type ScreenStateKey =
  | 'ideal'
  | 'loading'
  | 'empty'
  | 'partial'
  | 'error'
  | 'offline';

type RecordStateKey =
  | 'draft'
  | 'pending'
  | 'syncing'
  | 'verified'
  | 'warning'
  | 'rejected'
  | 'readonly'
  | 'archived';

const COMPONENT_STATES: {
  id: ComponentStateKey;
  label: string;
  cue: string;
  spec: string;
}[] = [
  {
    id: 'default',
    label: 'Default',
    cue: 'Siap berinteraksi tanpa sorotan aktif',
    spec: 'border-gray-300 bg-white text-gray-900',
  },
  {
    id: 'hover',
    label: 'Hover',
    cue: 'Elevasi kontras halus saat kursor melintas (<= 200ms)',
    spec: 'bg-gray-50 border-gray-400 shadow-xs',
  },
  {
    id: 'focus',
    label: 'Focus',
    cue: 'Ring aksesibilitas 2px jelas untuk navigasi keyboard (Tab)',
    spec: 'ring-2 ring-[#ee2e65]/25 border-[#ee2e65]',
  },
  {
    id: 'active',
    label: 'Active / Pressed',
    cue: 'Kompresi taktil scale(0.97) saat ditekan tanpa layout shift',
    spec: 'scale-[0.97] bg-gray-100',
  },
  {
    id: 'selected',
    label: 'Selected',
    cue: 'Penanda pilihan persisten dengan ikon cek & latar aksen lembut',
    spec: 'border-[#ee2e65] bg-[#FEF1F5]/70 text-[#9D113C]',
  },
  {
    id: 'loading',
    label: 'Loading / Busy',
    cue: 'Kunci dimensi tombol (.ui-btn-no-jump) + aria-busy="true"',
    spec: 'cursor-wait opacity-85 aria-busy="true"',
  },
  {
    id: 'disabled',
    label: 'Disabled',
    cue: 'Kontras diredam (opacity-50) + cursor-not-allowed agar non-aktif jelas',
    spec: 'opacity-50 bg-gray-100 text-gray-500 cursor-not-allowed',
  },
  {
    id: 'error',
    label: 'Error / Invalid',
    cue: 'Border rose-500 + ikon peringatan + pesan koreksi eksplisit',
    spec: 'border-rose-500 bg-rose-50/40 ring-2 ring-rose-500/15',
  },
];

const RECORD_STATES: {
  id: RecordStateKey;
  anchorId: string;
  label: string;
  shortTitle: string;
  description: string;
  actionLabel: string;
  meta: string;
  containerClass: string;
  iconClass: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'draft',
    anchorId: 'st-draft',
    label: 'Draft',
    shortTitle: 'State: Draft Lokal',
    description: 'Perubahan tersimpan sementara dan dapat disunting sebelum dikirim untuk ditinjau.',
    actionLabel: 'Ajukan Verifikasi',
    meta: 'Terakhir diubah · 10:14 WIB',
    containerClass: 'border-gray-300 bg-gray-50/80 text-gray-900',
    iconClass: 'text-gray-600',
    icon: FileEdit,
  },
  {
    id: 'pending',
    anchorId: 'st-pending',
    label: 'Pending Review',
    shortTitle: 'State: Menunggu Tinjauan',
    description: 'Sudah diajukan oleh pengajar dan sedang berada dalam antrean verifikasi kurikulum.',
    actionLabel: 'Batalkan Pengajuan',
    meta: 'Antrean #14 · Estimasi < 2 jam',
    containerClass: 'border-amber-200 bg-amber-50/60 text-amber-950',
    iconClass: 'text-amber-600',
    icon: Clock,
  },
  {
    id: 'syncing',
    anchorId: 'st-syncing',
    label: 'Syncing',
    shortTitle: 'State: Sinkronisasi Aktif',
    description: 'Sedang menyelaraskan perubahan dengan penyimpanan pusat tanpa memblokir navigasi.',
    actionLabel: 'Selesaikan Sinkronisasi',
    meta: 'Batch 302 · Mengunggah 3 item',
    containerClass: 'border-[#FBC2D4] bg-[#FEF1F5]/75 text-[#831236]',
    iconClass: 'text-[#ee2e65] animate-spin',
    icon: RefreshCw,
  },
  {
    id: 'verified',
    anchorId: 'st-verified',
    label: 'Verified',
    shortTitle: 'State: Terverifikasi',
    description: 'Seluruh parameter silabus, kuota, dan jadwal telah lolos pemeriksaan otomatis maupun admin.',
    actionLabel: 'Kunci Read-Only',
    meta: 'Disetujui · 22 Des 2026',
    containerClass: 'border-emerald-200 bg-emerald-50/65 text-emerald-950',
    iconClass: 'text-emerald-600',
    icon: CheckCircle2,
  },
  {
    id: 'warning',
    anchorId: 'st-warning',
    label: 'Warning',
    shortTitle: 'State: Perlu Perhatian',
    description: 'Sertifikat pengajar atau batas waktu modul akan berakhir dalam 48 jam ke depan.',
    actionLabel: 'Perpanjang Sekarang',
    meta: 'Tenggat · 48 jam tersisa',
    containerClass: 'border-amber-300 bg-amber-50/80 text-amber-950',
    iconClass: 'text-amber-600',
    icon: AlertTriangle,
  },
  {
    id: 'rejected',
    anchorId: 'st-rejected',
    label: 'Rejected / Blocked',
    shortTitle: 'State: Ditolak / Revisi',
    description: 'Terdapat bentrok ruang laboratorium pada sesi 2. Perbaiki jadwal lalu ajukan ulang.',
    actionLabel: 'Perbaiki & Ajukan Ulang',
    meta: 'Kode 409 · Bentrok Ruang Lab B',
    containerClass: 'border-rose-200 bg-rose-50/75 text-rose-950',
    iconClass: 'text-rose-600',
    icon: XCircle,
  },
  {
    id: 'readonly',
    anchorId: 'st-readonly',
    label: 'Read-Only Lock',
    shortTitle: 'State: Read-Only Lock',
    description: 'Periode penilaian telah ditutup sehingga rekaman hanya dapat dibaca dan diekspor.',
    actionLabel: 'Arsipkan Rekaman',
    meta: 'Terkunci · Semester Ganjil',
    containerClass: 'border-gray-300 bg-gray-100/80 text-gray-800',
    iconClass: 'text-gray-600',
    icon: Lock,
  },
  {
    id: 'archived',
    anchorId: 'st-archived',
    label: 'Archived',
    shortTitle: 'State: Diarsipkan',
    description: 'Disimpan di arsip dingin untuk audit historis dan tidak tampil pada daftar kelas aktif.',
    actionLabel: 'Pulihkan ke Draft',
    meta: 'Arsip · Retensi 5 tahun',
    containerClass: 'border-gray-300 bg-white text-gray-700',
    iconClass: 'text-gray-500',
    icon: Archive,
  },
];

export const StatesUiKit: React.FC = () => {
  const { triggerToast } = useApp();

  // 1. Interactive Component State Inspector
  const [compState, setCompState] = useState<ComponentStateKey>('default');
  const [inputDemoVal, setInputDemoVal] = useState('Kalkulus Terapan 302');

  // 2. Screen & Data Lifecycle State Simulator
  const [screenState, setScreenState] = useState<ScreenStateKey>('ideal');
  const [retryCount, setRetryCount] = useState(0);
  const [partialSteps, setPartialSteps] = useState([
    { id: 's1', label: 'Identitas Mata Kuliah', done: true },
    { id: 's2', label: 'Jadwal & Ruang Lab', done: true },
    { id: 's3', label: 'Unggah Silabus PDF', done: false },
    { id: 's4', label: 'Konfirmasi Pengajar', done: false },
  ]);
  const screenTimerRef = useRef<number | null>(null);

  // 3. Record / Workflow Lifecycle State Switcher
  const [recordState, setRecordState] = useState<RecordStateKey>('verified');

  // 4. Connectivity & Permission State
  const [networkState, setNetworkState] = useState<'online' | 'reconnecting' | 'offline'>('online');
  const [accessRole, setAccessRole] = useState<'editor' | 'viewer' | 'restricted'>('editor');

  useEffect(() => {
    return () => {
      if (screenTimerRef.current) window.clearTimeout(screenTimerRef.current);
    };
  }, []);

  const handleScreenRetry = () => {
    if (screenTimerRef.current) window.clearTimeout(screenTimerRef.current);
    playUiMotionSound('tick');
    setScreenState('loading');
    setRetryCount((c) => c + 1);
    screenTimerRef.current = window.setTimeout(() => {
      setScreenState('ideal');
      playUiMotionSound('success');
      triggerToast('Data Pulih', 'Tampilan kelas berhasil dimuat kembali.', 'success');
    }, 850);
  };

  const handleAdvanceRecordState = (current: RecordStateKey) => {
    const nextMap: Record<RecordStateKey, RecordStateKey> = {
      draft: 'pending',
      pending: 'syncing',
      syncing: 'verified',
      verified: 'readonly',
      warning: 'verified',
      rejected: 'draft',
      readonly: 'archived',
      archived: 'draft',
    };
    const next = nextMap[current];
    playUiMotionSound(next === 'verified' ? 'success' : 'tick');
    setRecordState(next);
  };

  const activeCompMeta =
    COMPONENT_STATES.find((s) => s.id === compState) ?? COMPONENT_STATES[0];
  const activeRecordMeta =
    RECORD_STATES.find((r) => r.id === recordState) ?? RECORD_STATES[3];
  const ActiveRecordIcon = activeRecordMeta.icon;
  const completedStepsCount = partialSteps.filter((s) => s.done).length;

  return (
    <UiDocPage
      title="States"
      description="Panduan menyeluruh UI States: kondisi interaktif elemen (Default, Hover, Focus, Active, Selected, Loading, Disabled, Error), siklus layar data (Ideal, Skeleton, Empty, Partial, Error, Offline), serta status rekaman alur kerja."
      subLinks={[
        { id: 'st-interactive', label: 'Interactive Element States' },
        { id: 'st-screen', label: 'Screen & Data States' },
        { id: 'st-verified', label: 'Workflow & Record States' },
        { id: 'st-connection', label: 'Connectivity & Access' },
      ]}
    >
      {/* 1. INTERACTIVE COMPONENT STATES MATRIX */}
      <UiDocSection
        id="st-interactive"
        title="Interactive Element States (Default · Hover · Focus · Active · Selected · Loading · Disabled · Error)"
        description="Pilih state di bawah untuk mensimulasikan perubahan token secara langsung pada Button, Input, dan Selectable Card tanpa lompatan ukuran (zero layout shift)."
        classesHint="focus-visible:ring-2 | scale-[0.97] | .ui-btn-no-jump | disabled:opacity-50 | border-rose-500"
        codeSnippet={`<button
  disabled={state === 'disabled' || state === 'loading'}
  aria-busy={state === 'loading'}
  className="ui-btn-no-jump h-9 px-4 rounded-full font-medium transition-all duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
>
  <span className={\`ui-btn-layer inline-flex items-center gap-1.5 \${state === 'loading' ? 'opacity-100' : 'opacity-0 invisible'}\`}>
    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Memproses...
  </span>
  <span className={\`ui-btn-layer \${state === 'loading' ? 'opacity-0 invisible' : 'opacity-100'}\`}>
    Simpan Modul
  </span>
</button>`}
      >
        <div className="space-y-5 text-xs">
          {/* Interactive State Selector Bar */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-gray-100/90 border border-gray-200">
            {COMPONENT_STATES.map((st) => {
              const active = compState === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  data-label={st.label}
                  onClick={() => {
                    playUiMotionSound('tick');
                    setCompState(st.id);
                  }}
                  className={`ui-tab-no-jump px-3 py-1.5 rounded-lg border text-xs whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? 'bg-white text-gray-900 border-gray-300 shadow-2xs font-semibold'
                      : 'bg-transparent text-gray-600 border-transparent font-medium hover:text-gray-900'
                  }`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>

          {/* Live Synchronized Preview Across Button, Input, and Selectable Tile */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Button Preview */}
            <div className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 space-y-3">
              <div className="flex items-center justify-between text-[11px] text-gray-500">
                <span className="font-semibold text-gray-800">1. Button Control</span>
                <span className="font-mono">{compState}</span>
              </div>
              <div className="h-12 flex items-center">
                <button
                  type="button"
                  disabled={compState === 'disabled' || compState === 'loading'}
                  aria-busy={compState === 'loading' ? true : undefined}
                  onClick={() => triggerToast('Button State', `State aktif: ${activeCompMeta.label}`, 'info')}
                  className={`ui-btn-no-jump h-9 px-4 rounded-full text-[13px] font-medium border transition-all duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${
                    compState === 'default'
                      ? 'bg-[#ee2e65] text-white border-transparent cursor-pointer'
                      : compState === 'hover'
                      ? 'bg-[#d82256] text-white border-transparent shadow-sm cursor-pointer'
                      : compState === 'focus'
                      ? 'bg-[#ee2e65] text-white border-transparent ring-4 ring-[#ee2e65]/25 cursor-pointer'
                      : compState === 'active'
                      ? 'bg-[#c11448] text-white border-transparent scale-[0.97] cursor-pointer'
                      : compState === 'selected'
                      ? 'bg-[#1C1D21] text-white border-transparent cursor-pointer'
                      : compState === 'loading'
                      ? 'bg-[#ee2e65] text-white border-transparent opacity-85 cursor-wait'
                      : compState === 'disabled'
                      ? 'bg-gray-200 text-gray-500 border-transparent opacity-70 cursor-not-allowed'
                      : 'bg-rose-600 text-white border-rose-700 ring-2 ring-rose-500/20 cursor-pointer'
                  }`}
                >
                  <span
                    aria-hidden={compState !== 'loading'}
                    className={`ui-btn-layer inline-flex items-center gap-1.5 whitespace-nowrap transition-opacity duration-150 ${
                      compState === 'loading' ? 'opacity-100' : 'opacity-0 invisible'
                    }`}
                  >
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                    <span>Memproses...</span>
                  </span>
                  <span
                    aria-hidden={compState === 'loading'}
                    className={`ui-btn-layer inline-flex items-center gap-1.5 whitespace-nowrap transition-opacity duration-150 ${
                      compState === 'loading' ? 'opacity-0 invisible' : 'opacity-100'
                    }`}
                  >
                    {compState === 'selected' ? (
                      <Check className="w-3.5 h-3.5 shrink-0" />
                    ) : compState === 'error' ? (
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <MousePointerClick className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>
                      {compState === 'selected'
                        ? 'Terpilih'
                        : compState === 'error'
                        ? 'Kirim Ulang'
                        : 'Simpan Modul'}
                    </span>
                  </span>
                </button>
              </div>
              <p className="text-[11px] text-gray-500 leading-relaxed">
                Menjaga lebar tombol terkunci via <code className="font-mono text-gray-700">.ui-btn-no-jump</code> di semua state.
              </p>
            </div>

            {/* Input Preview */}
            <div className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 space-y-3">
              <div className="flex items-center justify-between text-[11px] text-gray-500">
                <span className="font-semibold text-gray-800">2. Text Input</span>
                <span className="font-mono">{compState}</span>
              </div>
              <div className="space-y-1.5">
                <div className="relative">
                  <input
                    type="text"
                    disabled={compState === 'disabled' || compState === 'loading'}
                    value={inputDemoVal}
                    onChange={(e) => setInputDemoVal(e.target.value)}
                    aria-invalid={compState === 'error' ? true : undefined}
                    className={`w-full h-9 px-3 pr-9 rounded-xl border text-[13px] outline-none transition-all duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${
                      compState === 'default'
                        ? 'border-gray-300 bg-white text-gray-900'
                        : compState === 'hover'
                        ? 'border-gray-400 bg-gray-50/70 text-gray-900'
                        : compState === 'focus'
                        ? 'border-[#ee2e65] bg-white text-gray-900 ring-2 ring-[#ee2e65]/20'
                        : compState === 'active'
                        ? 'border-gray-900 bg-white text-gray-900 scale-[0.99]'
                        : compState === 'selected'
                        ? 'border-emerald-500 bg-emerald-50/25 text-gray-900'
                        : compState === 'loading'
                        ? 'border-gray-300 bg-gray-50 text-gray-500 cursor-wait'
                        : compState === 'disabled'
                        ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'border-rose-500 bg-rose-50/35 text-gray-900 ring-2 ring-rose-500/15'
                    }`}
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                    {compState === 'loading' && (
                      <Loader2 className="w-3.5 h-3.5 text-[#ee2e65] animate-spin" />
                    )}
                    {compState === 'selected' && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 animate-ui-check" />
                    )}
                    {compState === 'error' && (
                      <AlertCircle className="w-4 h-4 text-rose-600 animate-ui-check" />
                    )}
                  </span>
                </div>
                {compState === 'error' && (
                  <p className="text-[11px] font-medium text-rose-600 animate-ui-slide-down">
                    Nama kelas sudah terdaftar di semester ini.
                  </p>
                )}
              </div>
              <p className="text-[11px] text-gray-500 leading-relaxed">
                {activeCompMeta.cue}
              </p>
            </div>

            {/* Selectable Tile Preview */}
            <div className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 space-y-3">
              <div className="flex items-center justify-between text-[11px] text-gray-500">
                <span className="font-semibold text-gray-800">3. Selectable Card</span>
                <span className="font-mono">{compState}</span>
              </div>
              <button
                type="button"
                disabled={compState === 'disabled' || compState === 'loading'}
                aria-pressed={compState === 'selected'}
                onClick={() => {
                  playUiMotionSound('tick');
                  setCompState((prev) => (prev === 'selected' ? 'default' : 'selected'));
                }}
                className={`w-full text-left p-3 rounded-xl border transition-all duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] flex items-center justify-between gap-2.5 ${
                  compState === 'default'
                    ? 'border-gray-300 bg-white text-gray-900 cursor-pointer'
                    : compState === 'hover'
                    ? 'border-gray-400 bg-white shadow-xs cursor-pointer'
                    : compState === 'focus'
                    ? 'border-[#ee2e65] bg-white ring-2 ring-[#ee2e65]/20 cursor-pointer'
                    : compState === 'active'
                    ? 'border-gray-400 bg-gray-50 scale-[0.98] cursor-pointer'
                    : compState === 'selected'
                    ? 'border-[#ee2e65] bg-[#FEF1F5]/75 text-[#831236] cursor-pointer'
                    : compState === 'loading'
                    ? 'border-gray-300 bg-gray-50 text-gray-500 cursor-wait opacity-75'
                    : compState === 'disabled'
                    ? 'border-gray-200 bg-gray-100 text-gray-400 opacity-60 cursor-not-allowed'
                    : 'border-rose-500 bg-rose-50/45 text-rose-900 ring-2 ring-rose-500/15 cursor-pointer'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-semibold truncate text-[12.5px]">Ruang Laboratorium 302</div>
                  <div className="text-[11px] opacity-75">Kapasitas 32 kursi · Proyektor 4K</div>
                </div>
                <span
                  className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                    compState === 'selected'
                      ? 'bg-[#ee2e65] border-[#ee2e65] text-white'
                      : compState === 'error'
                      ? 'border-rose-500 text-rose-600'
                      : 'border-gray-300 bg-white text-transparent'
                  }`}
                >
                  {compState === 'error' ? (
                    <AlertCircle className="w-3.5 h-3.5" />
                  ) : compState === 'loading' ? (
                    <Loader2 className="w-3 h-3 animate-spin text-gray-500" />
                  ) : (
                    <Check className="w-3 h-3" />
                  )}
                </span>
              </button>
              <div className="text-[11px] font-mono text-gray-500 truncate">
                {activeCompMeta.spec}
              </div>
            </div>
          </div>

          {/* Compact All-8 Overview Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
            {COMPONENT_STATES.map((st) => {
              const isCurrent = compState === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    playUiMotionSound('tick');
                    setCompState(st.id);
                  }}
                  className={`text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                    isCurrent
                      ? 'border-[#ee2e65] bg-[#FEF1F5]/60'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <div className="font-semibold text-gray-900 text-[12px]">{st.label}</div>
                  <div className="text-[10.5px] text-gray-500 line-clamp-2 mt-0.5">{st.cue}</div>
                </button>
              );
            })}
          </div>
        </div>
      </UiDocSection>

      {/* 2. SCREEN & DATA LIFECYCLE STATES */}
      <UiDocSection
        id="st-screen"
        title="Screen & Data Lifecycle States (Ideal · Loading · Empty · Partial · Error · Offline)"
        description="Enam kondisi layar wajib untuk setiap halaman atau widget berbasis data. Semua state menempati wadah berdimensi stabil tanpa layar kosong mendadak."
        classesHint="Ideal | UiSkeleton Shimmer | Empty CTA | Partial Setup | Error Retry | Offline Queue"
        codeSnippet={`{state === 'loading' && <UiSkeletonGroup><UiSkeleton variant="text" lines={3} /></UiSkeletonGroup>}
{state === 'empty' && <EmptyStateCard ctaLabel="Buat Jadwal" onAction={onCreate} />}
{state === 'partial' && <SetupProgressCard completed={2} total={4} />}
{state === 'error' && <ErrorRetryCard code="HTTP 503" onRetry={refetch} />}
{state === 'offline' && <OfflineQueueNotice queuedCount={2} />}
{state === 'ideal' && <ScheduleSummaryList items={data} />}`}
      >
        <div className="space-y-4 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'ideal', label: '1. Ideal (Loaded)' },
                { id: 'loading', label: '2. Loading (Skeleton)' },
                { id: 'empty', label: '3. Empty (Zero Data)' },
                { id: 'partial', label: '4. Partial (In-Progress)' },
                { id: 'error', label: '5. Error (Retry)' },
                { id: 'offline', label: '6. Offline (Cached)' },
              ] as const
            ).map((tab) => {
              const active = screenState === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-label={tab.label}
                  onClick={() => {
                    playUiMotionSound('tick');
                    setScreenState(tab.id);
                  }}
                  className={`ui-tab-no-jump px-3 py-1.5 rounded-full border text-xs whitespace-nowrap cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#ee2e65] text-white border-[#ee2e65] font-semibold'
                      : 'bg-white text-gray-700 border-gray-300 font-medium hover:bg-gray-50'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Stable Viewport Stage */}
          <div className="rounded-2xl border border-gray-300 bg-white p-4 sm:p-5 min-h-[210px] flex flex-col justify-between">
            {screenState === 'ideal' && (
              <div key="scr-ideal" className="animate-ui-fade space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-gray-200">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900">Jadwal Evaluasi Kelas 302</h4>
                    <div className="flex items-center gap-2 text-[11px] text-gray-500 mt-0.5 tabular-nums">
                      <span>3 sesi aktif</span>
                      <span aria-hidden="true">·</span>
                      <span>32 peserta terdaftar</span>
                      {retryCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-700 font-medium">Dipulihkan ({retryCount}×)</span>
                        </>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleScreenRetry}
                    className={ACTION_BTN_SECONDARY}
                  >
                    <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                    <span>Muat Ulang</span>
                  </button>
                </div>

                <div className="divide-y divide-gray-100">
                  {[
                    { title: 'Kuis Limit & Kontinuitas', meta: 'Senin · 09:00 WIB · 28/32 selesai', status: 'Siap' },
                    { title: 'Praktikum Induksi Elektromagnetik', meta: 'Rabu · 11:00 WIB · Lab Fisika B', status: 'Berjalan' },
                    { title: 'Evaluasi Akhir Semester', meta: 'Jumat · 13:30 WIB · Terjadwal', status: 'Terjadwal' },
                  ].map((row) => (
                    <div key={row.title} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-semibold text-gray-900 truncate">{row.title}</div>
                        <div className="text-[11px] text-gray-500 tabular-nums">{row.meta}</div>
                      </div>
                      <span className="text-[11px] font-semibold text-emerald-700 shrink-0">{row.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {screenState === 'loading' && (
              <UiSkeletonGroup
                key="scr-loading"
                label="Memuat jadwal evaluasi..."
                className="animate-ui-fade space-y-4"
              >
                <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-gray-200">
                  <div className="space-y-1.5">
                    <UiSkeleton variant="text" className="h-4 w-48" />
                    <UiSkeleton variant="text" className="h-2.5 w-36" />
                  </div>
                  <UiSkeleton variant="pill" className="h-9 w-28" />
                </div>
                <div className="space-y-3">
                  {[0, 1, 2].map((idx) => (
                    <div key={idx} className="flex items-center justify-between gap-3 py-1">
                      <div className="space-y-1.5 flex-1">
                        <UiSkeleton variant="text" className={`h-3.5 ${idx === 1 ? 'w-56' : 'w-44'}`} />
                        <UiSkeleton variant="text" className="h-2.5 w-40" />
                      </div>
                      <UiSkeleton variant="text" className="h-3 w-14" />
                    </div>
                  ))}
                </div>
              </UiSkeletonGroup>
            )}

            {screenState === 'empty' && (
              <div
                key="scr-empty"
                className="animate-ui-fade flex-1 flex flex-col items-center justify-center text-center py-4 space-y-2.5"
              >
                <div className="w-10 h-10 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center">
                  <Inbox className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-gray-900">Belum Ada Jadwal Evaluasi</h4>
                  <p className="text-[11.5px] text-gray-500 max-w-sm">
                    Kelas 302 belum memiliki sesi ujian untuk minggu ini. Buat jadwal pertama untuk mengundang peserta.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    playUiMotionSound('success');
                    setScreenState('ideal');
                    triggerToast('Jadwal Dibuat', 'Contoh jadwal evaluasi ditambahkan.', 'success');
                  }}
                  className={ACTION_BTN_PRIMARY}
                >
                  <Plus className="w-4 h-4 shrink-0" />
                  <span>Buat Jadwal</span>
                </button>
              </div>
            )}

            {screenState === 'partial' && (
              <div key="scr-partial" className="animate-ui-fade space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900">Penyiapan Kelas Belum Lengkap</h4>
                    <div className="text-[11px] text-gray-500 tabular-nums mt-0.5">
                      {completedStepsCount} dari {partialSteps.length} langkah selesai · Klik item untuk simulasi
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#ee2e65] tabular-nums">
                    {Math.round((completedStepsCount / partialSteps.length) * 100)}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#ee2e65] transition-[width] duration-[240ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
                    style={{ width: `${(completedStepsCount / partialSteps.length) * 100}%` }}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {partialSteps.map((step) => (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => {
                        playUiMotionSound('tick');
                        setPartialSteps((prev) =>
                          prev.map((s) => (s.id === step.id ? { ...s, done: !s.done } : s))
                        );
                      }}
                      className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                        step.done
                          ? 'border-emerald-200 bg-emerald-50/45 text-emerald-950'
                          : 'border-dashed border-gray-300 bg-gray-50/60 text-gray-700 hover:border-gray-400'
                      }`}
                    >
                      {step.done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                      )}
                      <span className="font-medium text-[12px]">{step.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {screenState === 'error' && (
              <div
                key="scr-error"
                className="animate-ui-shake flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50/65 p-4"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="text-sm font-semibold text-rose-950">Gagal Mengambil Jadwal (HTTP 503)</h4>
                    <p className="text-[11.5px] text-rose-800 leading-relaxed max-w-md">
                      Server akademik tidak merespons dalam 10 detik. Data lokal Anda tetap aman dan belum dihapus.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleScreenRetry}
                  className="ui-btn-no-jump h-9 px-4 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-[13px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>Coba Lagi</span>
                </button>
              </div>
            )}

            {screenState === 'offline' && (
              <div key="scr-offline" className="animate-ui-fade space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5 text-amber-950">
                    <WifiOff className="w-4 h-4 text-amber-700 shrink-0" />
                    <div>
                      <div className="font-semibold">Mode Offline · Menampilkan Cache Lokal</div>
                      <div className="text-[11px] text-amber-800 tabular-nums">
                        2 perubahan diantrekan dan akan dikirim otomatis saat koneksi pulih.
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playUiMotionSound('success');
                      setScreenState('ideal');
                      triggerToast('Koneksi Pulih', '2 perubahan offline berhasil disinkronkan.', 'success');
                    }}
                    className={ACTION_BTN_SECONDARY}
                  >
                    <UploadCloud className="w-3.5 h-3.5 shrink-0" />
                    <span>Sinkronkan Sekarang</span>
                  </button>
                </div>
                <div className="text-[11.5px] text-gray-500 flex items-center gap-2">
                  <span>Snapshot terakhir · 09:30 WIB</span>
                  <span aria-hidden="true">·</span>
                  <span>Antrean lokal siap</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </UiDocSection>

      {/* 3. WORKFLOW & RECORD LIFECYCLE STATES (UPDATED FROM 4 STATIC BOXES TO 8 INTERACTIVE STATES) */}
      <UiDocSection
        id="st-verified"
        title="Workflow & Record States (Draft · Pending · Syncing · Verified · Warning · Rejected · Read-Only · Archived)"
        description="Status siklus hidup rekaman dan dokumen yang diperluas dari 4 kartu statis menjadi 8 status interaktif lengkap dengan alur transisi aksi."
        classesHint="Status card + leading semantic icon + metadata teks polos + aksi transisi"
        codeSnippet={`<div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/65 flex items-center justify-between gap-3">
  <div className="flex items-start gap-2.5">
    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
    <div>
      <div className="font-semibold text-emerald-950">State: Terverifikasi</div>
      <div className="text-xs text-emerald-800">Disetujui · 22 Des 2026</div>
    </div>
  </div>
  <button onClick={lockReadOnly}>Kunci Read-Only</button>
</div>`}
      >
        {/* Preserve legacy deep-link anchors smoothly */}
        <span id="st-syncing" className="sr-only" aria-hidden="true" />
        <span id="st-readonly" className="sr-only" aria-hidden="true" />
        <span id="st-archived" className="sr-only" aria-hidden="true" />

        <div className="space-y-4 text-xs">
          {/* Interactive Featured Transition Banner */}
          <div
            key={activeRecordMeta.id}
            className={`animate-ui-fade p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${activeRecordMeta.containerClass}`}
          >
            <div className="flex items-start gap-3">
              <ActiveRecordIcon className={`w-4 h-4 shrink-0 mt-0.5 ${activeRecordMeta.iconClass}`} />
              <div className="space-y-0.5">
                <div className="font-semibold text-[13px]">{activeRecordMeta.shortTitle}</div>
                <p className="text-[11.5px] opacity-85 leading-relaxed">{activeRecordMeta.description}</p>
                <div className="text-[11px] opacity-70 pt-0.5 tabular-nums">{activeRecordMeta.meta}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleAdvanceRecordState(activeRecordMeta.id)}
              className="h-8 px-3.5 rounded-full bg-white/95 hover:bg-white border border-black/[0.10] text-gray-900 font-semibold whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
            >
              {activeRecordMeta.actionLabel}
            </button>
          </div>

          {/* Interactive 8-State Catalog Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {RECORD_STATES.map((item) => {
              const Icon = item.icon;
              const isSelected = recordState === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    playUiMotionSound('tick');
                    setRecordState(item.id);
                  }}
                  className={`text-left p-3 rounded-xl border transition-all duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] flex flex-col justify-between gap-2 cursor-pointer ${
                    item.containerClass
                  } ${isSelected ? 'ring-2 ring-[#ee2e65]/30 border-[#ee2e65]' : 'hover:shadow-xs'}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[12px]">
                      <Icon className={`w-3.5 h-3.5 shrink-0 ${item.iconClass}`} />
                      <span>{item.label}</span>
                    </span>
                    {isSelected && <Sparkles className="w-3 h-3 text-[#ee2e65] shrink-0" />}
                  </div>
                  <div className="text-[10.5px] opacity-75 truncate tabular-nums">{item.meta}</div>
                </button>
              );
            })}
          </div>
        </div>
      </UiDocSection>

      {/* 4. CONNECTIVITY & PERMISSION STATES */}
      <UiDocSection
        id="st-connection"
        title="Connectivity & Permission States"
        description="Membedakan status jaringan (Online / Reconnecting / Offline) serta tingkat akses pengguna (Editor / Viewer / Restricted) secara jujur dan jelas."
        classesHint="Wifi / WifiOff / RefreshCw | Lock / ShieldAlert"
        codeSnippet={`{network === 'offline' && (
  <div className="px-3.5 py-2.5 rounded-xl border border-rose-200 bg-rose-50/70 flex items-center gap-2">
    <WifiOff className="w-4 h-4 text-rose-600" /> Koneksi terputus — perubahan disimpan di antrean lokal.
  </div>
)}`}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* Connectivity Block */}
          <div className="rounded-xl border border-gray-300 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-gray-900">Status Koneksi</span>
              <div className="inline-flex items-center gap-1 rounded-lg bg-gray-100 p-0.5">
                {(['online', 'reconnecting', 'offline'] as const).map((net) => (
                  <button
                    key={net}
                    type="button"
                    onClick={() => setNetworkState(net)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium capitalize cursor-pointer transition-colors ${
                      networkState === net
                        ? 'bg-white text-gray-900 shadow-2xs font-semibold'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {net}
                  </button>
                ))}
              </div>
            </div>

            {networkState === 'online' && (
              <div className="animate-ui-fade p-3 rounded-xl border border-emerald-200 bg-emerald-50/60 text-emerald-950 flex items-center gap-2.5">
                <Wifi className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <div className="font-semibold">Terhubung ke Server</div>
                  <div className="text-[11px] text-emerald-800">Sinkronisasi real-time aktif · Semua perubahan tersimpan.</div>
                </div>
              </div>
            )}

            {networkState === 'reconnecting' && (
              <div className="animate-ui-fade p-3 rounded-xl border border-amber-200 bg-amber-50/70 text-amber-950 flex items-center gap-2.5">
                <RefreshCw className="w-4 h-4 text-amber-600 animate-spin shrink-0" />
                <div>
                  <div className="font-semibold">Menyambungkan Ulang...</div>
                  <div className="text-[11px] text-amber-800 tabular-nums">Percobaan ulang ke-2 dalam 3 detik.</div>
                </div>
              </div>
            )}

            {networkState === 'offline' && (
              <div className="animate-ui-shake p-3 rounded-xl border border-rose-200 bg-rose-50/70 text-rose-950 flex items-center gap-2.5">
                <WifiOff className="w-4 h-4 text-rose-600 shrink-0" />
                <div>
                  <div className="font-semibold">Sedang Offline</div>
                  <div className="text-[11px] text-rose-800">Mode baca aktif · Mutasi baru masuk ke antrean sinkronisasi.</div>
                </div>
              </div>
            )}
          </div>

          {/* Permission / Access Block */}
          <div className="rounded-xl border border-gray-300 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-gray-900">Status Hak Akses</span>
              <div className="inline-flex items-center gap-1 rounded-lg bg-gray-100 p-0.5">
                {(['editor', 'viewer', 'restricted'] as const).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setAccessRole(role)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium capitalize cursor-pointer transition-colors ${
                      accessRole === role
                        ? 'bg-white text-gray-900 shadow-2xs font-semibold'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>

            {accessRole === 'editor' && (
              <div className="animate-ui-fade p-3 rounded-xl border border-emerald-200 bg-emerald-50/60 text-emerald-950 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <div className="font-semibold">Akses Penuh (Editor)</div>
                    <div className="text-[11px] text-emerald-800">Dapat menyunting, menerbitkan, dan menghapus item.</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => triggerToast('Edit Aktif', 'Perubahan modul diizinkan.', 'success')}
                  className="px-3 py-1 rounded-full bg-white border border-emerald-200 text-emerald-900 font-semibold cursor-pointer shrink-0"
                >
                  Edit
                </button>
              </div>
            )}

            {accessRole === 'viewer' && (
              <div className="animate-ui-fade p-3 rounded-xl border border-gray-300 bg-gray-50 text-gray-800 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5">
                  <Lock className="w-4 h-4 text-gray-500 shrink-0" />
                  <div>
                    <div className="font-semibold">Mode Baca Saja (Viewer)</div>
                    <div className="text-[11px] text-gray-600">Kontrol ubah dinonaktifkan oleh kebijakan peran.</div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled
                  className="px-3 py-1 rounded-full bg-gray-200 text-gray-500 font-semibold cursor-not-allowed shrink-0"
                >
                  Edit
                </button>
              </div>
            )}

            {accessRole === 'restricted' && (
              <div className="animate-ui-fade p-3 rounded-xl border border-rose-200 bg-rose-50/70 text-rose-950 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5">
                  <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                  <div>
                    <div className="font-semibold">Akses Dibatasi (403)</div>
                    <div className="text-[11px] text-rose-800">Hanya Koordinator Program yang dapat membuka modul ini.</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => triggerToast('Permintaan Dikirim', 'Notifikasi izin dikirim ke koordinator.', 'info')}
                  className="px-3 py-1 rounded-full bg-rose-600 text-white font-semibold hover:bg-rose-700 cursor-pointer shrink-0"
                >
                  Minta Izin
                </button>
              </div>
            )}
          </div>
        </div>
      </UiDocSection>
    </UiDocPage>
  );
};
