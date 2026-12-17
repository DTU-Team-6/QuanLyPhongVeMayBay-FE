const PHONE_VN = /^0\d{9}$/;
const PHONE_INTERNATIONAL = /^\+[1-9]\d{7,14}$/;
const IDENTITY_DOCUMENT = /^[A-Za-z0-9]{6,20}$/;

export function validateInternationalPhone(value, required = false) {
  const phone = (value || '').trim();
  if (!phone) return required ? 'Vui lòng nhập số điện thoại.' : '';
  if (phone.length > 20) return 'Số điện thoại không vượt quá 20 ký tự.';
  if (phone.startsWith('+ ')) return 'Không đặt khoảng trắng ngay sau dấu +.';
  const compact = phone.replace(/ /g, '');
  return PHONE_INTERNATIONAL.test(compact) || PHONE_VN.test(compact)
    ? ''
    : 'Nhập số điện thoại Việt Nam (0xxxxxxxxx) hoặc số quốc tế bắt đầu bằng + (8–15 chữ số).';
}

export function validateIdentityDocument(value, required = false) {
  const document = (value || '').trim();
  if (!document) return required ? 'Vui lòng nhập CMND / Hộ chiếu.' : '';
  return IDENTITY_DOCUMENT.test(document)
    ? ''
    : 'CMND / Hộ chiếu gồm 6–20 chữ và số, không có khoảng trắng hay ký tự đặc biệt.';
}
