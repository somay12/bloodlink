import api from './api.js';

const dashboardService = {
  async getProfile() {
    const { data } = await api.get('/auth/me');
    return data.data.user;
  },
  async updateProfile(payload) {
    const { data } = await api.patch('/auth/profile', payload);
    return data.data.user;
  },
  async updatePassword(payload) {
    const { data } = await api.patch('/auth/password', payload);
    return data.data;
  },
  async history() {
    const { data } = await api.get('/donors/me/history');
    return data.data.donations;
  },
  async eligibility() {
    const { data } = await api.get('/donors/me/eligibility');
    return data.data;
  },
  async responded() {
    const { data } = await api.get('/requests/responded');
    return data.data.requests;
  },
  async myRequests() {
    const { data } = await api.get('/requests/mine');
    return data.data.requests;
  },
  async request(id) {
    const { data } = await api.get(`/requests/${id}`);
    return data.data.request;
  },
  async responses(id) {
    const { data } = await api.get(`/requests/${id}/responses`);
    return data.data.responses;
  },
  async updateResponse(requestId, donorId, status) {
    const { data } = await api.patch(`/requests/${requestId}/responses/${donorId}`, { status });
    return data.data.response;
  },
  async fulfill(requestId, donorIds) {
    const { data } = await api.patch(`/requests/${requestId}/fulfill`, { donorIds });
    return data.data.request;
  },
  async createRequest(payload) {
    const { data } = await api.post('/requests', payload);
    return data.data.request;
  },
  async closeRequest(requestId) {
    const { data } = await api.patch(`/requests/${requestId}`, { status: 'closed' });
    return data.data.request;
  },
};

export default dashboardService;
