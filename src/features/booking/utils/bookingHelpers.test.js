import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOOKING_DRAFT_STORAGE_KEY,
  buildFlightSearchPath,
  clearBookingDraft,
  extractLocalDate,
  loadBookingDraft,
  mapProfileToPassenger,
  mergeProfileIntoPassengers,
  normalizePassengerName,
  resolveRestoredSelection,
  saveBookingDraft,
} from './bookingHelpers.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, val) => map.set(key, String(val)),
    removeItem: (key) => map.delete(key),
  };
}

test('extractLocalDate handles string, FlightTimeDto, array, and timezone-aware ISO', () => {
  assert.equal(extractLocalDate('2026-12-25T08:30:00'), '2026-12-25');
  assert.equal(extractLocalDate({ dateTime: '2026-12-26T00:15:00', timeZone: 'Asia/Ho_Chi_Minh' }), '2026-12-26');
  assert.equal(extractLocalDate({ dateTime: '2026-12-25T20:00:00Z', timeZone: 'Asia/Ho_Chi_Minh' }), '2026-12-26');
  assert.equal(extractLocalDate([2026, 5, 3]), '2026-05-03');
  assert.equal(extractLocalDate(null), '');
});

test('buildFlightSearchPath preserves exact searchQuery when available', () => {
  const path = buildFlightSearchPath({
    searchQuery: '?maDi=SGN&maDen=DAD&ngayDi=2026-12-25&ngayVe=2026-12-29&loaiVe=roundTrip&soNguoiLon=2&soTreEm=1&soEmBe=1',
    soNguoiLon: 2,
    soTreEm: 1,
    soEmBe: 1,
    loaiVe: 'roundTrip',
  });
  assert.equal(
    path,
    '/chuyen-bay?maDi=SGN&maDen=DAD&ngayDi=2026-12-25&ngayVe=2026-12-29&loaiVe=roundTrip&soNguoiLon=2&soTreEm=1&soEmBe=1'
  );
});

test('buildFlightSearchPath reconstructs round-trip and one-way query from selected flights', () => {
  const oneWay = buildFlightSearchPath({
    chuyenDi: {
      sanBayDi: { maSanBay: 'SGN' },
      sanBayDen: { maSanBay: 'HAN' },
      thoiGianKhoiHanh: { dateTime: '2026-12-25T07:00:00', timeZone: 'Asia/Ho_Chi_Minh' },
    },
    soNguoiLon: 2,
    soTreEm: 0,
    soEmBe: 1,
    loaiVe: 'oneWay',
  });
  assert.equal(
    oneWay,
    '/chuyen-bay?maDi=SGN&maDen=HAN&ngayDi=2026-12-25&loaiVe=oneWay&soNguoiLon=2&soTreEm=0&soEmBe=1'
  );

  const roundTrip = buildFlightSearchPath({
    chuyenDi: {
      sanBayDi: { maSanBay: 'SGN' },
      sanBayDen: { maSanBay: 'HAN' },
      thoiGianKhoiHanh: '2026-12-25T07:00:00',
    },
    chuyenVe: {
      sanBayDi: { maSanBay: 'HAN' },
      sanBayDen: { maSanBay: 'SGN' },
      thoiGianKhoiHanh: '2026-12-30T18:00:00',
    },
    soNguoiLon: 1,
    soTreEm: 1,
    soEmBe: 0,
    loaiVe: 'roundTrip',
  });
  assert.equal(
    roundTrip,
    '/chuyen-bay?maDi=SGN&maDen=HAN&ngayDi=2026-12-25&loaiVe=roundTrip&soNguoiLon=1&soTreEm=1&soEmBe=0&ngayVe=2026-12-30'
  );
});

test('buildFlightSearchPath safely falls back when no flight or query exists', () => {
  assert.equal(buildFlightSearchPath({}), '/chuyen-bay');
});

test('booking draft save/load/expire/clear works cleanly', () => {
  const storage = createMemoryStorage();
  const saved = saveBookingDraft(
    {
      chuyenDi: { hangVeId: 10 },
      chuyenVe: { hangVeId: 20 },
      loaiVe: 'roundTrip',
      soNguoiLon: 2,
      searchQuery: '?maDi=SGN&maDen=HAN',
    },
    storage
  );
  assert.equal(saved, true);

  const loaded = loadBookingDraft(storage);
  assert.equal(loaded.chuyenDi.hangVeId, 10);
  assert.equal(loaded.chuyenVe.hangVeId, 20);
  assert.equal(loaded.loaiVe, 'roundTrip');
  assert.equal(loaded.searchQuery, '?maDi=SGN&maDen=HAN');

  // Quá hạn 2 giờ
  const expired = loadBookingDraft(storage, Date.now() + 3 * 60 * 60 * 1000);
  assert.equal(expired, null);
  assert.equal(storage.getItem(BOOKING_DRAFT_STORAGE_KEY), null);

  saveBookingDraft({ chuyenDi: { hangVeId: 99 } }, storage);
  clearBookingDraft(storage);
  assert.equal(loadBookingDraft(storage), null);
});

