import { Router } from 'express';
import { assistantChatLimiter } from '../middleware/rateLimiters.js';
import optionalAssistantAuth from '../middleware/optionalAssistantAuth.js';
import { chat } from '../controllers/assistantController.js';

const router = Router();

const validateMessages = (req, res, next) => {
  const messages = req.body?.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ reply: 'Send at least one chat message to get started.' });
  }
  if (messages.length > 20) {
    return res.status(400).json({ reply: 'A chat can include at most 20 messages. Please clear the conversation and try again.' });
  }

  const validMessages = [];
  for (const message of messages) {
    if (!message || typeof message !== 'object' || Array.isArray(message)) {
      return res.status(400).json({ reply: 'Each message must include a valid role and text.' });
    }
    if (!['user', 'assistant'].includes(message.role)) {
      return res.status(400).json({ reply: 'Messages can only be from the user or assistant.' });
    }
    if (typeof message.content !== 'string' || !message.content.trim()) {
      return res.status(400).json({ reply: 'Messages must contain text.' });
    }
    if (message.content.length > 1000) {
      return res.status(400).json({ reply: 'Each message must be 1,000 characters or fewer.' });
    }
    validMessages.push({ role: message.role, content: message.content.trim() });
  }

  req.assistantMessages = validMessages;
  return next();
};

router.post('/chat', assistantChatLimiter, validateMessages, optionalAssistantAuth, chat);

export default router;
