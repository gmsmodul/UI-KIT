import React, { useState, useRef } from 'react';
import { X, Check, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PastelThemeKey } from '../../types';
import { useBottomSheetMotion } from '../../hooks/useBottomSheetMotion';
import { ACTION_BTN_PRIMARY, ACTION_BTN_SECONDARY } from '../../constants/buttonStyles';
import { ValidatedField, ValidatedInput, useValidationShake, ValidationErrors } from '../ui/ValidatedField';
import { playUiMotionSound } from '../../utils/uiMotionSound';

export const AddExamModal: React.FC = () => {
  const { isAddExamOpen, setIsAddExamOpen, handleAddExam } = useApp();
  const [form, setForm] = useState({
    day: '1',
    classCode: '302',
    time: '11:00 am',
    title: 'Biology Exam',
    grade: 'Grade 11',
    students: 20,
    theme: 'mint' as PastelThemeKey,
  });

  const { errors, shakeSeq, triggerValidationErrors, clearFieldError, resetValidation } =
    useValidationShake();
  const titleRef = useRef<HTMLInputElement>(null);
  const classCodeRef = useRef<HTMLInputElement>(null);
  const dayRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLInputElement>(null);
  const gradeRef = useRef<HTMLInputElement>(null);

  const { setSheetElement, backdropRef, animateClose, sheetGestureProps } = useBottomSheetMotion({
    onClose: () => {
      resetValidation();
      setIsAddExamOpen(false);
    },
  });

  if (!isAddExamOpen) return null;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: ValidationErrors = {};
    const titleTrimmed = form.title.trim();
    const classCodeTrimmed = form.classCode.trim();
    const dayNum = Number(form.day);
    const timeTrimmed = form.time.trim();
    const gradeTrimmed = form.grade.trim();

    if (titleTrimmed.length < 3) {
      nextErrors.title = 'Judul ujian minimal 3 karakter.';
    }
    if (!classCodeTrimmed) {
      nextErrors.classCode = 'Kode kelas wajib diisi.';
    }
    if (!Number.isInteger(dayNum) || dayNum < 1 || dayNum > 6) {
      nextErrors.day = 'Hari harus angka bulat antara 1 sampai 6.';
    }
    if (!timeTrimmed) {
      nextErrors.time = 'Waktu ujian wajib diisi.';
    }
    if (!gradeTrimmed) {
      nextErrors.grade = 'Tingkat kelas wajib diisi.';
    }

    const invalidKeys = triggerValidationErrors(nextErrors);
    if (invalidKeys.length > 0) {
      playUiMotionSound('tick');
      const refMap: Record<string, React.RefObject<HTMLInputElement | null>> = {
        title: titleRef,
        classCode: classCodeRef,
        day: dayRef,
        time: timeRef,
        grade: gradeRef,
      };
      refMap[invalidKeys[0]]?.current?.focus();
      return;
    }

    playUiMotionSound('success');
    resetValidation();
    handleAddExam({
      day: dayNum,
      classCode: classCodeTrimmed,
      time: timeTrimmed,
      title: titleTrimmed,
      grade: gradeTrimmed,
      students: Number(form.students) || 20,
      theme: form.theme,
    });
  };

  const errorCount = Object.values(errors).filter(Boolean).length;

  return (
    <div
      ref={backdropRef}
      data-modal-sheet-backdrop="true"
      className="animate-ui-fade fixed inset-0 z-50 bg-black/35 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 no-print"
    >
      <form
        noValidate
        ref={setSheetElement}
        {...sheetGestureProps}
        onSubmit={onSubmit}
        className="w-full sm:max-w-md bg-white rounded-t-[28px] sm:rounded-[26px] p-6 space-y-4 shadow-2xl animate-bottom-sheet"
      >
        <div
          data-sheet-handle="true"
          className="sm:hidden flex justify-center py-2 -mt-3 -mb-1 cursor-grab active:cursor-grabbing touch-none"
        >
          <div className="w-10 h-1 bg-black/15 rounded-full animate-sheet-handle" />
        </div>
        <div className="flex items-center justify-between">
          <h3 className="text-[17px] font-semibold text-[#1C1D21]">Schedule New Exam</h3>
          <button
            type="button"
            onClick={animateClose}
            className="w-8 h-8 rounded-full hover:bg-[#F4F5F8] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorCount > 0 && (
          <div
            role="alert"
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium animate-ui-slide-down"
          >
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorCount} kolom perlu diperbaiki sebelum disimpan.</span>
          </div>
        )}

        <div className="space-y-3 text-[13px]">
          <ValidatedField
            fieldId="exam-title"
            label="Exam Title"
            required
            error={errors.title}
            shakeSeq={shakeSeq.title}
            labelClassName="text-[11.5px] font-semibold text-[#6E717A]"
          >
            <ValidatedInput
              ref={titleRef}
              id="exam-title"
              hasError={Boolean(errors.title)}
              value={form.title}
              onChange={(e) => {
                setForm({ ...form, title: e.target.value });
                clearFieldError('title');
              }}
              placeholder="e.g. Biology Midterm"
            />
          </ValidatedField>

          <div className="grid grid-cols-2 gap-3">
            <ValidatedField
              fieldId="exam-class-code"
              label="Class Code"
              required
              error={errors.classCode}
              shakeSeq={shakeSeq.classCode}
              labelClassName="text-[11.5px] font-semibold text-[#6E717A]"
            >
              <ValidatedInput
                ref={classCodeRef}
                id="exam-class-code"
                hasError={Boolean(errors.classCode)}
                value={form.classCode}
                onChange={(e) => {
                  setForm({ ...form, classCode: e.target.value });
                  clearFieldError('classCode');
                }}
              />
            </ValidatedField>

            <ValidatedField
              fieldId="exam-day"
              label="Day (1–6)"
              required
              error={errors.day}
              shakeSeq={shakeSeq.day}
              labelClassName="text-[11.5px] font-semibold text-[#6E717A]"
            >
              <ValidatedInput
                ref={dayRef}
                id="exam-day"
                type="number"
                min="1"
                max="6"
                hasError={Boolean(errors.day)}
                value={form.day}
                onChange={(e) => {
                  setForm({ ...form, day: e.target.value });
                  clearFieldError('day');
                }}
              />
            </ValidatedField>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <ValidatedField
              fieldId="exam-time"
              label="Time"
              required
              error={errors.time}
              shakeSeq={shakeSeq.time}
              labelClassName="text-[11.5px] font-semibold text-[#6E717A]"
            >
              <ValidatedInput
                ref={timeRef}
                id="exam-time"
                hasError={Boolean(errors.time)}
                value={form.time}
                onChange={(e) => {
                  setForm({ ...form, time: e.target.value });
                  clearFieldError('time');
                }}
              />
            </ValidatedField>

            <ValidatedField
              fieldId="exam-grade"
              label="Grade"
              required
              error={errors.grade}
              shakeSeq={shakeSeq.grade}
              labelClassName="text-[11.5px] font-semibold text-[#6E717A]"
            >
              <ValidatedInput
                ref={gradeRef}
                id="exam-grade"
                hasError={Boolean(errors.grade)}
                value={form.grade}
                onChange={(e) => {
                  setForm({ ...form, grade: e.target.value });
                  clearFieldError('grade');
                }}
              />
            </ValidatedField>
          </div>
        </div>
        <div className="flex gap-2.5 pt-2">
          <button
            type="button"
            onClick={animateClose}
            className={`${ACTION_BTN_SECONDARY} flex-1`}
          >
            <X className="w-4 h-4 sm:hidden shrink-0" />
            <span>Cancel</span>
          </button>
          <button
            type="submit"
            className={`${ACTION_BTN_PRIMARY} flex-1`}
          >
            <Check className="w-4 h-4 sm:hidden shrink-0" />
            <span className="sm:hidden">Save</span>
            <span className="hidden sm:inline">Save Exam</span>
          </button>
        </div>
      </form>
    </div>
  );
};
