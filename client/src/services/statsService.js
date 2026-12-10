import api from './api.js';

const statsService = {
  async get() {
    const { data } = await api.get('/stats');
    return data.data;
  },
};

export default statsService;
