export function buildCustomerPayload(values, customer = null) {
  const optional = (value) => value?.trim() || null;
  const payload = {
    hoTen: values.hoTen.trim(),
    email: values.email.trim(),
    gioiTinh: values.gioiTinh,
    soDienThoai: optional(values.soDienThoai),
    ngaySinh: optional(values.ngaySinh),
    cmndPassport: optional(values.cmndPassport),
  };

  if (customer) {
    if (!Object.hasOwn(customer, 'diaChi') || typeof customer.quocTich !== 'string' || !customer.quocTich.trim()
      || typeof customer.xepHang !== 'string' || !customer.xepHang.trim()
      || !Number.isInteger(customer.diemTichLuy) || customer.diemTichLuy < 0) {
      throw new Error('Backend chưa trả đủ thông tin hồ sơ khách hàng để cập nhật.');
    }
    payload.diaChi = customer.diaChi;
    payload.quocTich = customer.quocTich;
    payload.xepHang = customer.xepHang;
    payload.diemTichLuy = customer.diemTichLuy;
  }
  return payload;
}
