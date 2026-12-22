export function isValidRoundTripTime(outbound, inbound) {
  if (!outbound || !inbound) return false;
  const arrival = outbound.thoiGianHaCanh;
  const departure = inbound.thoiGianKhoiHanh;
  const arrivalMs = Date.parse(typeof arrival === 'string' ? arrival : arrival?.dateTime);
  const departureMs = Date.parse(typeof departure === 'string' ? departure : departure?.dateTime);
  return Number.isFinite(arrivalMs) && Number.isFinite(departureMs) && departureMs >= arrivalMs;
}
