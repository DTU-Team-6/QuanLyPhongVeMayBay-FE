import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidRoundTripTime } from './roundTrip.js';

test('so sánh giờ hạ cánh và giờ khởi hành chiều về theo offset', () => {
  const outbound = { thoiGianHaCanh: { dateTime: '2026-12-20T20:00:00+07:00' } };

  assert.equal(isValidRoundTripTime(outbound, { thoiGianKhoiHanh: '2026-12-20T20:30:00+08:00' }), false);
  assert.equal(isValidRoundTripTime(outbound, { thoiGianKhoiHanh: '2026-12-20T21:00:00+08:00' }), true);
  assert.equal(isValidRoundTripTime(outbound, { thoiGianKhoiHanh: { dateTime: '2026-12-20T13:01:00Z' } }), true);
  assert.equal(isValidRoundTripTime(outbound, {}), false);
});
