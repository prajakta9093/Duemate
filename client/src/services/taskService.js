/**
 * taskService.js – Client API calls for Tasks and file attachments.
 */
import api from './api';

export const taskService = {
  async listTasks(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined),
    );
    const { data } = await api.get('/tasks', { params: cleanParams });
    return data;
  },

  async getTask(id) {
    const { data } = await api.get(`/tasks/${id}`);
    return data.task;
  },

  async createTask(payload) {
    const { data } = await api.post('/tasks', payload);
    return data.task;
  },

  async updateTask(id, payload) {
    const { data } = await api.patch(`/tasks/${id}`, payload);
    return data.task;
  },

  async deleteTask(id) {
    const { data } = await api.delete(`/tasks/${id}`);
    return data;
  },

  async uploadAttachment(taskId, file) {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post(`/tasks/${taskId}/attachments`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.task;
  },

  async deleteAttachment(taskId, attachmentId) {
    const { data } = await api.delete(`/tasks/${taskId}/attachments/${attachmentId}`);
    return data.task;
  },
};

export default taskService;
