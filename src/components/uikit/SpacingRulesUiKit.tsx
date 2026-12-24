import React, { useState } from 'react';
import { Ruler, Check, RotateCcw, Eye } from 'lucide-react';
import { UiDocSection } from './UiDocBlock';
import { playUiMotionSound } from '../../utils/uiMotionSound';
import {
  ACTION_BTN_PRIMARY,
  ACTION_BTN_SECONDARY,
} from '../../constants/buttonStyles';

interface SpacingRuleFlags {
  scale: boolean;
  grouping: boolean;
  singleMargin: boolean;
  uniformPadding: boolean;
  thumbSpace: boolean;
}

const ALL_ENABLED: SpacingRuleFlags = {
  scale: true,
  grouping: true,
  singleMargin: true,
  uniformPadding: true,
  thumbSpace: true,
};

const ALL_DISABLED: SpacingRuleFlags = {
  scale: false,
  grouping: false,
  singleMargin: false,
  uniformPadding: false,
  thumbSpace: false,
};

const RULE_META: {
  key: keyof SpacingRuleFlags;
  num: string;
  label: string;
  spec: string;
}[] = [
  { key: 'scale', num: '01', label: 'Satu skala', spec: '8 · 16 · 24px' },
  { key: 'grouping', num: '02', label: 'Kelompokin', spec: '8px dalam · 24px antar' },
  { key: 'singleMargin', num: '03', label: 'Satu margin', spec: 'Garis kiri-kanan sama' },
  { key: 'uniformPadding', num: '04', label: 'Padding rata', spec: '4 sisi card sama' },
  { key: 'thumbSpace', num: '05', label: 'Ruang jempol', spec: 'Tombol 48px · jarak 8px' },
];

