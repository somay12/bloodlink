import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const ToastContext = createContext(null);

const styles = {
  success: 'border-success/30 bg-white text-ink dark:bg-aubergine-900 dark:text-aubergine-50',
  error: 'border-crimson-600/30 bg-white text-ink dark:bg-aubergine-900 dark:text-aubergine-50',
  info: 'border-line bg-white text-ink dark:border-aubergine-700 dark:bg-aubergine-900 dark:text-aubergine-50',
};

const Toast = ({ message, type = 'success', onDismiss, className = '' }) => (
  <div
    role={type === 'error' ? 'alert' : 'status'}
    className={`flex min-w-72 items-start justify-between gap-4 rounded-xl border px-4 py-3 shadow-warm ${styles[type] || styles.info} ${className}`}
  >
    <p className="text-sm font-medium">{message}</p>
    <button
      type="button"
      onClick={onDismiss}
      aria-label="Dismiss notification"
      className="rounded-md px-1 text-muted hover:text-ink dark:text-aubergine-200 dark:hover:text-white"
    >
      ×
    </button>
  </div>
);

const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const dismissToast = useCallback((id) => {
    const timer = timers.current.get(id);
    if (timer) window.clearTimeout(timer);
    timers.current.delete(id);
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const toast = useCallback(
    (notification) => {
      const options =
        typeof notification === 'string' ? { message: notification } : notification;
      const id = `${Date.now()}-${Math.random()}`;
      const duration = options.duration ?? 4000;

      setToasts((current) => [...current, { ...options, id }]);
      if (duration > 0) {
        timers.current.set(id, window.setTimeout(() => dismissToast(id), duration));
      }
      return id;
    },
    [dismissToast]
  );

  useEffect(
    () => () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
      timers.current.clear();
    },
    []
  );

  return (
    <ToastContext.Provider value={{ toast, dismissToast }}>
      {children}
      <div
        aria-live="polite"
        aria-relevant="additions removals"
        className="fixed bottom-4 right-4 z-[80] flex max-w-[calc(100vw-2rem)] flex-col gap-2"
      >
        {toasts.map(({ id, ...notification }) => (
          <Toast key={id} {...notification} onDismiss={() => dismissToast(id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider');
  return context;
};

export { Toast, ToastProvider, useToast };
