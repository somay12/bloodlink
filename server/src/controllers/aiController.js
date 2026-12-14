import asyncHandler from '../utils/asyncHandler.js';
import { AiChatError, createAiChatReply } from '../services/aiService.js';

const redactSecrets = (value) => {
  if (typeof value !== 'string') return value;
  let out = value;
  for (const name of ['ANTHROPIC_API_KEY', 'GEMINI_API_KEY', 'JWT_SECRET', 'MONGO_URI']) {
    const secret = process.env[name];
    if (typeof secret === 'string' && secret) out = out.split(secret).join(`[REDACTED_${name}]`);
  }
  return out;
};

const chat = asyncHandler(async (req, res) => {
  try {
    const messages = req.body.messages.slice(-10);
    const reply = await createAiChatReply(messages);

    return res.json({
      success: true,
      data: { reply },
      message: 'Assistant reply generated',
    });
  } catch (error) {
    if (error instanceof AiChatError) {
      console.error('[ai/chat] request failed', {
        code: error.code,
        status: error.status,
        providerStatus: error.details?.providerStatus ?? null,
        providerName: error.details?.providerName ?? null,
        providerMessage: redactSecrets(error.details?.providerMessage ?? null),
        message: redactSecrets(error.message),
      });
      return res.status(error.status).json({
        success: false,
        data: null,
        message: error.publicMessage,
      });
    }

    console.error('[ai/chat] unexpected error', {
      message: redactSecrets(typeof error?.message === 'string' ? error.message.slice(0, 500) : String(error)),
      stack: redactSecrets(typeof error?.stack === 'string' ? error.stack.slice(0, 2000) : null),
    });
    return res.status(502).json({
      success: false,
      data: null,
      message: 'The assistant could not complete your request. Please try again.',
    });
  }
});

export { chat };
