export function validateInternationalPhone(value, required = false) {
  const phone = (value || '').trim();
  if (!phone && !required) return '';
  return /^\+[1-9]\d{7,14}$/.test(phone)
    ? ''
    : 'Nhập số điện thoại quốc tế bắt đầu bằng +, gồm 8–15 chữ số.';
}

export function validateIdentityDocument(value, type, required = false) {
  const document = (value || '').trim();
  if (!document) return required ? 'Vui lòng nhập số giấy tờ.' : '';
  if (!type) return 'Vui lòng chọn loại giấy tờ.';
  if (type === 'CMND') return /^\d{9}$/.test(document) ? '' : 'CMND phải gồm 9 chữ số.';
  if (type === 'CCCD') return /^\d{12}$/.test(document) ? '' : 'CCCD phải gồm 12 chữ số.';
  if (type === 'PASSPORT') return /^[A-Za-z0-9]{1,20}$/.test(document) ? '' : 'Hộ chiếu chỉ gồm chữ và số, tối đa 20 ký tự.';
  return 'Loại giấy tờ không hợp lệ.';
}
