import api from './api.js';

const assistantService = {
  async chat(messages) {
    const { data } = await api.post('/assistant/chat', { messages });
    return data.reply;
  },
};

export default assistantService;
