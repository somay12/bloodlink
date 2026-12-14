import { forwardRef, useId } from 'react';
import { CircleAlert } from 'lucide-react';

const Textarea = forwardRef(({ label, error, helperText, className = '', id, required, ...props }, ref) => {
  const generatedId = useId();
  const textareaId = id || generatedId;
  const errorId = error ? `${textareaId}-error` : undefined;
  const helperId = helperText ? `${textareaId}-helper` : undefined;
  const describedBy = [helperId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="space-y-2">
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-sm font-semibold text-ink dark:text-aubergine-50"
        >
          {label}
          {required && <span className="ml-1 text-primary" aria-hidden="true">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={textareaId}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`field-input min-h-[7rem] resize-y py-3 ${error ? 'border-crimson-600 focus:border-crimson-600 focus:ring-crimson-600/15 dark:border-crimson-400' : ''} ${className}`}
        {...props}
      />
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

Textarea.displayName = 'Textarea';

export default Textarea;
