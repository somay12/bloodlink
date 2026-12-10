import { useEffect, useId, useRef } from 'react';
import Button from './Button.jsx';

const Modal = ({ open, onClose, title, children, className = '' }) => {
  const titleId = useId();
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const previousFocus = document.activeElement;
    dialogRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-aubergine-950/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : 'Dialog'}
        tabIndex={-1}
        className={`w-full max-w-lg rounded-2xl border border-line bg-ivory p-6 shadow-warm-lg dark:border-aubergine-700 dark:bg-aubergine-900 ${className}`}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          {title && (
            <h2 id={titleId} className="font-serif text-2xl font-semibold text-ink dark:text-aubergine-50">
              {title}
            </h2>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            aria-label="Close dialog"
            className="ml-auto"
          >
            <span aria-hidden="true">×</span>
          </Button>
        </div>
        {children}
      </section>
    </div>
  );
};

export default Modal;
