import apiClient, { apiClientBlob } from './apiClient';

export const EXCEL_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
export const DEFAULT_EXCEL_FILENAME = 'bao-cao-doanh-thu.xlsx';

/**
 * Lấy tên tệp .xlsx an toàn từ header Content-Disposition (hỗ trợ filename* và filename).
 * Nếu header thiếu, bị ẩn bởi CORS, lỗi giải mã hoặc sai phần mở rộng thì dùng tên mặc định.
 */
export function extractExcelFilename(disposition = '', fallback = DEFAULT_EXCEL_FILENAME) {
  const header = String(disposition || '');
  const encoded = header.match(/filename\*\s*=\s*UTF-8''([^;]+)/i)?.[1];
  const plain = header.match(/filename\s*=\s*"?([^";]+)"?/i)?.[1];
  let name = encoded || plain || '';
  if (encoded) {
    try {
      name = decodeURIComponent(encoded.trim());
    } catch {
      return fallback;
    }
  }
  name = name.replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').trim();
  if (!name || name === '.' || name === '..' || !name.toLowerCase().endsWith('.xlsx')) {
    return fallback;
  }
  return name;
}

function normalizeExcelFilter(filter) {
  if (!filter || typeof filter !== 'object') {
    throw new Error('Thiếu điều kiện lọc báo cáo để xuất Excel.');
  }
  const payload = {
    startDate: filter.startDate,
    endDate: filter.endDate,
    reportType: filter.reportType,
    groupBy: filter.groupBy || 'DAY',
    trangThaiDatCho: filter.trangThaiDatCho || 'DA_THANH_TOAN',
  };
  if (typeof filter.maHang === 'string' && filter.maHang.trim()) {
    payload.maHang = filter.maHang.trim();
  }
  if (filter.nhanVienId !== undefined && filter.nhanVienId !== null && filter.nhanVienId !== '') {
    payload.nhanVienId = Number(filter.nhanVienId);
  }
  return payload;
}

/**
 * Chuẩn hóa payload theo đúng hợp đồng BaoCaoController.ExcelRequest:
 * { current: ReportFilterRequest, comparison: ReportFilterRequest | null }.
 * Hỗ trợ truyền trực tiếp ReportFilterRequest phẳng (tự bọc vào current).
 */
export function buildExcelRequestPayload(filter) {
  if (!filter || typeof filter !== 'object') {
    throw new Error('Thiếu điều kiện lọc báo cáo để xuất Excel.');
  }
  const hasWrapper = Object.hasOwn(filter, 'current');
  const current = hasWrapper ? filter.current : filter;
  const comparison = hasWrapper ? filter.comparison : null;
  return {
    current: normalizeExcelFilter(current),
    comparison: comparison ? normalizeExcelFilter(comparison) : null,
  };
}

function triggerBlobDownload(blob, filename) {
  const objectUrl = URL.createObjectURL(blob);
  try {
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Service gọi API Báo cáo & Thống kê từ Backend Spring Boot
 * Endpoint: /reports và /statistics
 */
export const reportService = {
  /**
   * Tạo báo cáo chi tiết qua POST /api/v1/reports
   * @param {Object} filter - ReportFilterRequest
   * @returns {Promise<Object>} ReportResponse
   */
  async createReport(filter, options = {}) {
    const res = await apiClient('/reports', {
      ...options,
      method: 'POST',
      body: JSON.stringify(filter),
    });
    return res?.data;
  },

  /**
   * Tạo báo cáo chi tiết qua GET /api/v1/reports/generate
   * @param {Object} filter - query parameters
   * @returns {Promise<Object>} ReportResponse
   */
  async generateReport(filter, options = {}) {
    const params = new URLSearchParams();
    Object.entries(filter).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value);
      }
    });
    const queryString = params.toString();
    const endpoint = queryString ? `/reports/generate?${queryString}` : '/reports/generate';
    const res = await apiClient(endpoint, options);
    return res?.data;
  },

  /**
   * Xuất báo cáo Excel (.xlsx) thật từ Backend qua POST /api/v1/reports/excel
   * @param {Object} filter - ExcelRequest ({ current, comparison }) hoặc ReportFilterRequest
   * @param {RequestInit} [options]
   * @returns {Promise<string>} Tên tệp đã tải về
   */
  async exportExcel(filter, options = {}) {
    const payload = buildExcelRequestPayload(filter);
    const { blob, contentType, disposition } = await apiClientBlob('/reports/excel', {
      ...options,
      method: 'POST',
      body: JSON.stringify(payload),
      headers: {
        Accept: EXCEL_MIME,
        ...(options.headers || {}),
      },
    });
    if (!blob || !blob.size || (contentType && !contentType.toLowerCase().includes(EXCEL_MIME))) {
      throw new Error('Máy chủ không trả về tệp Excel (.xlsx) hợp lệ.');
    }
    const filename = extractExcelFilename(disposition, DEFAULT_EXCEL_FILENAME);
    triggerBlobDownload(blob, filename);
    return filename;
  },

  /**
   * Lấy số liệu thống kê tổng hợp qua GET /api/v1/statistics
   * @param {Object} filter - StatisticsFilterRequest
   * @returns {Promise<Object>} StatisticsResponse
   */
  async getStatistics(filter = {}, options = {}) {
    const params = new URLSearchParams();
    Object.entries(filter).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value);
      }
    });
    const queryString = params.toString();
    const endpoint = queryString ? `/statistics?${queryString}` : '/statistics';
    const res = await apiClient(endpoint, options);
    return res?.data;
  },
};

export default reportService;
