import asyncHandler from '../utils/asyncHandler.js';
import { AiChatError, createAiChatReply } from '../services/aiService.js';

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
      return res.status(error.status).json({
        success: false,
        data: null,
        message: error.publicMessage,
      });
    }

    return res.status(502).json({
      success: false,
      data: null,
      message: 'The assistant could not complete your request. Please try again.',
    });
  }
});

export { chat };
