import api from './api.js';

const requestService = {
  async list(params) {
    const { data } = await api.get('/requests', { params });
    return data.data;
  },
  async respond(requestId, message = '') {
    const { data } = await api.post(`/requests/${requestId}/respond`, {
      ...(message.trim() ? { message: message.trim() } : {}),
    });
    return data.data;
  },
};

export default requestService;
