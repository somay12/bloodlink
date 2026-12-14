import { forwardRef, useId } from 'react';
import { ChevronDown, CircleAlert } from 'lucide-react';

const Select = forwardRef(({ label, error, helperText, className = '', id, children, required, ...props }, ref) => {
  const generatedId = useId();
  const selectId = id || generatedId;
  const errorId = error ? `${selectId}-error` : undefined;
  const helperId = helperText ? `${selectId}-helper` : undefined;
  const describedBy = [helperId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="space-y-2">
      {label && (
        <label htmlFor={selectId} className="block text-sm font-semibold text-ink dark:text-aubergine-50">
          {label}
          {required && <span className="ml-1 text-primary" aria-hidden="true">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          required={required}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`field-input appearance-none pr-10 ${error ? 'border-crimson-600 focus:border-crimson-600 focus:ring-crimson-600/15 dark:border-crimson-400' : ''} ${className}`}
          {...props}
        >
          {children}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted dark:text-aubergine-200" />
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

Select.displayName = 'Select';

export default Select;
