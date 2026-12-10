import api from './api.js';

const adminService = {
  async analytics() {
    const { data } = await api.get('/admin/analytics');
    return data.data;
  },
  async users(params) {
    const { data } = await api.get('/admin/users', { params });
    return data.data;
  },
  async verifyUser(userId) {
    const { data } = await api.patch(`/admin/users/${userId}/verify`);
    return data.data.user;
  },
  async toggleBlockUser(userId) {
    const { data } = await api.patch(`/admin/users/${userId}/block`);
    return data.data.user;
  },
  async requests(params) {
    const { data } = await api.get('/admin/requests', { params });
    return data.data;
  },
  async closeRequest(requestId) {
    const { data } = await api.patch(`/admin/requests/${requestId}/close`);
    return data.data.request;
  },
  async camps(params) {
    const { data } = await api.get('/camps', { params });
    return data.data.camps;
  },
  async createCamp(payload) {
    const { data } = await api.post('/camps', payload);
    return data.data.camp;
  },
  async updateCamp(campId, payload) {
    const { data } = await api.patch(`/camps/${campId}`, payload);
    return data.data.camp;
  },
  async deleteCamp(campId) {
    const { data } = await api.delete(`/camps/${campId}`);
    return data.data.camp;
  },
};

export default adminService;
