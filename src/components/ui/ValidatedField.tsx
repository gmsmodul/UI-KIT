import React, { useState, useCallback } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export interface ValidationErrors {
  [field: string]: string | undefined;
}

export function useValidationShake() {
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [shakeSeq, setShakeSeq] = useState<Record<string, number>>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);

  const triggerValidationErrors = useCallback((nextErrors: ValidationErrors) => {
    setSubmittedOnce(true);
    setErrors(nextErrors);
    const invalidKeys = Object.keys(nextErrors).filter((k) => Boolean(nextErrors[k]));
    if (invalidKeys.length > 0) {
      setShakeSeq((prev) => {
        const updated = { ...prev };
        for (const key of invalidKeys) {
          updated[key] = (updated[key] || 0) + 1;
        }
        return updated;
      });
    }
    return invalidKeys;
  }, []);

  const setFieldError = useCallback((field: string, message?: string) => {
    setErrors((prev) => {
      if (prev[field] === message) return prev;
      return { ...prev, [field]: message };
    });
  }, []);

  const clearFieldError = useCallback((field: string) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }, []);

  const resetValidation = useCallback(() => {
    setErrors({});
    setShakeSeq({});
    setSubmittedOnce(false);
  }, []);

  return {
    errors,
    shakeSeq,
    submittedOnce,
    setSubmittedOnce,
    triggerValidationErrors,
    setFieldError,
    clearFieldError,
    resetValidation,
  };
}

export function getValidatedInputClass({
  hasError,
  isValid,
  withTrailingIcon = false,
  className = '',
}: {
  hasError?: boolean;
  isValid?: boolean;
  withTrailingIcon?: boolean;
  className?: string;
}): string {
  const stateClasses = hasError
    ? 'border-rose-500 bg-rose-50/35 text-gray-900 ring-2 ring-rose-500/15 focus:border-rose-600 focus:ring-rose-500/25'
    : isValid
    ? 'border-emerald-500 bg-emerald-50/20 text-gray-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/15'
    : 'border-gray-300 bg-white text-gray-900 focus:border-primary-600 focus:ring-2 focus:ring-primary-500/15';

  return `w-full px-3 py-2 ${
    withTrailingIcon ? 'pr-9' : ''
  } rounded-xl border text-[13px] outline-none transition-[border-color,background-color,box-shadow] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${stateClasses} ${className}`.trim();
}

interface ValidatedFieldProps {
  fieldId: string;
  label: string;
  required?: boolean;
  error?: string;
  valid?: boolean;
  validMessage?: string;
  hint?: string;
  shakeSeq?: number;
  labelClassName?: string;
  className?: string;
  children: React.ReactNode;
}

export const ValidatedField: React.FC<ValidatedFieldProps> = ({
  fieldId,
  label,
  required = false,
  error,
  valid = false,
  validMessage,
  hint,
  shakeSeq = 0,
  labelClassName = 'text-xs font-semibold text-gray-700',
  className = '',
  children,
}) => {
  const hasError = Boolean(error);
  const shakeCount = hasError ? shakeSeq : 0;
  const feedbackId = `${fieldId}-feedback`;

  return (
    <div className={`space-y-1.5 ${className}`.trim()}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={fieldId} className={`block ${labelClassName}`.trim()}>
          <span>{label}</span>
          {required && <span className="text-rose-500 ml-0.5">*</span>}
        </label>
        {hasError ? (
          <span className="text-[10.5px] font-semibold text-rose-600 animate-ui-fade">
            Perlu diperbaiki
          </span>
        ) : valid && validMessage ? (
          <span className="text-[10.5px] font-semibold text-emerald-700 animate-ui-fade">
            {validMessage}
          </span>
        ) : null}
      </div>

      {/* Remounting only on shakeCount increment lets .animate-ui-shake replay reliably per invalid submit */}
      <div
        key={`${fieldId}-shake-${shakeCount}`}
        className={shakeCount > 0 ? 'animate-ui-shake' : undefined}
      >
        {children}
      </div>

      {hasError ? (
        <p
          id={feedbackId}
          role="alert"
          aria-live="polite"
          className="flex items-start gap-1.5 text-[11px] font-medium text-rose-600 leading-snug animate-ui-slide-down"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </p>
      ) : valid && validMessage ? (
        <p
          id={feedbackId}
          className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 leading-snug animate-ui-fade"
        >
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 animate-ui-check" />
          <span>{validMessage}</span>
        </p>
      ) : hint ? (
        <p id={feedbackId} className="text-[11px] text-gray-500 leading-snug">
          {hint}
        </p>
      ) : null}
    </div>
  );
};

interface ValidatedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
  isValid?: boolean;
  showStatusIcon?: boolean;
}

export const ValidatedInput = React.forwardRef<HTMLInputElement, ValidatedInputProps>(
  ({ hasError = false, isValid = false, showStatusIcon = true, className = '', id, ...props }, ref) => {
    const showIcon = showStatusIcon && (hasError || isValid);
    return (
      <div className="relative">
        <input
          ref={ref}
          id={id}
          aria-invalid={hasError ? true : undefined}
          aria-describedby={id ? `${id}-feedback` : undefined}
          className={getValidatedInputClass({
            hasError,
            isValid,
            withTrailingIcon: showIcon,
            className,
          })}
          {...props}
        />
        {showIcon && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center">
            {hasError ? (
              <AlertCircle className="w-4 h-4 text-rose-500 animate-ui-check" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 animate-ui-check" />
            )}
          </span>
        )}
      </div>
    );
  }
);

ValidatedInput.displayName = 'ValidatedInput';
