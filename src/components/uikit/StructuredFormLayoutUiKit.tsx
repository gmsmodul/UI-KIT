import React, { useState, useRef } from 'react';
import {
  Bold,
  Italic,
  Underline,
  List,
  X,
  CheckCircle2,
  Link2,
  Palette,
  FileText,
  Sparkles,
  RotateCcw,
  ChevronDown,
  EyeOff,
  Lock,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UiDocSection } from './UiDocBlock';
import { CustomSelect, CustomSelectOption } from '../ui/CustomSelect';
import { ValidatedField, ValidatedInput, useValidationShake } from '../ui/ValidatedField';
import { playUiMotionSound } from '../../utils/uiMotionSound';

const LINK_PAGE_OPTIONS: CustomSelectOption[] = [
  { value: '', label: 'Tidak ada tautan halaman' },
  { value: '/panduan/visi-misi', label: 'Panduan · Visi & Misi GMS II', meta: 'Hal. 4' },
  { value: '/panduan/kurikulum', label: 'Panduan · Struktur Kurikulum', meta: 'Hal. 12' },
  { value: '/panduan/evaluasi', label: 'Panduan · Evaluasi & Kelulusan', meta: 'Hal. 28' },
  { value: '/panduan/kontak', label: 'Panduan · Kontak & Bantuan', meta: 'Hal. 40' },
];

const DEFAULT_CTA_LABELS: Record<string, string> = {
  '/panduan/visi-misi': 'Lihat Visi & Misi',
  '/panduan/kurikulum': 'Buka Struktur Kurikulum',
  '/panduan/evaluasi': 'Baca Kriteria Evaluasi',
  '/panduan/kontak': 'Hubungi Tim Dukungan',
};

const ACCENT_COLOR_OPTIONS: CustomSelectOption[] = [
  { value: 'rose', label: 'Rose (Brand)', dotColor: '#ee2e65', meta: '#EE2E65' },
  { value: 'emerald', label: 'Emerald (Sukses)', dotColor: '#10b981', meta: '#10B981' },
  { value: 'indigo', label: 'Indigo (Informasi)', dotColor: '#6366f1', meta: '#6366F1' },
  { value: 'amber', label: 'Amber (Sorotan)', dotColor: '#f59e0b', meta: '#F59E0B' },
  { value: 'slate', label: 'Slate (Netral)', dotColor: '#64748b', meta: '#64748B' },
];

const ACCENT_MAP: Record<string, { hex: string; softBg: string; label: string }> = {
  rose: { hex: '#ee2e65', softBg: 'rgba(238, 46, 101, 0.10)', label: 'Rose (Brand)' },
  emerald: { hex: '#10b981', softBg: 'rgba(16, 185, 129, 0.10)', label: 'Emerald (Sukses)' },
  indigo: { hex: '#6366f1', softBg: 'rgba(99, 102, 241, 0.10)', label: 'Indigo (Informasi)' },
  amber: { hex: '#f59e0b', softBg: 'rgba(245, 158, 11, 0.12)', label: 'Amber (Sorotan)' },
  slate: { hex: '#64748b', softBg: 'rgba(100, 116, 139, 0.12)', label: 'Slate (Netral)' },
};

const INITIAL_FORM_STATE = {
  sectionName: 'Pedoman Operasional Kelas & Kehadiran',
  pdfPage: '14',
  officialContent:
    'Setiap peserta wajib mengikuti minimal **80% sesi aktif** pada Platform GMS II Rev II.\n- Verifikasi kehadiran dilakukan maksimal 15 menit setelah sesi dimulai.\n- Pengumpulan tugas evaluasi mengacu pada jadwal resmi kelas.',
  linkPage: '',
  linkButtonLabel: '',
  accentColor: 'rose',
};

