import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const styles = {
  success: 'border-success/30 bg-white text-ink dark:bg-aubergine-900 dark:text-aubergine-50',
  error: 'border-crimson-600/30 bg-white text-ink dark:bg-aubergine-900 dark:text-aubergine-50',
  info: 'border-gold/40 bg-white text-ink dark:border-gold-dark/30 dark:bg-aubergine-900 dark:text-aubergine-50',
};

const iconByType = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

const Toast = ({ message, type = 'success', onDismiss, duration = 4000, className = '' }) => {
  const Icon = iconByType[type] || Info;
  return (
  <div
    role={type === 'error' ? 'alert' : 'status'}
    className={`toast-enter relative flex min-w-72 items-start justify-between gap-3 overflow-hidden rounded-xl border px-4 py-3 pb-4 shadow-warm-lg ${styles[type] || styles.info} ${className}`}
  >
    <div className="flex items-start gap-3">
      <Icon aria-hidden="true" className={`mt-0.5 h-5 w-5 shrink-0 ${type === 'error' ? 'text-crimson-700 dark:text-crimson-300' : type === 'success' ? 'text-success' : 'text-gold'}`} />
      <p className="text-sm font-medium leading-5">{message}</p>
    </div>
    <button
      type="button"
      onClick={onDismiss}
      aria-label="Dismiss notification"
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-cream hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:text-aubergine-200 dark:hover:bg-aubergine-800 dark:hover:text-white"
    >
      <X aria-hidden="true" className="h-4 w-4" />
    </button>
    {duration > 0 && <span aria-hidden="true" className="toast-progress absolute inset-x-0 bottom-0 h-0.5 bg-gold" style={{ animationDuration: `${duration}ms` }} />}
  </div>
  );
};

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
