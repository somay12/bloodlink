import { useCallback, useEffect, useRef, useState } from 'react';
import aiService from '../services/aiService.js';

const STORAGE_KEY = 'bloodlink-chat';
const MAX_STORED_MESSAGES = 30;
const EMERGENCY_PATTERN = /\b(emergency|bleeding|unconscious|chest pain|heart attack|accident)\b|bahut khoon|emergency hai/i;

const loadMessages = () => {
  try {
    const saved = window.sessionStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((message) => (
        message
        && (message.role === 'user' || message.role === 'assistant')
        && typeof message.content === 'string'
      ))
      .slice(-MAX_STORED_MESSAGES)
      .map((message) => ({
        id: message.id || `${Date.now()}-${Math.random()}`,
        role: message.role,
        content: message.role === 'user' ? message.content.slice(0, 1000) : message.content,
        createdAt: Number.isFinite(message.createdAt) ? message.createdAt : Date.now(),
        emergency: message.role === 'user' && EMERGENCY_PATTERN.test(message.content),
      }));
  } catch {
    return [];
  }
};

const persistMessages = (messages) => {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_STORED_MESSAGES)));
  } catch {
    // Chat remains available for the current page if session storage is unavailable.
  }
};

const friendlyError = (error) => {
  if (error?.response?.status === 429) {
    return 'You are sending messages too quickly. Please wait a moment.';
  }
  if (error?.response?.status === 503) {
    return 'The assistant is not available right now.';
  }
  return 'Something went wrong.';
};

const useChat = () => {
  const [messages, setMessages] = useState(loadMessages);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesRef = useRef(messages);
  const controllerRef = useRef(null);
  const requestRef = useRef(null);
  const inFlightRef = useRef(false);

  const updateMessages = useCallback((nextMessages) => {
    const limitedMessages = nextMessages.slice(-MAX_STORED_MESSAGES);
    messagesRef.current = limitedMessages;
    setMessages(limitedMessages);
    persistMessages(limitedMessages);
  }, []);

  const runRequest = useCallback(async (conversation) => {
    if (inFlightRef.current) return;

    const controller = new AbortController();
    controllerRef.current = controller;
    requestRef.current = conversation.slice(-10);
    inFlightRef.current = true;
    setLoading(true);
    setError('');

    try {
      const reply = await aiService.chat(requestRef.current, { signal: controller.signal });
      if (controller.signal.aborted) return;
      updateMessages([
        ...messagesRef.current,
        {
          id: `${Date.now()}-${Math.random()}`,
          role: 'assistant',
          content: reply,
          createdAt: Date.now(),
        },
      ]);
    } catch (requestError) {
      if (controller.signal.aborted || requestError?.code === 'ERR_CANCELED') return;
      setError(friendlyError(requestError));
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
        inFlightRef.current = false;
        setLoading(false);
      }
    }
  }, [updateMessages]);

  const send = useCallback((text) => {
    const content = String(text || '').trim().slice(0, 1000);
    if (!content || inFlightRef.current) return;

    const userMessage = {
      id: `${Date.now()}-${Math.random()}`,
      role: 'user',
      content,
      createdAt: Date.now(),
      emergency: EMERGENCY_PATTERN.test(content),
    };
    const nextMessages = [...messagesRef.current, userMessage].slice(-MAX_STORED_MESSAGES);
    updateMessages(nextMessages);
    const conversation = [...messagesRef.current.slice(0, -1), userMessage].slice(-10);
    runRequest(conversation);
  }, [runRequest, updateMessages]);

  const retry = useCallback(() => {
    if (requestRef.current && !inFlightRef.current) runRequest(requestRef.current);
  }, [runRequest]);

  const cancel = useCallback(() => {
    if (!controllerRef.current) return;
    controllerRef.current.abort();
    controllerRef.current = null;
    inFlightRef.current = false;
    setLoading(false);
  }, []);

  const clear = useCallback(() => {
    cancel();
    requestRef.current = null;
    setError('');
    updateMessages([]);
  }, [cancel, updateMessages]);

  useEffect(() => () => {
    controllerRef.current?.abort();
  }, []);

  return { messages, loading, error, send, retry, clear, cancel };
};

export { EMERGENCY_PATTERN };
export default useChat;
