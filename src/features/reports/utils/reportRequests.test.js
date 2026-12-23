import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { loadReportBundle } from './reportRequests.js';

// Mock ./apiClient để import trực tiếp reportService.js dưới node --test (không cần Vite import.meta.env)
const stubApiClientUrl = `data:text/javascript;base64,${Buffer.from(`
  export let lastCall = null;
  let mockHandler = async () => { throw new Error('Chưa cấu hình mock apiClientBlob'); };
  export function __setMockBlobHandler(fn) { mockHandler = fn; }
  export default async function apiClient() { return {}; }
  export async function apiClientBlob(endpoint, options) {
    lastCall = { endpoint, options };
    return mockHandler(endpoint, options);
  }
`).toString('base64')}`;

const loaderSource = `
  const stubUrl = ${JSON.stringify(stubApiClientUrl)};
  export async function resolve(specifier, context, nextResolve) {
    if (specifier === './apiClient' && context.parentURL?.endsWith('/src/services/reportService.js')) {
      return { url: stubUrl, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  }
`;
register(`data:text/javascript;base64,${Buffer.from(loaderSource).toString('base64')}`);

const apiClientMock = await import(stubApiClientUrl);
const {
  EXCEL_MIME,
  DEFAULT_EXCEL_FILENAME,
  extractExcelFilename,
  buildExcelRequestPayload,
  reportService,
} = await import('../../../services/reportService.js');

const filter = { startDate: '2026-11-09', endDate: '2026-11-15', reportType: 'THEO_THOI_GIAN', groupBy: 'DAY', displayMode: 'BOTH', comparePrevious: true };
const response = (query) => ({ ...query, tienTe: 'VND', summary: { tongDoanhThu: 10, tongSoVe: 1 }, items: [{ key: '2026-11-10', doanhThu: 10 }] });

test('bundle gọi đúng loại dữ liệu và dùng chung request biểu đồ trùng báo cáo', async () => {
  const calls = [];
  const controller = new AbortController();
  const result = await loadReportBundle(filter, async (query, options) => {
    calls.push(query);
    assert.equal(options.signal, controller.signal);
    return response(query);
  }, controller.signal);
  assert.equal(calls.length, 3);
  assert.equal(result.report, result.trend);
  assert.equal(result.previous, result.previousTrend);
  assert.equal(result.airlines.reportType, 'THEO_HANG');
  assert.equal(result.previous.startDate, '2026-11-02');
  assert.equal(result.previous.endDate, '2026-11-08');
});

test('lỗi kỳ trước không dựng số liệu giả hoặc chặn kỳ hiện tại', async () => {
  const result = await loadReportBundle(filter, async (query) => {
    if (query.startDate === '2026-11-02') throw new Error('Kỳ trước lỗi');
    return response(query);
  });
  assert.equal(result.report.summary.tongDoanhThu, 10);
  assert.equal(result.previous, null);
  assert.equal(result.previousFailed, true);
  assert.equal(result.previousTrend, null);
});

test('snapshot không đổi khi người dùng sửa draft trong lúc API đang chạy', async () => {
  const draft = { ...filter, displayMode: 'TABLE', comparePrevious: false };
  let complete;
  const loading = loadReportBundle(draft, (query) => new Promise((resolve) => { complete = () => resolve(response(query)); }));
  draft.startDate = '2020-01-01';
  complete();
  const result = await loading;
  assert.equal(result.applied.startDate, '2026-11-09');
  assert.equal(result.report.startDate, '2026-11-09');
  assert.equal(result.trend, null);
});

test('request hủy không trả bundle cũ và dữ liệu sai kỳ không được chấp nhận', async () => {
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(loadReportBundle(filter, async (query) => response(query), controller.signal), { name: 'AbortError' });
  await assert.rejects(loadReportBundle(filter, async (query) => ({ ...response(query), startDate: '2020-01-01' })), /không hợp lệ/);
});

test('lỗi báo cáo chính được trả nguyên trạng để UI xử lý 401/403/validation', async () => {
  const denied = Object.assign(new Error('Không đủ quyền'), { status: 403, code: 'ACCESS_DENIED' });
  await assert.rejects(loadReportBundle(filter, async () => { throw denied; }), (error) => error === denied);
});

