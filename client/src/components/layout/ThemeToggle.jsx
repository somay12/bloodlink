import { useTheme } from '../../store/ThemeContext.jsx';
import { Moon, Sun } from 'lucide-react';

const ThemeToggle = ({ className = '' }) => {
  const { isDark, toggleTheme } = useTheme();
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink transition hover:border-gold/60 hover:bg-cream focus-visible:ring-gold dark:border-aubergine-700 dark:text-aubergine-50 dark:hover:bg-aubergine-800 ${className}`}
    >
      {isDark ? (
        <Sun aria-hidden="true" className="h-5 w-5" />
      ) : (
        <Moon aria-hidden="true" className="h-5 w-5" />
      )}
    </button>
  );
};

export default ThemeToggle;
