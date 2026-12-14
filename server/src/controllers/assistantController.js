import asyncHandler from '../utils/asyncHandler.js';
import { AssistantServiceError, createAssistantReply } from '../services/aiService.js';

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

    console.error(`[assistant] ${code}`);
    return res.status(status).json({ reply });
  }
});

export { chat };