test('chế độ CHART vẫn tải đủ dữ liệu biểu đồ và dữ liệu bảng chi tiết', async () => {
  const chartFilter = { ...filter, reportType: 'THEO_HANG', displayMode: 'CHART', comparePrevious: true };
  const result = await loadReportBundle(chartFilter, async (query) => response(query));
  assert.equal(result.applied.displayMode, 'CHART');
  assert.equal(result.report.reportType, 'THEO_HANG');
  assert.equal(result.previous.reportType, 'THEO_HANG');
  assert.equal(result.trend.reportType, 'THEO_THOI_GIAN');
  assert.equal(result.previousTrend.reportType, 'THEO_THOI_GIAN');
  assert.equal(result.airlines, result.report);
});

test('extractExcelFilename đọc an toàn filename/filename* và fallback khi thiếu hoặc không hợp lệ', () => {
  assert.equal(
    extractExcelFilename('attachment; filename="bao-cao-2026-12-01-2026-12-07.xlsx"'),
    'bao-cao-2026-12-01-2026-12-07.xlsx'
  );
  assert.equal(
    extractExcelFilename("attachment; filename*=UTF-8''bao%20cao%20thang.xlsx"),
    'bao cao thang.xlsx'
  );
  assert.equal(
    extractExcelFilename('attachment; filename="bad/path:name.xlsx"'),
    'bad_path_name.xlsx'
  );
  assert.equal(extractExcelFilename('attachment; filename="report.csv"'), DEFAULT_EXCEL_FILENAME);
  assert.equal(extractExcelFilename("attachment; filename*=UTF-8''%E0%A4%A.xlsx"), DEFAULT_EXCEL_FILENAME);
  assert.equal(extractExcelFilename(''), DEFAULT_EXCEL_FILENAME);
});

test('buildExcelRequestPayload khớp hợp đồng BaoCaoController.ExcelRequest', () => {
  const wrapped = buildExcelRequestPayload({
    current: { ...filter, maHang: ' VN ', nhanVienId: '5' },
    comparison: { startDate: '2026-11-02', endDate: '2026-11-08', reportType: 'THEO_THOI_GIAN', groupBy: 'DAY' },
  });
  assert.deepEqual(wrapped, {
    current: {
      startDate: '2026-11-09',
      endDate: '2026-11-15',
      reportType: 'THEO_THOI_GIAN',
      groupBy: 'DAY',
      trangThaiDatCho: 'DA_THANH_TOAN',
      maHang: 'VN',
      nhanVienId: 5,
    },
    comparison: {
      startDate: '2026-11-02',
      endDate: '2026-11-08',
      reportType: 'THEO_THOI_GIAN',
      groupBy: 'DAY',
      trangThaiDatCho: 'DA_THANH_TOAN',
    },
  });

  const flat = buildExcelRequestPayload({ startDate: '2026-12-01', endDate: '2026-12-07', reportType: 'THEO_HANG' });
  assert.deepEqual(flat, {
    current: {
      startDate: '2026-12-01',
      endDate: '2026-12-07',
      reportType: 'THEO_HANG',
      groupBy: 'DAY',
      trangThaiDatCho: 'DA_THANH_TOAN',
    },
    comparison: null,
  });

  assert.throws(() => buildExcelRequestPayload(null), /Thiếu điều kiện lọc/);
});

function withMockBrowserDownload(fn, { throwOnClick = false } = {}) {
  const originalDocument = globalThis.document;
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  const events = { created: 0, revoked: [], appended: null, clicked: false, removed: false, download: '' };
  const fakeLink = {
    href: '',
    set download(value) { events.download = value; },
    get download() { return events.download; },
    click() {
      events.clicked = true;
      if (throwOnClick) throw new Error('click failed');
    },
    remove() { events.removed = true; },
  };
  URL.createObjectURL = () => {
    events.created += 1;
    return 'blob:mock-excel';
  };
  URL.revokeObjectURL = (url) => { events.revoked.push(url); };
  globalThis.document = {
    createElement(tag) {
      assert.equal(tag, 'a');
      return fakeLink;
    },
    body: {
      appendChild(el) { events.appended = el; },
    },
  };
  return Promise.resolve()
    .then(() => fn(events))
    .finally(() => {
      globalThis.document = originalDocument;
      URL.createObjectURL = originalCreate;
      URL.revokeObjectURL = originalRevoke;
    });
}

