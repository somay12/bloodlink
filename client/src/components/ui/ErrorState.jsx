import Button from './Button.jsx';

const ErrorState = ({ error, onRetry, className = '' }) => {
  const message =
    error?.response?.data?.message || error?.message || 'Something went wrong while loading this section.';

  return (
    <div
      role="alert"
      className={`flex flex-col items-start gap-3 rounded-2xl border border-crimson-600/20 bg-crimson-50/70 p-5 dark:border-red-300/20 dark:bg-crimson-700/10 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <p className="text-sm text-crimson-700 dark:text-red-200">{message}</p>
      <Button variant="secondary" size="sm" onClick={onRetry}>
        Retry
      </Button>
    </div>
  );
};

export default ErrorState;
