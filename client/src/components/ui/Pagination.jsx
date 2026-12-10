import Button from './Button.jsx';

const Pagination = ({ page, pages, onPageChange, className = '' }) => {
  if (!pages || pages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className={`flex items-center justify-between gap-3 ${className}`}
    >
      <Button
        variant="secondary"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </Button>
      <p aria-live="polite" className="text-sm text-muted dark:text-aubergine-200">
        Page <span className="font-semibold text-ink dark:text-white">{page}</span> of {pages}
      </p>
      <Button
        variant="secondary"
        size="sm"
        disabled={page >= pages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </Button>
    </nav>
  );
};

export default Pagination;
