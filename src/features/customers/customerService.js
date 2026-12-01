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
};

export default customerService;