test('reportService.exportExcel gửi POST /reports/excel đúng header/body, tải file và giải phóng URL trong finally', async () => {
  await withMockBrowserDownload(async (events) => {
    const controller = new AbortController();
    apiClientMock.__setMockBlobHandler(async () => ({
      blob: new Blob(['PK\x03\x04mock-xlsx'], { type: EXCEL_MIME }),
      contentType: EXCEL_MIME,
      disposition: 'attachment; filename="bao-cao-2026-11-09-2026-11-15.xlsx"',
    }));

    const filename = await reportService.exportExcel(
      {
        current: filter,
        comparison: { startDate: '2026-11-02', endDate: '2026-11-08', reportType: 'THEO_THOI_GIAN', groupBy: 'DAY' },
      },
      { signal: controller.signal, headers: { 'X-Custom': '1' } }
    );

    assert.equal(filename, 'bao-cao-2026-11-09-2026-11-15.xlsx');
    assert.equal(apiClientMock.lastCall.endpoint, '/reports/excel');
    assert.equal(apiClientMock.lastCall.options.method, 'POST');
    assert.equal(apiClientMock.lastCall.options.signal, controller.signal);
    assert.equal(apiClientMock.lastCall.options.headers.Accept, EXCEL_MIME);
    assert.equal(apiClientMock.lastCall.options.headers['X-Custom'], '1');
    assert.deepEqual(JSON.parse(apiClientMock.lastCall.options.body), {
      current: {
        startDate: '2026-11-09',
        endDate: '2026-11-15',
        reportType: 'THEO_THOI_GIAN',
        groupBy: 'DAY',
        trangThaiDatCho: 'DA_THANH_TOAN',
      },
      comparison: {
        startDate: '2026-11-02',
        endDate: '2026-11-08',
        reportType: 'THEO_THOI_GIAN',
        groupBy: 'DAY',
        trangThaiDatCho: 'DA_THANH_TOAN',
      },
    });
    assert.equal(events.download, 'bao-cao-2026-11-09-2026-11-15.xlsx');
    assert.equal(events.clicked, true);
    assert.equal(events.removed, true);
    assert.deepEqual(events.revoked, ['blob:mock-excel']);
  });
});

test('reportService.exportExcel dùng fallback filename, vẫn revoke URL khi click lỗi và từ chối blob không hợp lệ', async () => {
  await withMockBrowserDownload(async (events) => {
    apiClientMock.__setMockBlobHandler(async () => ({
      blob: new Blob(['PK\x03\x04mock-xlsx'], { type: EXCEL_MIME }),
      contentType: EXCEL_MIME,
      disposition: '',
    }));
    const filename = await reportService.exportExcel(filter);
    assert.equal(filename, DEFAULT_EXCEL_FILENAME);
    assert.equal(events.download, DEFAULT_EXCEL_FILENAME);
    assert.deepEqual(events.revoked, ['blob:mock-excel']);
  });

  await withMockBrowserDownload(async (events) => {
    apiClientMock.__setMockBlobHandler(async () => ({
      blob: new Blob(['PK\x03\x04mock-xlsx'], { type: EXCEL_MIME }),
      contentType: EXCEL_MIME,
      disposition: '',
    }));
    await assert.rejects(reportService.exportExcel(filter), /click failed/);
    assert.deepEqual(events.revoked, ['blob:mock-excel']);
  }, { throwOnClick: true });

  await withMockBrowserDownload(async (events) => {
    apiClientMock.__setMockBlobHandler(async () => ({
      blob: new Blob(['not-excel'], { type: 'text/html' }),
      contentType: 'text/html',
      disposition: '',
    }));
    await assert.rejects(reportService.exportExcel(filter), /không trả về tệp Excel/);
    assert.equal(events.created, 0);
  });

  await withMockBrowserDownload(async (events) => {
    apiClientMock.__setMockBlobHandler(async () => ({
      blob: new Blob([], { type: EXCEL_MIME }),
      contentType: EXCEL_MIME,
      disposition: '',
    }));
    await assert.rejects(reportService.exportExcel(filter), /không trả về tệp Excel/);
    assert.equal(events.created, 0);
  });
});
