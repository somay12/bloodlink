import { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  AlertTriangle,
  Bot,
  Droplet,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import Button from '../ui/Button.jsx';

const quickPrompts = [
  'Am I eligible to donate?',
  'Who can I donate to?',
  'Find O+ donors in Jaipur',
  'Upcoming camps',
  'How do I post a request?',
];

const markdownComponents = {
  a: ({ children, node: _node, ...props }) => (
    <a
      {...props}
      target="_blank"
      rel="noopener noreferrer"
      className="break-all font-medium text-crimson-800 underline decoration-crimson-300 underline-offset-2 hover:text-crimson-600 dark:text-gold-dark dark:decoration-gold-dark/50 dark:hover:text-white"
    >
      {children}
    </a>
  ),
  p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="mb-2 list-disc space-y-1 pl-5 last:mb-0">{children}</ul>,
  ol: ({ children }) => <ol className="mb-2 list-decimal space-y-1 pl-5 last:mb-0">{children}</ol>,
  li: ({ children }) => <li className="pl-0.5">{children}</li>,
  h1: ({ children }) => <h3 className="mb-2 font-serif text-lg font-semibold">{children}</h3>,
  h2: ({ children }) => <h3 className="mb-2 font-serif text-base font-semibold">{children}</h3>,
  h3: ({ children }) => <h3 className="mb-1 font-semibold">{children}</h3>,
  blockquote: ({ children }) => (
    <blockquote className="my-2 border-l-2 border-gold pl-3 text-muted dark:border-gold-dark dark:text-aubergine-200">
      {children}
    </blockquote>
  ),
};

const formatRelativeTime = (timestamp) => {
  const elapsed = Math.max(0, Date.now() - timestamp);
  const minutes = Math.floor(elapsed / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

const ChatPanel = ({
  open,
  messages,
  loading,
  error,
  send,
  retry,
  clear,
  onClose,
}) => {
  const [draft, setDraft] = useState('');
  const inputRef = useRef(null);
  const endRef = useRef(null);
  const logRef = useRef(null);
  const wasLoadingRef = useRef(false);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!loading && wasLoadingRef.current) {
      wasLoadingRef.current = false;
      if (!error) inputRef.current?.focus();
    } else if (loading) {
      wasLoadingRef.current = true;
    }
  }, [loading, error]);

  useEffect(() => {
    if (!open) return undefined;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    endRef.current?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'end',
    });
    return undefined;
  }, [messages, loading, error, open]);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    const mobile = window.matchMedia('(max-width: 639px)').matches;
    if (mobile) document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (!mobile || event.key !== 'Tab') return;

      const focusable = logRef.current?.closest('[role="dialog"]')?.querySelectorAll(
        'a[href], button:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  const sendMessage = (value = draft) => {
    const content = value.trim().slice(0, 1000);
    if (!content || loading) return;
    send(content);
    setDraft('');
    if (inputRef.current) inputRef.current.style.height = 'auto';
  };

  const handleClear = () => {
    clear();
    setDraft('');
    inputRef.current?.focus();
  };

  const handleInputChange = (event) => {
    const value = event.target.value.slice(0, 1000);
    setDraft(value);
    event.target.style.height = 'auto';
    event.target.style.height = `${Math.min(event.target.scrollHeight, 140)}px`;
  };

  return (
    <>
      <button
        type="button"
        aria-label="Close BloodLink Assistant"
        aria-hidden="true"
        tabIndex={-1}
        onClick={onClose}
        className={`fixed inset-0 z-[70] bg-aubergine-950/45 backdrop-blur-sm transition-opacity duration-200 md:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <section
        id="bloodlink-chat-panel"
        role="dialog"
        aria-modal={open}
        aria-hidden={!open}
        aria-labelledby="bloodlink-chat-title"
        className={`fixed inset-0 z-[80] flex h-[100dvh] w-screen min-w-0 flex-col overflow-hidden border border-line bg-ivory/95 text-ink shadow-warm-xl backdrop-blur-xl transition-[opacity,transform] duration-200 ease-out dark:border-aubergine-700 dark:bg-aubergine-950/95 dark:text-aubergine-50 sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[560px] sm:max-h-[calc(100dvh-7rem)] sm:w-[380px] sm:rounded-2xl ${
          open ? 'translate-y-0 scale-100 opacity-100' : 'pointer-events-none translate-y-2 scale-95 opacity-0'
        }`}
      >
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-line bg-white/80 px-4 py-3 dark:border-aubergine-700 dark:bg-aubergine-900/90">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-crimson-50 text-crimson-800 dark:bg-crimson-900/40 dark:text-crimson-200">
              <Bot size={21} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="bloodlink-chat-title" className="truncate font-serif text-lg font-semibold">
                BloodLink Assistant
              </h2>
              <p className="truncate text-xs text-muted dark:text-aubergine-200">
                Ask about donating, eligibility and camps
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              aria-label="Clear chat"
              title="Clear chat"
              onClick={handleClear}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-muted transition hover:bg-cream hover:text-crimson-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 disabled:cursor-not-allowed disabled:opacity-50 dark:text-aubergine-200 dark:hover:bg-aubergine-800 dark:hover:text-crimson-200"
            >
              <Trash2 size={17} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Close BloodLink Assistant"
              onClick={onClose}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-muted transition hover:bg-cream hover:text-crimson-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 dark:text-aubergine-200 dark:hover:bg-aubergine-800 dark:hover:text-crimson-200"
            >
              <X size={19} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div
          ref={logRef}
          role="log"
          aria-live="polite"
          aria-relevant="additions text"
          aria-label="Conversation with BloodLink Assistant"
          className="min-h-0 flex-1 space-y-4 overflow-x-hidden overflow-y-auto overscroll-contain px-4 py-5"
        >
          {messages.length === 0 ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-gold/40 bg-white p-4 shadow-warm dark:border-gold-dark/30 dark:bg-aubergine-900">
                <div className="flex items-center gap-2 text-crimson-800 dark:text-gold-dark">
                  <Sparkles size={16} aria-hidden="true" />
                  <p className="text-sm font-semibold">Hi, I’m your BloodLink Assistant.</p>
                </div>
                <p className="mt-2 text-sm leading-6 text-muted dark:text-aubergine-200">
                  Ask me about donating blood, eligibility, or finding help in your community.
                </p>
              </div>
              <div className="flex flex-wrap gap-2" aria-label="Suggested questions">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={loading}
                    onClick={() => sendMessage(prompt)}
                    className="max-w-full rounded-full border border-line bg-white px-3 py-2 text-left text-xs font-medium leading-5 text-ink transition hover:border-gold hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 disabled:opacity-50 dark:border-aubergine-700 dark:bg-aubergine-900 dark:text-aubergine-50 dark:hover:bg-aubergine-800"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message, index) => {
              const time = new Date(message.createdAt || Date.now());
              const dateTime = time.toISOString();
              return (
                <div
                  key={message.id || `${message.role}-${index}`}
                  className={`flex min-w-0 gap-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.role === 'assistant' && (
                    <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-crimson-50 text-crimson-800 dark:bg-aubergine-800 dark:text-gold-dark">
                      <Droplet size={15} fill="currentColor" aria-hidden="true" />
                    </span>
                  )}
                  <div className={`group relative min-w-0 max-w-[86%] ${
                    message.role === 'user' ? 'text-right' : 'text-left'
                  }`}>
                    <div className={`break-words rounded-2xl px-4 py-3 text-sm leading-6 ${
                      message.role === 'user'
                        ? 'rounded-br-md bg-crimson-700 text-white'
                        : 'rounded-bl-md border border-line bg-cream text-ink shadow-warm dark:border-aubergine-700 dark:bg-aubergine-900 dark:text-aubergine-50'
                    }`}>
                      {message.role === 'assistant' ? (
                        <div className="break-words [&_code]:break-all [&_code]:rounded [&_code]:bg-black/5 [&_code]:px-1 [&_code]:dark:bg-white/10 [&_pre]:my-2 [&_pre]:max-w-full [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-black/5 [&_pre]:p-2 [&_pre]:dark:bg-white/10">
                          <ReactMarkdown components={markdownComponents}>
                            {message.content}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap">{message.content}</p>
                      )}
                    </div>
                    <time
                      dateTime={dateTime}
                      title={time.toLocaleString()}
                      className="pointer-events-none absolute bottom-full right-1 mb-1 hidden whitespace-nowrap rounded-md bg-aubergine-900 px-2 py-1 text-[0.65rem] text-white shadow-sm group-hover:block group-focus-within:block"
                    >
                      {formatRelativeTime(time.getTime())}
                    </time>
                    {message.role === 'user' && message.emergency && (
                      <div
                        role="alert"
                        className="mt-2 flex items-start gap-2 rounded-xl border border-crimson-700 bg-crimson-50 px-3 py-2.5 text-left text-xs font-semibold leading-5 text-crimson-900 shadow-sm dark:border-crimson-300/50 dark:bg-crimson-900/60 dark:text-crimson-50"
                      >
                        <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                        <span>
                          If this is an emergency, call 112 now. Do not wait for a response here.
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {loading && (
            <div role="status" aria-label="BloodLink Assistant is typing" className="flex items-center gap-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-crimson-50 text-crimson-800 dark:bg-aubergine-800 dark:text-gold-dark">
                <Droplet size={15} fill="currentColor" aria-hidden="true" />
              </span>
              <span className="flex items-center gap-1 rounded-full border border-line bg-cream px-4 py-3 dark:border-aubergine-700 dark:bg-aubergine-900">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-crimson-700 dark:bg-gold-dark" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-crimson-700 [animation-delay:120ms] dark:bg-gold-dark" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-crimson-700 [animation-delay:240ms] dark:bg-gold-dark" />
              </span>
            </div>
          )}
          {error && (
            <div role="alert" className="mx-1 flex items-start justify-between gap-3 rounded-xl border border-crimson-700/25 bg-crimson-50 px-3 py-2.5 text-sm text-crimson-900 dark:border-crimson-300/25 dark:bg-crimson-900/35 dark:text-crimson-100">
              <p className="leading-5">{error}</p>
              <button
                type="button"
                disabled={loading}
                onClick={retry}
                aria-label="Retry last message"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-crimson-800 hover:bg-crimson-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 disabled:opacity-50 dark:text-crimson-100 dark:hover:bg-crimson-900/60"
              >
                <RotateCcw size={16} aria-hidden="true" />
              </button>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <div className="shrink-0 border-t border-line bg-white/85 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 dark:border-aubergine-700 dark:bg-aubergine-900/90">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
          >
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                aria-label="Message BloodLink Assistant"
                value={draft}
                onChange={handleInputChange}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    sendMessage();
                  }
                }}
                maxLength={1000}
                rows={1}
                placeholder="Ask a question…"
                className="max-h-[140px] min-h-11 min-w-0 flex-1 resize-none overflow-y-auto rounded-xl border border-line bg-ivory px-3 py-2.5 text-sm leading-5 text-ink placeholder:text-muted focus:border-crimson-600 focus:outline-none focus:ring-4 focus:ring-crimson-600/10 dark:border-aubergine-700 dark:bg-aubergine-950 dark:text-aubergine-50 dark:placeholder:text-aubergine-200"
              />
              <Button
                type="submit"
                aria-label="Send message"
                disabled={!draft.trim() || loading}
                loading={loading}
                className="h-11 min-h-11 w-11 shrink-0 px-0"
              >
                {!loading && <Send size={17} aria-hidden="true" />}
              </Button>
            </div>
            {draft.length >= 900 && (
              <p className="mt-1 text-right text-xs text-muted dark:text-aubergine-200">
                {draft.length}/1000
              </p>
            )}
          </form>
          <p           className="mt-2 text-center text-[0.68rem] leading-4 text-muted dark:text-aubergine-200">
            General information only, not medical advice. In an emergency call 112.
          </p>
        </div>
      </section>
    </>
  );
};

export default ChatPanel;