export const SpacingRulesSection: React.FC = () => {
  const [rules, setRules] = useState<SpacingRuleFlags>(ALL_ENABLED);
  const [showGuides, setShowGuides] = useState(true);
  const [cardPadMode, setCardPadMode] = useState<'uneven' | '16' | '24'>('24');
  const [lastThumbAction, setLastThumbAction] = useState<string>('Simpan Perubahan');

  const allOn = Object.values(rules).every(Boolean);
  const activeCount = Object.values(rules).filter(Boolean).length;

  const toggleRule = (key: keyof SpacingRuleFlags) => {
    playUiMotionSound('tick');
    setRules((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleAll = () => {
    playUiMotionSound('pop');
    setRules(allOn ? ALL_DISABLED : ALL_ENABLED);
  };

  // Computed live spacing values for the "Same Content, Same Color, Only Spacing Changed" canvas
  const outerMarginX = rules.singleMargin ? 24 : 16;
  const headerOffset = rules.singleMargin ? 0 : 10;
  const cardOffset = rules.singleMargin ? 0 : -6;
  const actionOffset = rules.singleMargin ? 0 : 14;

  const betweenGroupsGap = rules.grouping ? 24 : rules.scale ? 16 : 11;
  const inGroupGap = rules.grouping ? 8 : rules.scale ? 16 : 19;

  const cardPaddingStyle: React.CSSProperties = rules.uniformPadding
    ? { padding: rules.scale ? '16px' : '16px' }
    : { padding: '10px 28px 22px 11px' };

  const buttonHeight = rules.thumbSpace ? 48 : 32;
  const buttonGap = rules.thumbSpace ? 8 : 3;

  return (
    <>
      {/* ========================================================= */}
      {/* 1. LIVE 5 SPACING RULES TRANSFORMER (BEFORE VS AFTER)     */}
      {/* ========================================================= */}
      <UiDocSection
        id="space-five-rules"
        title="5 Aturan Spacing (8 · 16 · 24) — Konten & Warna Sama"
        description="Layar berantakan bukan karena kurang ruang, tetapi karena angka spacing acak. Aktifkan atau matikan tiap aturan di bawah untuk melihat bagaimana konten dan warna yang identik langsung terlihat rapi hanya dengan memperbaiki spacing."
        classesHint="px-4 sm:px-6 (satu margin) | gap-2 (8px dalam grup) | gap-6 (24px antar grup) | p-4 / p-6 (padding rata 4 sisi) | h-12 gap-2 (tombol 48px, jarak 8px)"
        actions={
          <>
            <button
              type="button"
              onClick={() => {
                playUiMotionSound('tick');
                setShowGuides((v) => !v);
              }}
              className={`${ACTION_BTN_SECONDARY} h-8 px-3 text-xs`}
            >
              <Ruler className="w-3.5 h-3.5" />
              <span>{showGuides ? 'Sembunyikan Garis' : 'Garis Panduan'}</span>
            </button>
            <button
              type="button"
              onClick={toggleAll}
              className={`${ACTION_BTN_PRIMARY} h-8 px-3 text-xs`}
            >
              {allOn ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Lihat Acak (Before)</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Aktifkan Semua (5/5)</span>
                </>
              )}
            </button>
          </>
        }
        codeSnippet={`/* 5 Aturan Spacing (8 / 16 / 24 + Margin Tunggal + Padding Rata + Jempol 48/8) */
<div className="px-6 py-6 flex flex-col gap-6">       {/* 03. Satu margin 24px · 02. 24px antar grup */}
  <header className="flex flex-col gap-2">            {/* 02. 8px di dalam grup */}
    <h3 className="text-base font-semibold">Ringkasan Kelas</h3>
    <p className="text-xs text-gray-500">Batch 24 · 28 Peserta</p>
  </header>

  <div className="p-4 rounded-xl border flex flex-col gap-2"> {/* 04. Padding rata 16px di 4 sisi */}
    <span className="text-xs text-gray-500">Kehadiran Hari Ini</span>
    <span className="text-2xl font-bold tabular-nums">94.5%</span>
  </div>

  <div className="flex items-center gap-2">           {/* 05. Jarak antar tombol 8px */}
    <button className="h-12 flex-1 rounded-xl border">Batal</button>
    <button className="h-12 flex-1 rounded-xl bg-[#ee2e65] text-white">Simpan</button>
  </div>
</div>`}
      >
        <div className="space-y-6">
          {/* Interactive Rule Switches */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {RULE_META.map((rule) => {
              const active = rules[rule.key];
              return (
                <button
                  key={rule.key}
                  type="button"
                  onClick={() => toggleRule(rule.key)}
                  aria-pressed={active}
                  className={`text-left p-4 rounded-xl border transition-all duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer flex flex-col gap-2 ${
                    active
                      ? 'border-[#FBC2D4] dark:border-[#ee2e65]/40 bg-[#FEF1F5]/70 dark:bg-[#ee2e65]/12'
                      : 'border-gray-200 dark:border-white/[0.10] bg-gray-50/70 dark:bg-[#181B21] hover:border-gray-300 dark:hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-mono font-bold tabular-nums ${
                        active ? 'text-[#9D113C] dark:text-[#fbc2d4]' : 'text-gray-500 dark:text-gray-400'
                      }`}
                    >
                      {rule.num}
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        active
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-gray-500 dark:text-gray-400'
                      }`}
                    >
                      {active ? 'Aktif' : 'Acak'}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                      {rule.label}
                    </div>
                    <div className="text-[11px] text-gray-600 dark:text-gray-400 tabular-nums">
                      {rule.spec}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Live Screen Canvas */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Simulated Mobile/Card Screen */}
            <div className="lg:col-span-7 flex justify-center rounded-xl bg-gray-50/80 dark:bg-[#111318] border border-gray-200 dark:border-white/[0.08] p-4 sm:p-6">
              <div className="relative w-full max-w-[380px] rounded-2xl bg-white dark:bg-[#16191F] border border-gray-300/90 dark:border-white/[0.12] shadow-sm overflow-hidden">
                {/* Single Margin Visual Guide Lines */}
                {showGuides && (
                  <>
                    <div
                      aria-hidden="true"
                      style={{ left: `${outerMarginX}px` }}
                      className="pointer-events-none absolute top-0 bottom-0 border-l border-dashed border-[#ee2e65]/65 z-20 transition-all duration-200"
                    />
                    <div
                      aria-hidden="true"
                      style={{ right: `${outerMarginX}px` }}
                      className="pointer-events-none absolute top-0 bottom-0 border-r border-dashed border-[#ee2e65]/65 z-20 transition-all duration-200"
                    />
                  </>
                )}

                <div
                  style={{
                    paddingLeft: `${outerMarginX}px`,
                    paddingRight: `${outerMarginX}px`,
                    paddingTop: '24px',
                    paddingBottom: '24px',
                    gap: `${betweenGroupsGap}px`,
                  }}
                  className="flex flex-col transition-all duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
                >
                  {/* Group 1: Screen Title & Subtitle */}
                  <div
                    style={{
                      marginLeft: `${headerOffset}px`,
                      gap: `${inGroupGap}px`,
                    }}
                    className="flex flex-col transition-all duration-200"
                  >
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      Jadwal Sesi · Hari Ini
                    </div>
                    <h4 className="text-base font-semibold text-gray-900 dark:text-gray-100 leading-snug">
                      Evaluasi Modul Keselamatan Kerja
                    </h4>
                    <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                      Batch 24 · Ruang Simulasi B · 09.00 WIB
                    </p>
                  </div>

                  {/* Group Gap Indicator */}
                  {showGuides && (
                    <div className="-my-3 flex items-center justify-center">
                      <span className="text-[10px] font-mono text-[#9D113C] dark:text-[#fbc2d4] bg-[#FEF1F5] dark:bg-[#ee2e65]/15 px-2 py-0.5 rounded tabular-nums">
                        Antar grup: {betweenGroupsGap}px
                      </span>
                    </div>
                  )}

                  {/* Group 2: Uniform Card */}
                  <div
                    style={{
                      marginLeft: `${cardOffset}px`,
                      marginRight: `${-cardOffset}px`,
                      ...cardPaddingStyle,
                    }}
                    className="relative rounded-xl border border-gray-200 dark:border-white/[0.10] bg-[#FAFBFD] dark:bg-[#1B1F27] transition-all duration-200"
                  >
                    <div
                      style={{ gap: `${inGroupGap}px` }}
                      className="flex flex-col transition-all duration-200"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                          Kehadiran Peserta
                        </span>
                        <span className="text-xs font-mono text-gray-500 dark:text-gray-400 tabular-nums">
                          {rules.uniformPadding ? 'Pad 16px rata' : 'Pad 10/28/22/11'}
                        </span>
                      </div>
                      <div className="text-2xl font-bold text-gray-900 dark:text-white tabular-nums leading-tight">
                        26 / 28 Hadir
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                        Semua peserta sudah mengunggah daftar hadir sebelum sesi praktik dimulai.
                      </p>
                    </div>
                  </div>

                  {/* Group 3: Thumb-Friendly Action Row */}
                  <div
                    style={{
                      marginLeft: `${actionOffset}px`,
                      gap: `${buttonGap}px`,
                    }}
                    className="flex items-center transition-all duration-200"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        playUiMotionSound('tick');
                        setLastThumbAction('Tunda Sesi');
                      }}
                      style={{ height: `${buttonHeight}px` }}
                      className="flex-1 rounded-xl border border-gray-300 dark:border-white/[0.14] bg-white dark:bg-[#181B21] hover:bg-gray-50 dark:hover:bg-[#232730] text-xs font-semibold text-gray-800 dark:text-gray-200 transition-all duration-200 cursor-pointer whitespace-nowrap px-4"
                    >
                      Tunda
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playUiMotionSound('pop');
                        setLastThumbAction('Mulai Sesi');
                      }}
                      style={{ height: `${buttonHeight}px` }}
                      className="flex-1 rounded-xl bg-[#ee2e65] hover:bg-[#d82256] text-white text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap px-4"
                    >
                      Mulai Sesi
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Diagnostics Readout */}
            <div className="lg:col-span-5 rounded-xl border border-gray-200 dark:border-white/[0.08] bg-white dark:bg-[#16191F] p-4 sm:p-6 space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Audit Spacing Langsung
                  </h4>
                  <span className="text-xs font-mono font-semibold text-[#9D113C] dark:text-[#fbc2d4] tabular-nums">
                    {activeCount} / 5 aktif
                  </span>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Konten dan warna di sebelah kiri sama persis. Perubahan ketenangan visual datang sepenuhnya dari ritme 8/16/24, garis margin tunggal, padding 4 sisi rata, dan ruang jempol 48/8.
                </p>
              </div>

              <dl className="divide-y divide-gray-200 dark:divide-white/[0.08] text-xs">
                <div className="py-2 flex items-center justify-between gap-4">
                  <dt className="text-gray-600 dark:text-gray-400">01. Skala aktif</dt>
                  <dd className="font-mono font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                    {rules.scale ? '8, 16, 24px' : 'Acak (3, 11, 19, 28px)'}
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-4">
                  <dt className="text-gray-600 dark:text-gray-400">02. Dalam / antar grup</dt>
                  <dd className="font-mono font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                    {inGroupGap}px / {betweenGroupsGap}px
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-4">
                  <dt className="text-gray-600 dark:text-gray-400">03. Garis margin</dt>
                  <dd className="font-mono font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                    {rules.singleMargin ? `${outerMarginX}px lurus` : 'Meleset (+10 / -6 / +14px)'}
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-4">
                  <dt className="text-gray-600 dark:text-gray-400">04. Padding card</dt>
                  <dd className="font-mono font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                    {rules.uniformPadding ? '16px di 4 sisi' : '10 / 28 / 22 / 11px'}
                  </dd>
                </div>
                <div className="py-2 flex items-center justify-between gap-4">
                  <dt className="text-gray-600 dark:text-gray-400">05. Tombol & jarak</dt>
                  <dd className="font-mono font-semibold text-gray-900 dark:text-gray-100 tabular-nums">
                    {buttonHeight}px · gap {buttonGap}px
                  </dd>
                </div>
              </dl>

              <div className="text-xs text-gray-600 dark:text-gray-400">
                Aksi terakhir: <strong className="text-gray-900 dark:text-gray-100">{lastThumbAction}</strong>
              </div>
            </div>
          </div>
        </div>
      </UiDocSection>

      {/* ========================================================= */}
      {/* 2. PROXIMITY (8px IN-GROUP / 24px BETWEEN) & SINGLE MARGIN */}
      {/* ========================================================= */}
      <UiDocSection
        id="space-grouping-margin"
        title="Aturan 02 & 03 · Kelompokin (8 / 24) & Satu Margin"
        description="Elemen yang saling berkaitan diberi jarak 8px (gap-2), sedangkan blok yang berbeda dipisahkan 24px (gap-6 / space-y-6). Semua header, kartu, dan tombol memulai teks dari satu garis margin vertikal yang sama."
        classesHint="space-y-2 (8px dalam grup) | space-y-6 (24px antar grup) | px-4 sm:px-6 (satu margin)"
        codeSnippet={`/* 02. Kelompokin: 8px dalam grup, 24px antar grup
   03. Satu margin: semua blok mulai dari garis kiri px-6 yang sama */
<div className="px-6 py-6 space-y-6">
  <div className="space-y-2">
    <h4 className="text-sm font-semibold">Grup A · Informasi Utama</h4>
    <p className="text-xs text-gray-600">Label dan isi terikat rapat dengan 8px.</p>
  </div>
  <div className="space-y-2">
    <h4 className="text-sm font-semibold">Grup B · Pengaturan Tambahan</h4>
    <p className="text-xs text-gray-600">Terpisah 24px dari Grup A agar mata mudah memindai.</p>
  </div>
</div>`}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Proximity Visual */}
          <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] bg-gray-50/70 dark:bg-[#181B21] p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                02. Kelompokin · 8px vs 24px
              </span>
              <span className="font-mono text-gray-500 dark:text-gray-400 tabular-nums">
                gap-2 · gap-6
              </span>
            </div>

            <div className="rounded-xl bg-white dark:bg-[#15181E] border border-gray-200 dark:border-white/[0.08] p-4 flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-gray-900 dark:text-gray-100">Grup 1 · Identitas</span>
                  <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400 tabular-nums">8px</span>
                </div>
                <div className="h-8 rounded-lg bg-gray-100 dark:bg-[#1E222B] px-3 flex items-center text-xs text-gray-700 dark:text-gray-300">
                  Nama Lengkap Peserta
                </div>
                <div className="h-8 rounded-lg bg-gray-100 dark:bg-[#1E222B] px-3 flex items-center text-xs text-gray-700 dark:text-gray-300">
                  Nomor Registrasi
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2 border-t border-dashed border-[#FBC2D4] dark:border-[#ee2e65]/35">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-gray-900 dark:text-gray-100">Grup 2 · Jadwal</span>
                  <span className="font-mono text-[11px] text-[#9D113C] dark:text-[#fbc2d4] tabular-nums">24px antar grup</span>
                </div>
                <div className="h-8 rounded-lg bg-gray-100 dark:bg-[#1E222B] px-3 flex items-center text-xs text-gray-700 dark:text-gray-300">
                  Tanggal Pelatihan
                </div>
              </div>
            </div>
          </div>

          {/* Single Margin Visual */}
          <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] bg-gray-50/70 dark:bg-[#181B21] p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                03. Satu Margin · Garis Vertikal Sama
              </span>
              <span className="font-mono text-gray-500 dark:text-gray-400 tabular-nums">
                px-6 (24px)
              </span>
            </div>

            <div className="relative rounded-xl bg-white dark:bg-[#15181E] border border-gray-200 dark:border-white/[0.08] overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 left-6 border-l border-dashed border-[#ee2e65]/70 z-10"
              />
              <div className="px-6 py-4 border-b border-gray-200 dark:border-white/[0.08] text-xs font-semibold text-gray-900 dark:text-gray-100">
                Header Bar (mulai 24px)
              </div>
              <div className="p-6 space-y-2">
                <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Judul Konten (mulai 24px)
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Teks, tab header, isi kartu, hingga tombol aksi semuanya sejajar tepat pada rel 24px yang sama.
                </p>
              </div>
            </div>
          </div>
        </div>
      </UiDocSection>

      {/* ========================================================= */}
      {/* 3. UNIFORM 4-SIDE CARD PADDING & THUMB SPACE (48px / 8px) */}
      {/* ========================================================= */}
      <UiDocSection
        id="space-card-thumb"
        title="Aturan 04 & 05 · Padding Card Rata & Ruang Jempol (48 / 8)"
        description="Gunakan padding yang seragam pada keempat sisi kartu (16px atau 24px), dan pastikan tombol aksi utama nyaman untuk jempol dengan tinggi 48px (h-12) serta jarak antar tombol 8px (gap-2)."
        classesHint="p-4 / p-6 (card 4 sisi rata) | h-12 (48px tombol) + gap-2 (8px antar tombol) | .btn-thumb-row .btn-thumb-48"
        actions={
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-gray-100 dark:bg-[#1E222B]">
            {(
              [
                { id: 'uneven', label: 'Acak' },
                { id: '16', label: '16px Rata' },
                { id: '24', label: '24px Rata' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  playUiMotionSound('tick');
                  setCardPadMode(opt.id);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  cardPadMode === opt.id
                    ? 'bg-white dark:bg-[#2E3440] text-gray-900 dark:text-white shadow-2xs'
                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        }
        codeSnippet={`/* 04. Padding rata 4 sisi (16px / 24px) */
<div className="p-4 sm:p-6 rounded-xl border bg-white">...</div>

/* 05. Ruang jempol: tombol 48px (h-12), jarak antar tombol 8px (gap-2) */
<div className="btn-thumb-row">
  <button className="btn-thumb-48 px-6 rounded-xl border">Batal</button>
  <button className="btn-thumb-48 px-6 rounded-xl bg-[#ee2e65] text-white">Simpan</button>
</div>`}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Rule 04: Uniform 4-side card padding */}
          <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] bg-gray-50/70 dark:bg-[#181B21] p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                04. Padding Rata di 4 Sisi Card
              </span>
              <span className="font-mono text-gray-600 dark:text-gray-400 tabular-nums">
                {cardPadMode === 'uneven'
                  ? 'T:8 R:28 B:22 L:10'
                  : `T:${cardPadMode} R:${cardPadMode} B:${cardPadMode} L:${cardPadMode}`}
              </span>
            </div>

            <div className="rounded-xl border border-dashed border-[#FBC2D4] dark:border-[#ee2e65]/40 bg-[#FEF1F5]/65 dark:bg-[#ee2e65]/10">
              <div
                style={
                  cardPadMode === 'uneven'
                    ? { padding: '8px 28px 22px 10px' }
                    : { padding: `${cardPadMode}px` }
                }
                className="transition-all duration-200"
              >
                <div className="rounded-lg bg-white dark:bg-[#15181E] border border-gray-200 dark:border-white/[0.10] p-4 space-y-2">
                  <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">
                    Konten Kartu
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                    Area merah muda di sekeliling kartu menunjukkan jarak padding di keempat sisi.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Rule 05: Thumb space (48px buttons, 8px gap) */}
          <div className="rounded-xl border border-gray-200 dark:border-white/[0.08] bg-gray-50/70 dark:bg-[#181B21] p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                05. Ruang Jempol · Tombol 48px, Jarak 8px
              </span>
              <span className="font-mono text-emerald-700 dark:text-emerald-400 font-semibold tabular-nums">
                h-12 · gap-2
              </span>
            </div>

            <div className="rounded-xl bg-white dark:bg-[#15181E] border border-gray-200 dark:border-white/[0.10] p-4 space-y-4">
              <div className="btn-thumb-row">
                <button
                  type="button"
                  onClick={() => {
                    playUiMotionSound('tick');
                    setLastThumbAction('Batal (48px)');
                  }}
                  className="btn-thumb-48 flex-1 px-4 rounded-xl border border-gray-300 dark:border-white/[0.14] bg-white dark:bg-[#181B21] hover:bg-gray-50 dark:hover:bg-[#232730] text-xs font-semibold text-gray-800 dark:text-gray-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playUiMotionSound('pop');
                    setLastThumbAction('Simpan Perubahan (48px)');
                  }}
                  className="btn-thumb-48 flex-1 px-4 rounded-xl bg-[#ee2e65] hover:bg-[#d82256] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Simpan
                </button>
              </div>

              <div className="flex items-center justify-between text-[11px] text-gray-600 dark:text-gray-400 tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-[#ee2e65]" />
                  <span>Tinggi tombol: 48px · Jarak: 8px</span>
                </span>
                <span className="font-medium text-gray-900 dark:text-gray-100">
                  {lastThumbAction}
                </span>
              </div>
            </div>
          </div>
        </div>
      </UiDocSection>
    </>
  );
};
