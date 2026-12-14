import api from './api.js';

const aiService = {
  async chat(messages, { signal } = {}) {
    const requestMessages = messages
      .slice(-10)
      .map(({ role, content }) => ({ role, content: content.slice(0, 1000) }));
    const { data } = await api.post(
      '/ai/chat',
      { messages: requestMessages },
      { signal }
    );

    if (!data?.success || typeof data?.data?.reply !== 'string') {
      const error = new Error('Assistant response was invalid.');
      error.response = { status: 502 };
      throw error;
    }

    return data.data.reply;
  },
};

export default aiService;
