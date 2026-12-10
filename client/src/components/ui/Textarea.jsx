import { useId } from 'react';

const Textarea = ({ label, error, className = '', id, ...props }) => {
  const generatedId = useId();
  const textareaId = id || generatedId;
  const errorId = error ? `${textareaId}-error` : undefined;

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-sm font-medium text-ink dark:text-aubergine-50"
        >
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={errorId}
        className={`w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-crimson-600 focus:outline-none focus:ring-2 focus:ring-crimson-600/20 dark:border-aubergine-700 dark:bg-aubergine-900 dark:text-aubergine-50 dark:placeholder:text-aubergine-200/60 ${className}`}
        {...props}
      />
      {error && (
        <p id={errorId} className="text-sm text-crimson-700 dark:text-red-300">
          {error}
        </p>
      )}
    </div>
  );
};

export default Textarea;
