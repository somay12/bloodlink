import { forwardRef, useId } from 'react';
import { CircleAlert, CircleCheck } from 'lucide-react';

const Input = forwardRef(({ label, error, helperText, success, className = '', id, required, ...props }, ref) => {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = error ? `${inputId}-error` : undefined;
  const helperId = helperText ? `${inputId}-helper` : undefined;
  const describedBy = [helperId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="space-y-2">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-semibold text-ink dark:text-aubergine-50">
          {label}
          {required && <span className="ml-1 text-primary" aria-hidden="true">*</span>}
        </label>
      )}
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`field-input ${error ? 'field-input-error' : success ? 'field-input-success' : ''} ${className}`}
          {...props}
        />
        {(error || success) && (
          <span className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 ${error ? 'text-crimson-700 dark:text-crimson-300' : 'text-success'}`}>
            {error ? <CircleAlert aria-hidden="true" className="h-4 w-4" /> : <CircleCheck aria-hidden="true" className="h-4 w-4" />}
          </span>
        )}
      </div>
      {helperText && <p id={helperId} className="text-xs leading-5 text-muted dark:text-aubergine-200">{helperText}</p>}
      {error && (
        <p id={errorId} role="alert" className="flex items-start gap-1.5 text-sm text-crimson-700 dark:text-crimson-200">
          <CircleAlert aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
