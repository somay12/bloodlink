import api from './api.js';

const campService = {
  async list(params = {}) {
    const { data } = await api.get('/camps', { params });
    return data.data;
  },
  async register(campId) {
    const { data } = await api.post(`/camps/${campId}/register`);
    return data.data;
  },
  async unregister(campId) {
    const { data } = await api.delete(`/camps/${campId}/register`);
    return data.data;
  },
};

export default campService;