test('normalizePassengerName removes Vietnamese accents and converts d/D', () => {
  assert.equal(normalizePassengerName('Nguyễn Văn Đức'), 'NGUYEN VAN DUC');
  assert.equal(normalizePassengerName('  đặng   thị-minh '), 'DANG THI-MINH');
  assert.equal(normalizePassengerName("O'Brien"), "O'BRIEN");
  assert.equal(normalizePassengerName(''), '');
});

test('mapProfileToPassenger maps complete profile and flags accent normalization', () => {
  const result = mapProfileToPassenger({
    hoTen: 'Nguyễn Văn An',
    gioiTinh: 'Nam',
    ngaySinh: '1998-04-12',
    cmndPassport: ' 079098001234 ',
    soDienThoai: ' 0912345678 ',
    email: 'an.nguyen@example.com',
  });

  assert.deepEqual(result.values, {
    hoTen: 'NGUYEN VAN AN',
    gioiTinh: 'Nam',
    ngaySinh: '1998-04-12',
    cmndPassport: '079098001234',
    soDienThoai: '0912345678',
    email: 'an.nguyen@example.com',
  });
  assert.equal(result.filledFields.length, 6);
  assert.equal(result.missingFields.length, 0);
  assert.equal(result.nameNormalized, true);
});

test('mapProfileToPassenger handles partial profile gracefully without blank overwrites', () => {
  const result = mapProfileToPassenger({
    hoTen: 'TRAN THI B',
    gioiTinh: '',
    ngaySinh: null,
    cmndPassport: null,
    soDienThoai: '',
    email: 'b@example.com',
  });

  assert.deepEqual(result.values, {
    hoTen: 'TRAN THI B',
    email: 'b@example.com',
  });
  assert.equal(result.filledFields.length, 2);
  assert.deepEqual(
    result.missingFields.map((f) => f.key),
    ['gioiTinh', 'ngaySinh', 'cmndPassport', 'soDienThoai']
  );
  assert.equal(result.nameNormalized, false);
});

test('mergeProfileIntoPassengers updates only first adult and preserves unmapped/manual fields', () => {
  const passengers = [
    {
      hoTen: 'MANUAL NAME',
      gioiTinh: 'Nu',
      ngaySinh: '2000-01-01',
      cmndPassport: 'MANUAL123',
      soDienThoai: '',
      email: '',
      hanhLyBoSungDi: '20kg',
      loaiHanhKhach: 'NGUOI_LON',
    },
    {
      hoTen: 'CHILD NAME',
      gioiTinh: 'Nam',
      ngaySinh: '2018-06-01',
      cmndPassport: '',
      soDienThoai: '',
      email: '',
      loaiHanhKhach: 'TRE_EM',
    },
  ];

  const { nextPassengers, targetIndex, appliedKeys } = mergeProfileIntoPassengers(passengers, {
    hoTen: 'PROFILE NAME',
    email: 'profile@example.com',
    soDienThoai: '0909123456',
  });

  assert.equal(targetIndex, 0);
  assert.deepEqual(appliedKeys, ['hoTen', 'email', 'soDienThoai']);
  assert.equal(nextPassengers[0].hoTen, 'PROFILE NAME');
  assert.equal(nextPassengers[0].email, 'profile@example.com');
  assert.equal(nextPassengers[0].soDienThoai, '0909123456');
  // Không ghi đè các trường hồ sơ bị thiếu
  assert.equal(nextPassengers[0].cmndPassport, 'MANUAL123');
  assert.equal(nextPassengers[0].ngaySinh, '2000-01-01');
  assert.equal(nextPassengers[0].gioiTinh, 'Nu');
  assert.equal(nextPassengers[0].hanhLyBoSungDi, '20kg');
  // Không đụng tới hành khách thứ 2
  assert.equal(nextPassengers[1].hoTen, 'CHILD NAME');
  assert.equal(nextPassengers[1].email, '');
});

test('resolveRestoredSelection filters flights by route and trip type', () => {
  const di = { sanBayDi: { maSanBay: 'SGN' }, sanBayDen: { maSanBay: 'HAN' }, hangVeId: 1 };
  const ve = { sanBayDi: { maSanBay: 'HAN' }, sanBayDen: { maSanBay: 'SGN' }, hangVeId: 2 };

  assert.deepEqual(
    resolveRestoredSelection({ di, ve }, { maDi: 'SGN', maDen: 'HAN', loaiVe: 'roundTrip' }),
    { di, ve }
  );
  assert.deepEqual(
    resolveRestoredSelection({ di, ve }, { maDi: 'SGN', maDen: 'HAN', loaiVe: 'oneWay' }),
    { di, ve: null }
  );
  assert.deepEqual(
    resolveRestoredSelection({ di, ve }, { maDi: 'DAD', maDen: 'HAN', loaiVe: 'roundTrip' }),
    { di: null, ve: null }
  );
});
