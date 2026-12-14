import asyncHandler from '../utils/asyncHandler.js';
import { AssistantServiceError, createAssistantReply } from '../services/aiService.js';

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
    const reply = await createAssistantReply(req.assistantMessages, req.assistantUserRole);
    return res.json({ reply });
  } catch (error) {
    const knownError = error instanceof AssistantServiceError;
    const status = knownError ? error.status : 502;
    const reply = knownError
      ? error.publicMessage
      : 'The assistant is temporarily unavailable. Please try again.';
    const code = knownError ? error.code : 'unexpected_service_error';

    console.error('[assistant] request failed', {
      code,
      status,
      providerStatus: knownError ? error.details?.providerStatus ?? null : null,
      providerName: knownError ? error.details?.providerName ?? null : null,
      providerMessage: knownError ? redactSecrets(error.details?.providerMessage ?? null) : null,
      message: redactSecrets(typeof error?.message === 'string' ? error.message.slice(0, 500) : String(error)),
      stack: redactSecrets(typeof error?.stack === 'string' ? error.stack.slice(0, 2000) : null),
    });
    return res.status(status).json({ reply });
  }
});

export { chat };