const FORM_CODE_SNIPPET = `<form className="rounded-xl border border-[#D1D5DB] bg-white overflow-hidden">
  {/* Header modal dengan latar subtle */}
  <div className="px-6 py-4 bg-[#F9FAFB] border-b border-[#E5E7EB]">
    <h4 className="text-base font-semibold text-gray-900">Edit bagian dokumen</h4>
  </div>

  {/* Body · 8pt rhythm (space-y-6 = 24px, label-input mb-2 = 8px) */}
  <div className="p-6 space-y-6">
    {/* Kelompok 1: Informasi utama (rasio 9:3 / 75%:25%) */}
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
      <div className="sm:col-span-9 space-y-2">
        <label className="text-[13.5px] font-medium text-[#374151]">Nama bagian</label>
        <input className="w-full px-3.5 py-2.5 rounded-lg border border-[#D1D5DB] focus:border-[#ee2e65] focus:ring-2 focus:ring-[#ee2e65]/20" />
      </div>
      <div className="sm:col-span-3 space-y-2">
        <label className="text-[13.5px] font-medium text-[#374151]">Halaman PDF</label>
        <input inputMode="numeric" className="w-full px-3.5 py-2.5 rounded-lg border border-[#D1D5DB] focus:border-[#ee2e65] focus:ring-2 focus:ring-[#ee2e65]/20" />
      </div>
    </div>

    {/* Isi resmi + mini formatting toolbar (B, I, U, List) */}
    <div className="space-y-2">
      <label className="text-[13.5px] font-medium text-[#374151]">Isi resmi Platform GMS II Rev II</label>
      <div className="rounded-lg border border-[#D1D5DB] focus-within:border-[#ee2e65] focus-within:ring-2 focus-within:ring-[#ee2e65]/20 overflow-hidden">
        <div className="px-2 py-1.5 bg-[#F9FAFB] border-b border-[#E5E7EB] flex items-center gap-1">
          {/* B, I, U, List buttons with 44px touch target */}
        </div>
        <textarea rows={4} className="w-full px-3.5 py-3 text-[13.5px] leading-[1.5] outline-none" />
      </div>
    </div>

    {/* Kelompok 2: Pengaturan tautan (Opsional) · 50%:50% dalam subtle container */}
    <div className="rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] p-4 sm:p-6 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <CustomSelect ... /> {/* pr-4 (16px) chevron breathing room */}
        <input disabled={!linkPage} placeholder="Label tombol tautan" />
      </div>
    </div>

    {/* Kelompok 3: Tampilan & gaya dengan indikator color dot */}
    <CustomSelect
      options={[{ value: 'rose', label: 'Rose (Brand)', dotColor: '#ee2e65' }]}
      value={accentColor}
      onChange={setAccentColor}
    />
  </div>

  {/* Footer modal · Rule 5: 1 main CTA */}
  <div className="px-6 py-4 bg-[#F9FAFB] border-t border-[#E5E7EB] flex justify-end gap-2">
    <button type="button" className="touch-target-44 px-4 h-10 rounded-lg border border-[#D1D5DB]">Batal</button>
    <button type="submit" className="touch-target-44 px-5 h-10 rounded-lg bg-[#ee2e65] text-white font-semibold">Simpan bagian</button>
  </div>
</form>`;

