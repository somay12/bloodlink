import { Router } from 'express';
import { body } from 'express-validator';
import { chat } from '../controllers/aiController.js';
import optionalAssistantAuth from '../middleware/optionalAssistantAuth.js';
import { aiChatLimiter } from '../middleware/rateLimiters.js';
import validate from '../middleware/validate.js';

const router = Router();
const roles = new Set(['user', 'assistant']);
const stripControlCharacters = (value) => value
  .replace(/[\u0000-\u001f\u007f-\u009f]/g, '')
  .trim();

const chatValidation = [
  body().custom((value) => {
    if (
      !value
      || typeof value !== 'object'
      || Array.isArray(value)
      || Object.keys(value).length !== 1
      || !Object.prototype.hasOwnProperty.call(value, 'messages')
    ) {
      throw new Error('Body must contain only a messages array.');
    }
    return true;
  }),
  body('messages')
    .isArray({ min: 1, max: 20 })
    .withMessage('Messages must be an array containing 1 to 20 items.'),
  body('messages').custom((messages) => {
    if (!Array.isArray(messages)) return true;
    for (const message of messages) {
      if (!message || typeof message !== 'object' || Array.isArray(message)) continue;
      if (
        Object.keys(message).length !== 2
        || !Object.prototype.hasOwnProperty.call(message, 'role')
        || !Object.prototype.hasOwnProperty.call(message, 'content')
      ) {
        throw new Error('Each message must contain only role and content fields.');
      }
    }
    const messageRoles = messages.map((message) => message?.role);
    if (messageRoles.every((role) => roles.has(role))) {
      if (messageRoles[messageRoles.length - 1] !== 'user') {
        throw new Error('The last message must be from the user.');
      }
      if (messageRoles.some((role, index) => index > 0 && role === messageRoles[index - 1])) {
        throw new Error('Message roles must alternate between user and assistant.');
      }
    }
    return true;
  }),
  body('messages.*.role')
    .isIn(['user', 'assistant'])
    .withMessage('Role must be user or assistant.'),
  body('messages.*.content')
    .isString()
    .withMessage('Content must be a string.')
    .bail()
    .customSanitizer(stripControlCharacters)
    .isLength({ min: 1, max: 1000 })
    .withMessage('Content must contain 1 to 1,000 characters after control characters are removed.'),
];

router.post('/chat', aiChatLimiter, chatValidation, validate, optionalAssistantAuth, chat);

export default router;
