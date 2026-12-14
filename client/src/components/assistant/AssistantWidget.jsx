import { useEffect, useRef, useState } from 'react';
import { Bot, LoaderCircle, MessageCircle, RotateCcw, Send, Sparkles, Trash2, X } from 'lucide-react';
import Button from '../ui/Button.jsx';
import assistantService from '../../services/assistantService.js';

const suggestions = [
  'Am I eligible to donate?',
  'Which blood group can I receive?',
  'Upcoming camps',
  'How do I request blood?',
];

const AssistantWidget = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [retryMessages, setRetryMessages] = useState(null);
  const launcherRef = useRef(null);
  const panelRef = useRef(null);
  const inputRef = useRef(null);
  const endRef = useRef(null);
  const requestInFlight = useRef(false);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    endRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'end' });
  }, [messages, loading, open]);

  const closePanel = () => {
    setOpen(false);
    window.requestAnimationFrame(() => launcherRef.current?.focus());
  };

  const requestReply = async (conversation) => {
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    setLoading(true);
    setError('');

    try {
      const reply = await assistantService.chat(conversation);
      setMessages((current) => [...current, { role: 'assistant', content: reply }].slice(-40));
      setRetryMessages(null);
    } catch (requestError) {
      const message = requestError.response?.data?.reply
        || 'I could not connect just now. Please try again.';
      setError(message);
      setRetryMessages(conversation);
    } finally {
      requestInFlight.current = false;
      setLoading(false);
    }
  };

  const sendMessage = (value = draft) => {
    const content = value.trim();
    if (!content || loading || requestInFlight.current) return;

    const nextMessages = [...messages, { role: 'user', content }].slice(-20);
    setMessages((current) => [...current, { role: 'user', content }].slice(-40));
    setDraft('');
    setError('');
    setRetryMessages(null);
    requestReply(nextMessages);
  };

  const handlePanelKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closePanel();
      return;
    }
    if (event.key !== 'Tab') return;

    const focusable = panelRef.current?.querySelectorAll(
      'button:not([disabled]), textarea:not([disabled])'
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

  const clearChat = () => {
    if (loading) return;
    setMessages([]);
    setDraft('');
    setError('');
    setRetryMessages(null);
  };

  return (
    <>
      {!open && (
        <button
          ref={launcherRef}
          type="button"
          aria-label="Open BloodLink Assistant"
          onClick={() => setOpen(true)}
          className="fixed bottom-4 right-4 z-[60] inline-flex h-14 w-14 items-center justify-center rounded-full bg-crimson-700 text-white shadow-warm-lg transition duration-200 hover:-translate-y-0.5 hover:bg-crimson-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 focus-visible:ring-offset-2 focus-visible:ring-offset-ivory dark:focus-visible:ring-offset-aubergine-950 sm:bottom-6 sm:right-6"
        >
          <MessageCircle size={23} aria-hidden="true" />
        </button>
      )}

      {open && (
        <>
          <button
            type="button"
            aria-label="Close BloodLink Assistant"
            onClick={closePanel}
            className="fixed inset-0 z-[59] bg-aubergine-950/50 sm:hidden"
          />
          <section
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="bloodlink-assistant-title"
            onKeyDown={handlePanelKeyDown}
            className="fixed inset-0 z-[60] flex h-dvh w-full flex-col overflow-hidden border border-line bg-ivory text-ink shadow-warm-xl dark:border-aubergine-700 dark:bg-aubergine-950 dark:text-aubergine-50 sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[min(42rem,calc(100dvh-2.5rem))] sm:w-[380px] sm:rounded-2xl"
          >
            <header className="flex items-center justify-between gap-3 border-b border-line bg-white/80 px-4 py-3 dark:border-aubergine-700 dark:bg-aubergine-900">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-crimson-50 text-crimson-800 dark:bg-crimson-900/40 dark:text-crimson-200">
                  <Bot size={21} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 id="bloodlink-assistant-title" className="truncate font-serif text-lg font-semibold">
                    BloodLink Assistant
                  </h2>
                  <p className="text-xs text-muted dark:text-aubergine-200">Here to help, anytime</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  aria-label="Clear chat"
                  title="Clear chat"
                  disabled={loading}
                  onClick={clearChat}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-muted transition hover:bg-cream hover:text-crimson-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 disabled:cursor-not-allowed disabled:opacity-50 dark:text-aubergine-200 dark:hover:bg-aubergine-800 dark:hover:text-crimson-200"
                >
                  <Trash2 size={17} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Close BloodLink Assistant"
                  onClick={closePanel}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-muted transition hover:bg-cream hover:text-crimson-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 dark:text-aubergine-200 dark:hover:bg-aubergine-800 dark:hover:text-crimson-200"
                >
                  <X size={19} aria-hidden="true" />
                </button>
              </div>
            </header>

            <div
              role="log"
              aria-live="polite"
              aria-relevant="additions text"
              aria-label="Conversation with BloodLink Assistant"
              className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-5"
            >
              {messages.length === 0 ? (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-gold/30 bg-white p-4 shadow-warm dark:border-gold-dark/20 dark:bg-aubergine-900">
                    <div className="flex items-center gap-2 text-crimson-700 dark:text-crimson-300">
                      <Sparkles size={16} aria-hidden="true" />
                      <p className="text-sm font-semibold">How can I help today?</p>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-muted dark:text-aubergine-200">
                      Ask about donating blood, using BloodLink, or finding public camp and request listings.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2" aria-label="Suggested questions">
                    {suggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        disabled={loading}
                        onClick={() => sendMessage(suggestion)}
                        className="rounded-full border border-line bg-white px-3 py-2 text-left text-xs font-medium text-ink transition hover:border-gold hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 disabled:opacity-50 dark:border-aubergine-700 dark:bg-aubergine-900 dark:text-aubergine-50 dark:hover:bg-aubergine-800"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((message, index) => (
                  <div
                    key={`${message.role}-${index}`}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <p className={`max-w-[88%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-6 ${
                      message.role === 'user'
                        ? 'rounded-br-md bg-crimson-700 text-white'
                        : 'rounded-bl-md border border-line bg-white text-ink shadow-warm dark:border-aubergine-700 dark:bg-aubergine-900 dark:text-aubergine-50'
                    }`}>
                      {message.content}
                    </p>
                  </div>
                ))
              )}
              {loading && (
                <div role="status" className="flex items-center gap-2 text-sm text-muted dark:text-aubergine-200">
                  <LoaderCircle size={16} className="animate-spin text-crimson-700 dark:text-crimson-300" aria-hidden="true" />
                  BloodLink Assistant is typing…
                </div>
              )}
              <div ref={endRef} />
            </div>

            <div className="border-t border-line bg-white/80 px-4 pb-4 pt-3 dark:border-aubergine-700 dark:bg-aubergine-900">
              {error && (
                <div role="alert" className="mb-3 flex items-start justify-between gap-3 rounded-xl border border-crimson-600/20 bg-crimson-50/80 px-3 py-2.5 text-sm text-crimson-800 dark:border-crimson-300/20 dark:bg-crimson-900/30 dark:text-crimson-200">
                  <p className="leading-5">{error}</p>
                  {retryMessages && (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => requestReply(retryMessages)}
                      aria-label="Retry last message"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg hover:bg-crimson-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-crimson-600 disabled:opacity-50 dark:hover:bg-crimson-900/60"
                    >
                      <RotateCcw size={16} aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  sendMessage();
                }}
                className="flex items-end gap-2"
              >
                <textarea
                  ref={inputRef}
                  aria-label="Message BloodLink Assistant"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                      event.preventDefault();
                      sendMessage();
                    }
                  }}
                  maxLength={1000}
                  rows={2}
                  placeholder="Ask a question…"
                  className="max-h-32 min-h-11 min-w-0 flex-1 resize-y rounded-xl border border-line bg-ivory px-3 py-2.5 text-sm leading-5 text-ink placeholder:text-muted focus:border-crimson-600 focus:outline-none focus:ring-4 focus:ring-crimson-600/10 dark:border-aubergine-700 dark:bg-aubergine-950 dark:text-aubergine-50 dark:placeholder:text-aubergine-200"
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
              </form>
              <p className="mt-2 text-center text-[0.68rem] text-muted dark:text-aubergine-200">
                AI can make mistakes. Not medical advice.
              </p>
            </div>
          </section>
        </>
      )}
    </>
  );
};

export default AssistantWidget;