export const StructuredFormLayoutSection: React.FC = () => {
  const { triggerToast } = useApp();
  const [comparisonMode, setComparisonMode] = useState<'after' | 'before'>('after');
  const [emptyLinkBehavior, setEmptyLinkBehavior] = useState<'disable' | 'hide'>('disable');

  const [sectionName, setSectionName] = useState(INITIAL_FORM_STATE.sectionName);
  const [pdfPage, setPdfPage] = useState(INITIAL_FORM_STATE.pdfPage);
  const [officialContent, setOfficialContent] = useState(INITIAL_FORM_STATE.officialContent);
  const [linkPage, setLinkPage] = useState(INITIAL_FORM_STATE.linkPage);
  const [linkButtonLabel, setLinkButtonLabel] = useState(INITIAL_FORM_STATE.linkButtonLabel);
  const [accentColor, setAccentColor] = useState(INITIAL_FORM_STATE.accentColor);
  const [savedSnapshot, setSavedSnapshot] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const {
    errors,
    shakeSeq,
    triggerValidationErrors,
    clearFieldError,
    resetValidation,
  } = useValidationShake();

  const activeAccent = ACCENT_MAP[accentColor] || ACCENT_MAP.rose;
  const hasLink = Boolean(linkPage);

  const handleLinkPageChange = (nextVal: string) => {
    setLinkPage(nextVal);
    if (!nextVal) {
      setLinkButtonLabel('');
    } else if (!linkButtonLabel.trim()) {
      setLinkButtonLabel(DEFAULT_CTA_LABELS[nextVal] || 'Buka tautan');
    }
  };

  const applyFormat = (format: 'bold' | 'italic' | 'underline' | 'list') => {
    const el = textareaRef.current;
    if (!el) return;

    const start = el.selectionStart ?? officialContent.length;
    const end = el.selectionEnd ?? officialContent.length;
    const selected = officialContent.slice(start, end);

    let nextValue = officialContent;
    let nextSelStart = start;
    let nextSelEnd = end;

    if (format === 'list') {
      if (selected) {
        const lines = selected
          .split('\n')
          .map((line) => (line.trim().startsWith('- ') ? line : `- ${line}`))
          .join('\n');
        nextValue = officialContent.slice(0, start) + lines + officialContent.slice(end);
        nextSelStart = start;
        nextSelEnd = start + lines.length;
      } else {
        const prefix = start > 0 && officialContent[start - 1] !== '\n' ? '\n- ' : '- ';
        const sample = 'Poin baru';
        nextValue = officialContent.slice(0, start) + prefix + sample + officialContent.slice(end);
        nextSelStart = start + prefix.length;
        nextSelEnd = nextSelStart + sample.length;
      }
    } else {
      const tokens: Record<'bold' | 'italic' | 'underline', [string, string, string]> = {
        bold: ['**', '**', 'teks tebal'],
        italic: ['_', '_', 'teks miring'],
        underline: ['<u>', '</u>', 'garis bawah'],
      };
      const [openTok, closeTok, fallbackText] = tokens[format];
      const inner = selected || fallbackText;
      nextValue = officialContent.slice(0, start) + openTok + inner + closeTok + officialContent.slice(end);
      nextSelStart = start + openTok.length;
      nextSelEnd = nextSelStart + inner.length;
    }

    setOfficialContent(nextValue);
    clearFieldError('officialContent');
    playUiMotionSound('tick');

    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(nextSelStart, nextSelEnd);
    });
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const key = e.key.toLowerCase();
    if (key === 'b') {
      e.preventDefault();
      applyFormat('bold');
    } else if (key === 'i') {
      e.preventDefault();
      applyFormat('italic');
    } else if (key === 'u') {
      e.preventDefault();
      applyFormat('underline');
    }
  };

  const handleReset = () => {
    setSectionName(INITIAL_FORM_STATE.sectionName);
    setPdfPage(INITIAL_FORM_STATE.pdfPage);
    setOfficialContent(INITIAL_FORM_STATE.officialContent);
    setLinkPage(INITIAL_FORM_STATE.linkPage);
    setLinkButtonLabel(INITIAL_FORM_STATE.linkButtonLabel);
    setAccentColor(INITIAL_FORM_STATE.accentColor);
    setSavedSnapshot(null);
    resetValidation();
    playUiMotionSound('tick');
    triggerToast('Form Direset', 'Isian dikembalikan ke contoh awal.', 'info');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string | undefined> = {};

    if (!sectionName.trim()) {
      nextErrors.sectionName = 'Nama bagian wajib diisi agar struktur dokumen mudah dipindai.';
    }
    if (!pdfPage.trim() || !/^\d+$/.test(pdfPage.trim()) || Number(pdfPage) < 1) {
      nextErrors.pdfPage = 'Masukkan nomor halaman berupa angka ≥ 1.';
    }
    if (officialContent.trim().length < 10) {
      nextErrors.officialContent = 'Isi resmi minimal 10 karakter agar informatif.';
    }

    const invalid = triggerValidationErrors(nextErrors);
    if (invalid.length > 0) {
      playUiMotionSound('land');
      triggerToast('Periksa Isian Form', 'Lengkapi bidang yang ditandai terlebih dahulu.', 'error');
      return;
    }

    const summary = `${sectionName.trim()} (Hal. ${pdfPage.trim()} · ${activeAccent.label})`;
    setSavedSnapshot(summary);
    playUiMotionSound('success');
    triggerToast('Bagian Disimpan', summary, 'success');
  };

  return (
    <UiDocSection
      id="fl-structured-modal"
      title="Structured Modal Form (3-Group, Sentence Case & 8pt Rules)"
      description="Pola form modal terstruktur: label Sentence Case 13.5px (#374151), proporsi grid 75:25 untuk informasi utama, kontainer subtle 50:50 untuk tautan opsional dengan auto-disable/hide, color dot pada warna aksen, toolbar mini B/I/U/List, serta kepatuhan penuh 5 Core UI/UX Rules (8pt, kontras ≥4.5:1, 44pt touch target, 1.5 line-height, dan 1 CTA utama)."
      classesHint="space-y-6 (24px) · label-to-input space-y-2 (8px) · sm:col-span-9 / sm:col-span-3 · rounded-lg border-[#D1D5DB] focus:border-[#ee2e65] focus:ring-[#ee2e65]/20 · pr-4 select chevron · touch-target-44"
      codeSnippet={FORM_CODE_SNIPPET}
      actions={
        <div
          role="tablist"
          aria-label="Bandingkan sebelum dan sesudah"
          className="inline-flex items-center p-1 rounded-lg bg-gray-100 dark:bg-[#1E222B] border border-gray-200 dark:border-white/[0.10] text-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={comparisonMode === 'after'}
            onClick={() => {
              playUiMotionSound('tick');
              setComparisonMode('after');
            }}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer ${
              comparisonMode === 'after'
                ? 'bg-white dark:bg-[#2E3440] text-[#9D113C] dark:text-[#fbc2d4] shadow-xs'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            Sesudah (Terstruktur)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={comparisonMode === 'before'}
            onClick={() => {
              playUiMotionSound('tick');
              setComparisonMode('before');
            }}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer ${
              comparisonMode === 'before'
                ? 'bg-white dark:bg-[#2E3440] text-gray-900 dark:text-white shadow-xs'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            Sebelum (Padat & ALL CAPS)
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {comparisonMode === 'after' ? (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="max-w-3xl rounded-xl border border-[#D1D5DB] dark:border-white/[0.14] bg-white dark:bg-[#15181E] shadow-layered overflow-hidden"
          >
            {/* Modal Header · Subtle background (#F9FAFB) */}
            <div className="px-6 py-4 bg-[#F9FAFB] dark:bg-[#1E222B] border-b border-[#E5E7EB] dark:border-white/[0.10] flex items-start justify-between gap-4">
              <div className="space-y-0.5 min-w-0">
                <h4 className="text-base font-semibold text-gray-900 dark:text-[#F3F4F6] tracking-tight leading-[1.4]">
                  Edit bagian dokumen
                </h4>
                <p className="text-[13px] text-[#525866] dark:text-gray-400 leading-[1.5]">
                  Perbarui konten resmi Platform GMS II Rev II, tautan opsional, dan warna aksen tampilan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => triggerToast('Pratinjau Modal', 'Tombol tutup memiliki area sentuh 44px.', 'info')}
                aria-label="Tutup modal edit bagian dokumen"
                className="touch-target-44 w-9 h-9 rounded-lg inline-flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200/70 dark:hover:bg-white/[0.08] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body · 24px (space-y-6) breathing room */}
            <div className="p-6 space-y-6">
              {/* KELOMPOK 1: INFORMASI UTAMA */}
              <div className="space-y-6">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#525866] dark:text-gray-400">
                  <FileText className="w-3.5 h-3.5 text-[#C11448] dark:text-[#f895b5]" />
                  <span>Informasi utama</span>
                </div>

                {/* 75% : 25% (9 col : 3 col of 12-grid) */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 sm:gap-6">
                  <ValidatedField
                    fieldId="gms-section-name"
                    label="Nama bagian"
                    required
                    error={errors.sectionName}
                    shakeSeq={shakeSeq.sectionName}
                    className="sm:col-span-9"
                  >
                    <ValidatedInput
                      id="gms-section-name"
                      type="text"
                      value={sectionName}
                      onChange={(e) => {
                        setSectionName(e.target.value);
                        clearFieldError('sectionName');
                      }}
                      hasError={Boolean(errors.sectionName)}
                      placeholder="Contoh: Pedoman Operasional Kelas"
                    />
                  </ValidatedField>

                  <ValidatedField
                    fieldId="gms-pdf-page"
                    label="Halaman PDF"
                    required
                    error={errors.pdfPage}
                    shakeSeq={shakeSeq.pdfPage}
                    className="sm:col-span-3"
                  >
                    <ValidatedInput
                      id="gms-pdf-page"
                      type="text"
                      inputMode="numeric"
                      value={pdfPage}
                      onChange={(e) => {
                        setPdfPage(e.target.value.replace(/[^\d]/g, ''));
                        clearFieldError('pdfPage');
                      }}
                      hasError={Boolean(errors.pdfPage)}
                      placeholder="14"
                      className="tabular-nums"
                    />
                  </ValidatedField>
                </div>

                {/* Isi resmi Platform GMS II Rev II · langsung di bawah dalam satu alur */}
                <ValidatedField
                  fieldId="gms-official-content"
                  label="Isi resmi Platform GMS II Rev II"
                  required
                  error={errors.officialContent}
                  shakeSeq={shakeSeq.officialContent}
                  hint="Sorot teks lalu klik B, I, U, atau List di toolbar atas untuk memformat — atau tekan pintasan Ctrl+B, Ctrl+I, dan Ctrl+U."
                >
                  <div
                    className={`rounded-lg border transition-[border-color,box-shadow] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] overflow-hidden ${
                      errors.officialContent
                        ? 'border-rose-500 ring-2 ring-rose-500/15 bg-rose-50/20 dark:bg-rose-500/10'
                        : 'border-[#D1D5DB] dark:border-white/[0.16] bg-white dark:bg-[#181B21] focus-within:border-[#ee2e65] focus-within:ring-2 focus-within:ring-[#ee2e65]/20'
                    }`}
                  >
                    {/* Mini Formatting Toolbar */}
                    <div className="px-2.5 py-1.5 bg-[#F9FAFB] dark:bg-[#1E222B] border-b border-[#E5E7EB] dark:border-white/[0.10] flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1" role="toolbar" aria-label="Toolbar pemformatan teks">
                        <button
                          type="button"
                          onClick={() => applyFormat('bold')}
                          title="Tebal (Ctrl+B)"
                          aria-label="Format tebal"
                          className="touch-target-44 w-8 h-8 rounded-md inline-flex items-center justify-center text-[#374151] dark:text-gray-200 hover:bg-gray-200/80 dark:hover:bg-white/[0.10] hover:text-gray-950 dark:hover:text-white transition-colors cursor-pointer"
                        >
                          <Bold className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => applyFormat('italic')}
                          title="Miring (Ctrl+I)"
                          aria-label="Format miring"
                          className="touch-target-44 w-8 h-8 rounded-md inline-flex items-center justify-center text-[#374151] dark:text-gray-200 hover:bg-gray-200/80 dark:hover:bg-white/[0.10] hover:text-gray-950 dark:hover:text-white transition-colors cursor-pointer"
                        >
                          <Italic className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => applyFormat('underline')}
                          title="Garis bawah (Ctrl+U)"
                          aria-label="Format garis bawah"
                          className="touch-target-44 w-8 h-8 rounded-md inline-flex items-center justify-center text-[#374151] dark:text-gray-200 hover:bg-gray-200/80 dark:hover:bg-white/[0.10] hover:text-gray-950 dark:hover:text-white transition-colors cursor-pointer"
                        >
                          <Underline className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-px h-4 bg-gray-300 dark:bg-white/[0.14] mx-1" aria-hidden="true" />
                        <button
                          type="button"
                          onClick={() => applyFormat('list')}
                          title="Daftar poin"
                          aria-label="Sisipkan daftar poin"
                          className="touch-target-44 w-8 h-8 rounded-md inline-flex items-center justify-center text-[#374151] dark:text-gray-200 hover:bg-gray-200/80 dark:hover:bg-white/[0.10] hover:text-gray-950 dark:hover:text-white transition-colors cursor-pointer"
                        >
                          <List className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-[11px] font-medium text-[#525866] dark:text-gray-400 tabular-nums pr-1">
                        {officialContent.length} karakter
                      </span>
                    </div>

                    <textarea
                      ref={textareaRef}
                      id="gms-official-content"
                      rows={4}
                      value={officialContent}
                      onChange={(e) => {
                        setOfficialContent(e.target.value);
                        clearFieldError('officialContent');
                      }}
                      onKeyDown={handleTextareaKeyDown}
                      aria-invalid={errors.officialContent ? true : undefined}
                      aria-describedby="gms-official-content-feedback"
                      placeholder="Tulis isi resmi bagian dokumen..."
                      className="w-full px-3.5 py-3 bg-transparent text-base sm:text-[13.5px] text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 leading-[1.5] outline-none resize-y min-h-[112px]"
                    />
                  </div>
                </ValidatedField>
              </div>

              {/* Divider */}
              <div className="border-t border-[#E5E7EB] dark:border-white/[0.08]" />

              {/* KELOMPOK 2: PENGATURAN TAUTAN (OPSIONAL) · Subtle container #F9FAFB */}
              <div className="rounded-xl bg-[#F9FAFB] dark:bg-[#1E222B] border border-[#E5E7EB] dark:border-white/[0.10] p-4 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#374151] dark:text-gray-200">
                    <Link2 className="w-3.5 h-3.5 text-[#C11448] dark:text-[#f895b5]" />
                    <span>Pengaturan tautan</span>
                    <span className="font-normal text-[#6B7280] dark:text-gray-400">(Opsional)</span>
                  </div>

                  {/* Mode preview: Nonaktifkan vs Sembunyikan saat tautan kosong */}
                  <div className="inline-flex items-center gap-1 text-[11px] text-[#525866] dark:text-gray-400">
                    <span className="mr-1">Saat kosong:</span>
                    <button
                      type="button"
                      onClick={() => {
                        playUiMotionSound('tick');
                        setEmptyLinkBehavior('disable');
                      }}
                      className={`px-2 py-1 rounded-md font-medium inline-flex items-center gap-1 transition-colors cursor-pointer ${
                        emptyLinkBehavior === 'disable'
                          ? 'bg-white dark:bg-[#2E3440] text-gray-900 dark:text-white border border-[#D1D5DB] dark:border-white/[0.14]'
                          : 'hover:text-gray-900 dark:hover:text-gray-200'
                      }`}
                    >
                      <Lock className="w-3 h-3" />
                      Nonaktifkan
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playUiMotionSound('tick');
                        setEmptyLinkBehavior('hide');
                      }}
                      className={`px-2 py-1 rounded-md font-medium inline-flex items-center gap-1 transition-colors cursor-pointer ${
                        emptyLinkBehavior === 'hide'
                          ? 'bg-white dark:bg-[#2E3440] text-gray-900 dark:text-white border border-[#D1D5DB] dark:border-white/[0.14]'
                          : 'hover:text-gray-900 dark:hover:text-gray-200'
                      }`}
                    >
                      <EyeOff className="w-3 h-3" />
                      Sembunyikan
                    </button>
                  </div>
                </div>

                {/* 50% : 50% Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                  <ValidatedField
                    fieldId="gms-link-page"
                    label="Tautan ke halaman"
                    optional
                    hint="Pilih halaman tujuan jika bagian ini memiliki tombol navigasi cepat."
                  >
                    <CustomSelect
                      value={linkPage}
                      onChange={handleLinkPageChange}
                      options={LINK_PAGE_OPTIONS}
                      ariaLabel="Tautan ke halaman (Opsional)"
                      className="w-full"
                    />
                  </ValidatedField>

                  {(hasLink || emptyLinkBehavior === 'disable') && (
                    <ValidatedField
                      fieldId="gms-link-label"
                      label="Label tombol tautan"
                      hint={
                        hasLink
                          ? 'Teks singkat yang tampil pada tombol aksi di kartu dokumen.'
                          : 'Otomatis aktif setelah Anda memilih tautan halaman di sebelah kiri.'
                      }
                      className="animate-ui-fade"
                    >
                      <input
                        id="gms-link-label"
                        type="text"
                        disabled={!hasLink}
                        value={linkButtonLabel}
                        onChange={(e) => setLinkButtonLabel(e.target.value)}
                        placeholder={hasLink ? 'Contoh: Baca Panduan Lengkap' : 'Pilih tautan terlebih dahulu'}
                        className={`w-full h-10 px-3.5 rounded-lg border text-base sm:text-[13.5px] leading-[1.5] outline-none transition-[border-color,background-color,box-shadow] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${
                          hasLink
                            ? 'bg-white dark:bg-[#181B21] border-[#D1D5DB] dark:border-white/[0.16] text-gray-900 dark:text-gray-100 focus:border-[#ee2e65] focus:ring-2 focus:ring-[#ee2e65]/20'
                            : 'bg-gray-100/90 dark:bg-[#15181E] border-[#E5E7EB] dark:border-white/[0.08] text-gray-500 dark:text-gray-500 cursor-not-allowed'
                        }`}
                      />
                    </ValidatedField>
                  )}
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-[#E5E7EB] dark:border-white/[0.08]" />

              {/* KELOMPOK 3: TAMPILAN / GAYA */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#525866] dark:text-gray-400">
                  <Palette className="w-3.5 h-3.5 text-[#C11448] dark:text-[#f895b5]" />
                  <span>Tampilan &amp; gaya</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <ValidatedField
                    fieldId="gms-accent-color"
                    label="Warna aksen"
                    hint="Menentukan garis tepi sorotan dan indikator bagian pada dokumen."
                  >
                    <CustomSelect
                      value={accentColor}
                      onChange={setAccentColor}
                      options={ACCENT_COLOR_OPTIONS}
                      ariaLabel="Pilih warna aksen"
                      className="w-full"
                    />
                  </ValidatedField>

                  {/* Live Accent Preview */}
                  <div className="h-10 px-3.5 rounded-lg border border-[#E5E7EB] dark:border-white/[0.10] bg-[#F9FAFB] dark:bg-[#1E222B] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-3 h-3 rounded-full shrink-0 ring-2 ring-white dark:ring-[#1E222B]"
                        style={{ backgroundColor: activeAccent.hex }}
                      />
                      <span className="text-[13px] font-medium text-[#374151] dark:text-gray-200 truncate">
                        Pratinjau · {activeAccent.label}
                      </span>
                    </div>
                    <span
                      className="text-[11px] font-semibold px-2 py-0.5 rounded-md tabular-nums shrink-0"
                      style={{
                        backgroundColor: activeAccent.softBg,
                        color: activeAccent.hex,
                      }}
                    >
                      Hal. {pdfPage || '—'}
                    </span>
                  </div>
                </div>
              </div>

              {savedSnapshot && (
                <div
                  role="status"
                  className="p-3.5 rounded-lg bg-emerald-50/80 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 flex items-center gap-2.5 text-[13px] text-emerald-800 dark:text-emerald-300 leading-[1.5] animate-ui-fade"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>
                    Tersimpan: <strong className="font-semibold">{savedSnapshot}</strong>
                    {hasLink && linkButtonLabel ? ` · Tautan "${linkButtonLabel}"` : ' · Tanpa tautan tambahan'}
                  </span>
                </div>
              )}
            </div>

            {/* Modal Footer · Subtle background & Rule 5 (One main button) */}
            <div className="px-6 py-4 bg-[#F9FAFB] dark:bg-[#1E222B] border-t border-[#E5E7EB] dark:border-white/[0.10] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="touch-target-44 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#525866] dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors cursor-pointer px-2 py-1.5 rounded-lg"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset isian
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => triggerToast('Dibatalkan', 'Perubahan belum disimpan.', 'info')}
                  className="touch-target-44 ui-btn-no-jump h-10 px-4 rounded-lg border border-[#D1D5DB] dark:border-white/[0.16] bg-white dark:bg-[#181B21] hover:bg-gray-50 dark:hover:bg-[#252A34] text-[13.5px] font-medium text-[#374151] dark:text-gray-200 transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="touch-target-44 ui-btn-no-jump h-10 px-5 rounded-lg bg-[#ee2e65] hover:bg-[#d82256] active:scale-[0.97] text-white text-[13.5px] font-semibold shadow-xs transition-[background-color,transform] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer"
                >
                  Simpan bagian
                </button>
              </div>
            </div>
          </form>
        ) : (
          /* BEFORE VIEW · Demonstrates the exact anti-patterns fixed above */
          <div className="max-w-3xl rounded-xl border border-rose-200/80 dark:border-rose-500/25 bg-white dark:bg-[#15181E] overflow-hidden">
            <div className="px-4 py-2.5 bg-rose-50/70 dark:bg-rose-500/10 border-b border-rose-200/70 dark:border-rose-500/20 flex items-center justify-between gap-2 text-xs text-[#9D113C] dark:text-[#fbc2d4]">
              <span className="font-semibold">
                Contoh sebelum perbaikan: label ALL CAPS, grid tak proporsional, kapsul sempit, panah mepet, 3 tombol solid bersaing
              </span>
            </div>

            <div className="p-4 space-y-2.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                    NAMA BAGIAN
                  </label>
                  <input
                    type="text"
                    readOnly
                    value="Pedoman Operasional Kelas"
                    className="w-full px-3 py-1.5 rounded-full border border-gray-200 dark:border-white/10 bg-white dark:bg-[#181B21] text-gray-700 dark:text-gray-300"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                    HALAMAN PDF
                  </label>
                  <input
                    type="text"
                    readOnly
                    value="14"
                    className="w-full px-3 py-1.5 rounded-full border border-gray-200 dark:border-white/10 bg-white dark:bg-[#181B21] text-gray-700 dark:text-gray-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                    TAUTAN KE HALAMAN (OPSIONAL)
                  </label>
                  <div className="relative">
                    <select
                      disabled
                      className="w-full appearance-none pl-3 pr-2 py-1.5 rounded-full border border-gray-200 dark:border-white/10 bg-white dark:bg-[#181B21] text-gray-600 dark:text-gray-400"
                    >
                      <option>Tidak ada tautan</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                    LABEL TOMBOL TAUTAN
                  </label>
                  <input
                    type="text"
                    readOnly
                    placeholder="Masih aktif walau tautan kosong..."
                    className="w-full px-3 py-1.5 rounded-full border border-gray-200 dark:border-white/10 bg-white dark:bg-[#181B21]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                  WARNA AKSEN
                </label>
                <div className="relative">
                  <select
                    disabled
                    className="w-full appearance-none pl-3 pr-2 py-1.5 rounded-full border border-gray-200 dark:border-white/10 bg-white dark:bg-[#181B21] text-gray-600 dark:text-gray-400"
                  >
                    <option>Rose (Brand)</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-1 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">
                  ISI RESMI PLATFORM GMS II REV II
                </label>
                <textarea
                  rows={3}
                  readOnly
                  value="Tanpa toolbar mini dan tanpa pemisah kelompok..."
                  className="w-full px-3 py-1.5 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-[#181B21] text-gray-500 leading-tight"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button type="button" disabled className="px-3 py-1.5 rounded-full bg-gray-800 text-white font-semibold opacity-80">
                  Reset
                </button>
                <button type="button" disabled className="px-3 py-1.5 rounded-full bg-indigo-600 text-white font-semibold opacity-80">
                  Pratinjau
                </button>
                <button type="button" disabled className="px-3 py-1.5 rounded-full bg-[#ee2e65] text-white font-semibold opacity-80">
                  Simpan
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Checklist Ringkas · 4 Perbaikan Form + 5 Core UI/UX Rules */}
        <div className="max-w-3xl grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-[#F9FAFB] dark:bg-[#1E222B] border border-[#E5E7EB] dark:border-white/[0.10] space-y-2">
            <div className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#C11448] dark:text-[#f895b5]" />
              <span>4 Pembaruan Form Layout</span>
            </div>
            <ul className="space-y-1.5 text-[#525866] dark:text-gray-400 leading-[1.5]">
              <li>• <strong className="text-[#374151] dark:text-gray-200">Sentence Case 13.5px</strong>: `#374151`, `(Opsional)` tak ditebalkan.</li>
              <li>• <strong className="text-[#374151] dark:text-gray-200">3 Kelompok &amp; Rasio 75:25</strong>: Informasi utama (9:3), Tautan 50:50 (`#F9FAFB`), Warna aksen + color dot.</li>
              <li>• <strong className="text-[#374151] dark:text-gray-200">Ruang Bernapas</strong>: Row gap `24px`, label-input `8px`, sudut `rounded-lg`, border `#D1D5DB` + Rose ring.</li>
              <li>• <strong className="text-[#374151] dark:text-gray-200">Detail Mikro</strong>: Chevron select `pr-4` (16px) &amp; toolbar mini `B / I / U / List`.</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-[#F9FAFB] dark:bg-[#1E222B] border border-[#E5E7EB] dark:border-white/[0.10] space-y-2">
            <div className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Selaras 5 Core UI/UX Rules</span>
            </div>
            <ul className="space-y-1.5 text-[#525866] dark:text-gray-400 leading-[1.5]">
              <li>• <strong className="text-[#374151] dark:text-gray-200">Space in eights</strong>: `8px` label, `16px` grid/padding, `24px` group gap.</li>
              <li>• <strong className="text-[#374151] dark:text-gray-200">Kontras ≥ 4.5:1</strong>: Label `#374151` (10.3:1), teks sekunder `#525866` &amp; `(Opsional)` `#6B7280` (4.8:1).</li>
              <li>• <strong className="text-[#374151] dark:text-gray-200">Tap targets 44pt</strong>: Tombol toolbar, select, tutup &amp; CTA memakai `.touch-target-44`.</li>
              <li>• <strong className="text-[#374151] dark:text-gray-200">Line height 1.5 &amp; 1 CTA</strong>: Teks nyaman dibaca + hanya 1 tombol solid utama (`Simpan bagian`).</li>
            </ul>
          </div>
        </div>
      </div>
    </UiDocSection>
  );
};
