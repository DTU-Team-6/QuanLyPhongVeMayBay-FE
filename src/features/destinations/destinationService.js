import apiClient from '../../services/apiClient';

export const destinationService = {
  async list(filter) {
    const response = await apiClient(`/destinations?${new URLSearchParams(filter)}`);
    return response.data;
  },

  async airports() {
    const response = await apiClient('/destinations/airports');
    return response.data;
  },

  async create(destination) {
    const response = await apiClient('/destinations', {
      method: 'POST',
      body: JSON.stringify(destination),
    });
    return response.data;
  },
};
