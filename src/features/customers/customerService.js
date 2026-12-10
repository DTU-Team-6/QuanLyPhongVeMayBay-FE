import apiClient from '../../services/apiClient';

const customerService = {
  async list({ keyword, tieuChi, page, size }) {
    const query = new URLSearchParams({ page: String(page), size: String(size) });
    if (keyword) {
      query.set('keyword', keyword);
      query.set('tieuChi', tieuChi);
    }

    const response = await apiClient(`/khach-hang?${query}`, { method: 'GET' });
    const data = response?.data;
    if (!Array.isArray(data?.content) || !Number.isInteger(data.totalElements) || !Number.isInteger(data.totalPages)) {
      throw new Error('Dữ liệu danh sách khách hàng từ Backend không hợp lệ.');
    }
    return data;
  },

  async detail(id) {
    const response = await apiClient(`/khach-hang/${id}`, { method: 'GET' });
    if (!response?.data || response.data.id !== id) {
      throw new Error('Backend trả về thông tin khách hàng không hợp lệ.');
    }
    return response.data;
  },

  async create(payload) {
    return apiClient('/khach-hang', { method: 'POST', body: JSON.stringify(payload) });
  },

  async update(id, payload) {
    return apiClient(`/khach-hang/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
  },

  async disable(id) {
    const response = await apiClient(`/khach-hang/${id}`, { method: 'DELETE' });
    if (response?.data?.id !== id || response.data.trangThai !== 0) {
      throw new Error('Backend trả phản hồi không hợp lệ. Hãy tải lại danh sách để kiểm tra trạng thái.');
    }
    return response.data;
  },
};

export default customerService;
