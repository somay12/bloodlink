import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import useChat from '../../hooks/useChat.js';

const ChatPanel = lazy(() => import('./ChatPanel.jsx'));
const OPEN_KEY = 'bloodlink-chat-open';
const PULSE_KEY = 'bloodlink-chat-pulse';
let pulseState;

const getInitialOpen = () => {
  try {
    return window.sessionStorage.getItem(OPEN_KEY) === 'open';
  } catch {
    return false;
  }
};

const getPulseState = () => {
  if (pulseState !== undefined) return pulseState;
  try {
    pulseState = window.sessionStorage.getItem(PULSE_KEY) !== 'shown';
    if (pulseState) window.sessionStorage.setItem(PULSE_KEY, 'shown');
  } catch {
    pulseState = true;
  }
  return pulseState;
};

const ChatWidget = () => {
  const { pathname } = useLocation();
  const { messages, loading, error, send, retry, clear } = useChat();
  const [open, setOpen] = useState(getInitialOpen);
  const [panelMounted, setPanelMounted] = useState(open);
  const [mobile, setMobile] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const [pulse] = useState(getPulseState);
  const launcherRef = useRef(null);
  const closeTimerRef = useRef(null);

  const storeOpenState = useCallback((nextOpen) => {
    setOpen(nextOpen);
    try {
      window.sessionStorage.setItem(OPEN_KEY, nextOpen ? 'open' : 'closed');
    } catch {
      // Open state remains available for the current page if storage is unavailable.
    }
  }, []);

  const openPanel = () => {
    window.clearTimeout(closeTimerRef.current);
    setPanelMounted(true);
    storeOpenState(true);
  };

  const closePanel = useCallback(() => {
    storeOpenState(false);
    window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setPanelMounted(false), 220);
    window.requestAnimationFrame(() => {
      if (launcherRef.current?.getClientRects().length) {
        launcherRef.current.focus();
      } else {
        document.body.focus();
      }
    });
  }, [storeOpenState]);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 639px)');
    const updateMobile = () => setMobile(media.matches);
    updateMobile();
    media.addEventListener?.('change', updateMobile);
    return () => media.removeEventListener?.('change', updateMobile);
  }, []);

  useEffect(() => {
    const footer = document.querySelector('footer');
    if (!footer) {
      setFooterVisible(false);
      return undefined;
    }

    const updateFooterOverlap = () => {
      const bounds = footer.getBoundingClientRect();
      const launcherTop = window.innerHeight - 72;
      const overlapsLauncher = window.matchMedia('(max-width: 639px)').matches
        && bounds.top < window.innerHeight
        && bounds.bottom > launcherTop;
      setFooterVisible((current) => (
        current === overlapsLauncher ? current : overlapsLauncher
      ));
    };

    window.addEventListener('scroll', updateFooterOverlap, { passive: true });
    window.addEventListener('resize', updateFooterOverlap);
    updateFooterOverlap();
    return () => {
      window.removeEventListener('scroll', updateFooterOverlap);
      window.removeEventListener('resize', updateFooterOverlap);
    };
  }, [pathname]);

  useEffect(() => () => {
    window.clearTimeout(closeTimerRef.current);
  }, []);

  if (pathname === '/login' || pathname === '/register') return null;

  const hideLauncher = mobile && footerVisible && !open;

  return (
    <>
      {!hideLauncher && (
        <div className="group fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-[60] sm:bottom-6 sm:right-6">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 whitespace-nowrap rounded-xl border border-line bg-ivory px-3 py-2 text-sm font-semibold text-ink opacity-0 shadow-warm transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 dark:border-aubergine-700 dark:bg-aubergine-900 dark:text-aubergine-50"
          >
            Ask BloodLink
          </span>
          <button
            ref={launcherRef}
            type="button"
            aria-label="Ask BloodLink"
            aria-hidden={hideLauncher}
            aria-expanded={open}
            aria-controls="bloodlink-chat-panel"
            tabIndex={open ? -1 : 0}
            onClick={openPanel}
            className={`flex h-14 w-14 items-center justify-center rounded-full bg-crimson-700 text-white shadow-warm-lg transition duration-200 hover:-translate-y-0.5 hover:bg-crimson-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory dark:focus-visible:ring-offset-aubergine-950 ${
              pulse ? 'chat-launcher-pulse' : ''
            }`}
          >
            <MessageCircle size={23} aria-hidden="true" />
          </button>
        </div>
      )}

      {panelMounted && (
        <Suspense
          fallback={(
            <div
              role="status"
              aria-label="Loading BloodLink Assistant"
              className="fixed inset-0 z-[80] h-dvh w-full animate-pulse border border-line bg-ivory shadow-warm-xl dark:border-aubergine-700 dark:bg-aubergine-950 sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[560px] sm:max-h-[calc(100dvh-7rem)] sm:w-[380px] sm:rounded-2xl sm:bg-ivory sm:dark:bg-aubergine-900"
            />
          )}
        >
          <ChatPanel
            open={open}
            messages={messages}
            loading={loading}
            error={error}
            send={send}
            retry={retry}
            clear={clear}
            onClose={closePanel}
          />
        </Suspense>
      )}
    </>
  );
};

export default ChatWidget;
