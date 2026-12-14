import { AlertCircle } from 'lucide-react';
import Button from './Button.jsx';

const getErrorMessage = (error) => {
  const serverMessage = error?.response?.data?.message;
  if (error?.response) {
    return serverMessage || `Something went wrong (error ${error.response.status}). Please try again.`;
  }
  if (error?.isAxiosError || error?.code === 'ERR_NETWORK') {
    return 'Cannot reach the server. Check your connection and that the API is running, then try again.';
  }
  return error?.message || 'Something went wrong while loading this section.';
};

const ErrorState = ({ error, onRetry, title = 'Could not load this', className = '' }) => {
  const message = getErrorMessage(error);

  return (
    <div
      role="alert"
      className={`flex flex-col gap-4 rounded-2xl border border-crimson-600/20 bg-crimson-50/70 p-5 dark:border-red-300/20 dark:bg-crimson-700/10 sm:flex-row sm:items-start sm:justify-between ${className}`}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-crimson-700 shadow-sm dark:bg-aubergine-900 dark:text-crimson-200">
          <AlertCircle aria-hidden="true" className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-semibold text-ink dark:text-aubergine-50">{title}</p>
          <p className="mt-1 text-sm leading-6 text-crimson-800 dark:text-red-200">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} className="shrink-0 self-start sm:self-center">
          Try again
        </Button>
      )}
    </div>
  );
};

export default ErrorState;
