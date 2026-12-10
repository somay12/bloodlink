import api from './api.js';

const donorService = {
  async list(params) {
    const { data } = await api.get('/donors', { params });
    return data.data;
  },
  async requestContact(donorId) {
    const { data } = await api.post(`/donors/${donorId}/contact`);
    return data.data;
  },
};

export default donorService;
