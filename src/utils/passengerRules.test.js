import test from 'node:test';
import assert from 'node:assert/strict';
import {
  tongSoKhach,
  tinhGioiHanKhach,
  MAX_TONG_KHACH,
} from './passengerRules.js';

test('tongSoKhach cong gop ca ba loai hanh khach', () => {
  assert.equal(tongSoKhach({ soNguoiLon: 2, soTreEm: 1, soEmBe: 1 }), 4);
  assert.equal(tongSoKhach({}), 0);
});

test('khong cho tang khi tong da cham tran 9', () => {
  const g = tinhGioiHanKhach({ soNguoiLon: 7, soTreEm: 2, soEmBe: 0 });
  assert.equal(g.tong, MAX_TONG_KHACH);
  assert.equal(g.conCho, false);
  assert.equal(g.tangNguoiLon, false);
  assert.equal(g.tangTreEm, false);
  assert.equal(g.tangEmBe, false);
});

test('em be khong duoc vuot qua nguoi lon', () => {
  const g = tinhGioiHanKhach({ soNguoiLon: 2, soTreEm: 0, soEmBe: 2 });
  assert.equal(g.tangEmBe, false);
  const g2 = tinhGioiHanKhach({ soNguoiLon: 3, soTreEm: 0, soEmBe: 2 });
  assert.equal(g2.tangEmBe, true);
});

test('giam nguoi lon giu toi thieu 1 va khong de em be nhieu hon nguoi lon', () => {
  assert.equal(tinhGioiHanKhach({ soNguoiLon: 1, soTreEm: 0, soEmBe: 0 }).giamNguoiLon, false);
  assert.equal(tinhGioiHanKhach({ soNguoiLon: 2, soTreEm: 0, soEmBe: 2 }).giamNguoiLon, false);
  assert.equal(tinhGioiHanKhach({ soNguoiLon: 3, soTreEm: 0, soEmBe: 2 }).giamNguoiLon, true);
});

test('con cho thi cho tang nguoi lon va tre em', () => {
  const g = tinhGioiHanKhach({ soNguoiLon: 1, soTreEm: 0, soEmBe: 0 });
  assert.equal(g.conCho, true);
  assert.equal(g.tangNguoiLon, true);
  assert.equal(g.tangTreEm, true);
  // 1 người lớn, 0 em bé: vẫn thêm được 1 em bé vì em bé không vượt quá người lớn.
  assert.equal(g.tangEmBe, true);
});
