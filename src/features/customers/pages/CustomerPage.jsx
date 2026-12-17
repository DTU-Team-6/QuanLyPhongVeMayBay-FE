import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import AdminShell from '../../../components/layout/AdminShell';
import plusIcon from '../../../assets/employees/plus.svg';
import searchIcon from '../../../assets/employees/search.svg';
import searchButtonIcon from '../../../assets/employees/searchButton.svg';
import customerService from '../customerService';
import { buildCustomerPayload, validateCustomerBirthDate, validateCustomerField } from '../customerForm';
import { adultDateLimit } from '../../auth/authValidation';

const PAGE_SIZE = 8;

function formatDate(date) {
  if (!date) return '—';
  const [year, month, day] = date.split('-');
  return year && month && day ? `${day}/${month}/${year}` : date;
}

function CustomerFormModal({ mode, customer, onClose, onSave }) {
  const isEditing = mode === 'edit';
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState(() => {
    const birthError = isEditing && validateCustomerBirthDate(customer?.ngaySinh);
    return birthError ? { ngaySinh: birthError } : {};
  });

  function updateFieldError(event) {
    const target = event.target;
    if (!target.name) return;
    setFieldErrors((previous) => {
      if (!previous[target.name] && target.name !== 'ngaySinh') return previous;
      const next = { ...previous };
      const message = validateCustomerField(target);
      if (message) next[target.name] = message;
      else delete next[target.name];
      return next;
    });
  }

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (saving) return;
    const fields = ['hoTen', 'gioiTinh', 'email', 'soDienThoai', 'cmndPassport', 'ngaySinh'];
    const errors = {};
    for (const name of fields) {
      const message = validateCustomerField(form.elements.namedItem(name));
      if (message) errors[name] = message;
    }
    setFieldErrors(errors);
    const firstInvalid = fields.find((name) => errors[name]);
    if (firstInvalid) {
      form.elements.namedItem(firstInvalid).focus();
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(Object.fromEntries(new FormData(form)));
    } catch (requestError) {
      setError(requestError);
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#172137]/50 p-4"
      onMouseDown={(event) => {
        if (!saving && event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="customer-modal-title"
        className="my-auto w-full max-w-[620px] overflow-hidden rounded-xl bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between border-b border-[#e1e8f0] px-5 py-4 sm:px-6">
          <div>
            <h2 id="customer-modal-title" className="text-lg font-bold text-[#172137]">
              {isEditing ? 'Sửa thông tin khách hàng' : 'Thêm khách hàng'}
            </h2>
            <p className="mt-1 text-xs text-[#72839c]">
              {isEditing ? `${customer.id} — ${customer.hoTen}` : 'Nhập thông tin khách hàng mới'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Đóng"
            className="rounded-md p-1 text-[#8a9ab1] hover:bg-[#f1f5f9] hover:text-[#33435e]"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
              <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        <form noValidate onSubmit={submit} onChange={updateFieldError}>
          <div className="max-h-[min(70vh,520px)] space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-[#33435e]">
                Họ tên *
                <input
                  required
                  name="hoTen"
                  defaultValue={customer?.hoTen || ''}
                  maxLength={100}
                  aria-invalid={Boolean(fieldErrors.hoTen)}
                  aria-describedby={fieldErrors.hoTen ? 'customer-name-error' : undefined}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#c9d7e7] px-3 text-sm font-normal text-[#23324a] outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15"
                  placeholder="Nhập họ và tên"
                />
                {fieldErrors.hoTen && <span id="customer-name-error" role="alert" className="mt-1 block text-xs text-red-700">{fieldErrors.hoTen}</span>}
              </label>
              <label className="block text-xs font-semibold text-[#33435e]">
                Giới tính
                <select
                  name="gioiTinh"
                  required
                  defaultValue={customer ? customer.gioiTinh || '' : 'Nu'}
                  aria-invalid={Boolean(fieldErrors.gioiTinh)}
                  aria-describedby={fieldErrors.gioiTinh ? 'customer-gender-error' : undefined}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#c9d7e7] bg-white px-3 text-sm font-normal text-[#23324a] outline-none focus:border-[#0284c7]"
                >
                  <option value="" disabled>Chọn giới tính</option>
                  <option value="Nu">Nữ</option>
                  <option value="Nam">Nam</option>
                  <option value="Khac">Khác</option>
                </select>
                {fieldErrors.gioiTinh && <span id="customer-gender-error" role="alert" className="mt-1 block text-xs text-red-700">{fieldErrors.gioiTinh}</span>}
              </label>
              <label className="block text-xs font-semibold text-[#33435e]">
                Email *
                <input
                  required
                  type="email"
                  name="email"
                  defaultValue={customer?.email || ''}
                  maxLength={100}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? 'customer-email-error' : undefined}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#c9d7e7] px-3 text-sm font-normal text-[#23324a] outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15"
                  placeholder="email@example.com"
                />
                {fieldErrors.email && <span id="customer-email-error" role="alert" className="mt-1 block text-xs text-red-700">{fieldErrors.email}</span>}
              </label>
              <label className="block text-xs font-semibold text-[#33435e]">
                Số điện thoại
                <input
                  type="tel"
                  name="soDienThoai"
                  defaultValue={customer?.soDienThoai || ''}
                  maxLength={20}
                  aria-invalid={Boolean(fieldErrors.soDienThoai)}
                  aria-describedby={fieldErrors.soDienThoai ? 'customer-phone-error' : undefined}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#c9d7e7] px-3 text-sm font-normal text-[#23324a] outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15"
                  placeholder="+84901234567"
                />
                {fieldErrors.soDienThoai && <span id="customer-phone-error" role="alert" className="mt-1 block text-xs text-red-700">{fieldErrors.soDienThoai}</span>}
              </label>
              <label className="block text-xs font-semibold text-[#33435e]">
                CCCD / Hộ chiếu
                <input
                  name="cmndPassport"
                  defaultValue={customer?.cmndPassport || ''}
                  maxLength={20}
                  aria-invalid={Boolean(fieldErrors.cmndPassport)}
                  aria-describedby={fieldErrors.cmndPassport ? 'customer-document-error' : undefined}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#c9d7e7] px-3 text-sm font-normal text-[#23324a] outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15"
                  placeholder="Nhập CCCD / Hộ chiếu"
                />
                {fieldErrors.cmndPassport && <span id="customer-document-error" role="alert" className="mt-1 block text-xs text-red-700">{fieldErrors.cmndPassport}</span>}
              </label>
              <label className="block text-xs font-semibold text-[#33435e]">
                Ngày sinh *
                <input
                  type="date"
                  name="ngaySinh"
                  required
                  max={adultDateLimit()}
                  defaultValue={customer?.ngaySinh || ''}
                  aria-invalid={Boolean(fieldErrors.ngaySinh)}
                  aria-describedby={fieldErrors.ngaySinh ? 'customer-birth-error' : undefined}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#c9d7e7] bg-white px-3 text-sm font-normal text-[#23324a] outline-none focus:border-[#0284c7]"
                />
                {fieldErrors.ngaySinh && <span id="customer-birth-error" role="alert" className="mt-1 block text-xs text-red-700">{fieldErrors.ngaySinh}</span>}
              </label>
            </div>

            {error && <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700"><p>{error.message}</p>{error.details?.map((detail, index) => <p key={`${detail.field}-${index}`}>{detail.message}</p>)}</div>}
            <div className="flex gap-2 rounded-lg bg-[#e1f4ff] px-3.5 py-3 text-xs leading-relaxed text-[#1672a8]">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="mt-0.5 size-4 shrink-0">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
                <path d="M12 11v5m0-8h.01" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
              <p>Thông tin giấy tờ cần chính xác để xuất vé. Email được dùng để gửi xác nhận đặt chỗ và vé điện tử.</p>
            </div>
            {!isEditing && <p className="text-xs text-[#667895]">Khách hàng tạo tại đây chưa có mật khẩu và chưa thể đăng nhập.</p>}
          </div>

          <footer className="flex justify-end gap-2 border-t border-[#e1e8f0] bg-[#f8fafc] px-5 py-3 sm:px-6">
            <button type="button" disabled={saving} onClick={onClose} className="h-9 rounded-lg border border-[#c9d7e7] bg-white px-4 text-xs font-semibold text-[#3e506c] hover:bg-[#f2f7fb] disabled:opacity-50">
              Hủy
            </button>
            <button type="submit" disabled={saving} className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#0284c7] px-4 text-xs font-semibold text-white hover:bg-[#0369a1] disabled:opacity-50">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4">
                <path d="m5 12 4 4L19 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {saving ? 'Đang lưu...' : 'Xác nhận'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

function CustomerDisableDialog({ customer, onClose, onConfirm }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  async function confirm() {
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      await onConfirm(customer);
    } catch (requestError) {
      setError(requestError);
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#172137]/50 p-4">
      <section role="dialog" aria-modal="true" aria-labelledby="disable-customer-title" className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
        <h2 id="disable-customer-title" className="text-lg font-bold text-[#172137]">Khóa tài khoản khách hàng?</h2>
        <p className="mt-3 text-sm text-[#475569]">Tài khoản {customer.hoTen} ({customer.email}) sẽ không thể đăng nhập. Lịch sử đặt chỗ vẫn được giữ lại.</p>
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error.message}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" disabled={saving} onClick={onClose} className="rounded-lg border border-[#c9d7e7] px-4 py-2 text-sm font-semibold disabled:opacity-50">Hủy</button>
          <button type="button" disabled={saving} onClick={confirm} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50">{saving ? 'Đang xử lý...' : 'Xác nhận khóa'}</button>
        </div>
      </section>
    </div>
  );
}

export default function CustomerPage() {
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reloadVersion, setReloadVersion] = useState(0);
  const [searchBy, setSearchBy] = useState('EMAIL');
  const [keyword, setKeyword] = useState('');
  const [appliedSearch, setAppliedSearch] = useState({ field: 'EMAIL', term: '' });
  const [hasSearched, setHasSearched] = useState(false);
  const [page, setPage] = useState(0);
  const [loadedPage, setLoadedPage] = useState(0);
  const [modalMode, setModalMode] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [disableTarget, setDisableTarget] = useState(null);

  const canManage = !authLoading && ['ADMIN', 'NHAN_VIEN'].includes(user?.vaiTro);
  const sessionUserId = useRef(null);
  const listLoading = useRef(false);
  const loadedKey = useRef('');
  const queryKey = JSON.stringify([user?.id, appliedSearch.field, appliedSearch.term]);
  sessionUserId.current = canManage ? user.id : null;

  useEffect(() => {
    setModalMode(null);
    setSelectedCustomer(null);
    setDisableTarget(null);
    setActionError(null);
    setNotice('');
    setLoadingDetail(false);
    setHasSearched(false);
  }, [canManage, user?.id]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!canManage) {
      listLoading.current = false;
      return undefined;
    }
    let active = true;
    listLoading.current = true;
    setLoading(true);
    setError(null);
    if (loadedKey.current !== queryKey) setData(null);
    customerService.list({ keyword: appliedSearch.term, tieuChi: appliedSearch.field, page, size: PAGE_SIZE })
      .then((result) => {
        if (!active) return;
        loadedKey.current = queryKey;
        setLoadedPage(page);
        setData(result);
      })
      .catch((requestError) => {
        if (!active) return;
        setData(null);
        setError(requestError);
      })
      .finally(() => {
        if (active) {
          listLoading.current = false;
          setLoading(false);
        }
      });
    return () => { active = false; };
  }, [canManage, appliedSearch, page, queryKey, reloadVersion]);

  const visibleData = canManage && loadedKey.current === queryKey ? data : null;
  const visibleCustomers = visibleData?.content ?? [];
  const total = visibleData?.totalElements ?? 0;
  const start = visibleCustomers.length ? loadedPage * PAGE_SIZE + 1 : 0;
  const end = visibleCustomers.length ? start + visibleCustomers.length - 1 : 0;

  function search(event) {
    event.preventDefault();
    setPage(0);
    setHasSearched(true);
    setAppliedSearch({ field: searchBy, term: keyword.trim() });
  }

  function resetSearch() {
    setSearchBy('EMAIL');
    setKeyword('');
    setHasSearched(false);
    setAppliedSearch({ field: 'EMAIL', term: '' });
    setPage(0);
  }

  function openCreateModal() {
    setNotice('');
    setActionError(null);
    setSelectedCustomer(null);
    setModalMode('create');
  }

  async function openEditModal(customer) {
    const requestUserId = sessionUserId.current;
    setNotice('');
    setActionError(null);
    setLoadingDetail(true);
    try {
      const detail = await customerService.detail(customer.id);
      if (requestUserId !== sessionUserId.current) return;
      if (detail.trangThai !== 1) {
        setReloadVersion((current) => current + 1);
        throw new Error('Khách hàng đã ngừng hoạt động hoặc có trạng thái không hợp lệ.');
      }
      if (typeof detail.hoTen !== 'string' || typeof detail.email !== 'string') {
        throw new Error('Backend chưa trả đủ thông tin hồ sơ khách hàng để cập nhật.');
      }
      buildCustomerPayload({ hoTen: detail.hoTen, email: detail.email, gioiTinh: detail.gioiTinh }, detail);
      setSelectedCustomer(detail);
      setModalMode('edit');
    } catch (requestError) {
      if (requestUserId === sessionUserId.current) {
        setActionError(requestError);
        if (requestError.code === 'CUSTOMER_NOT_FOUND' || requestError.code === 'CUSTOMER_ALREADY_INACTIVE') setReloadVersion((current) => current + 1);
      }
    } finally {
      if (requestUserId === sessionUserId.current) setLoadingDetail(false);
    }
  }

  async function saveCustomer(values) {
    if (!canManage) throw new Error('Phiên đăng nhập không còn quyền quản lý khách hàng.');
    const requestUserId = sessionUserId.current;
    const payload = buildCustomerPayload(values, modalMode === 'edit' ? selectedCustomer : null);
    if (modalMode === 'edit') {
      await customerService.update(selectedCustomer.id, payload);
      if (requestUserId !== sessionUserId.current) return;
      setNotice('Đã cập nhật khách hàng.');
    } else {
      await customerService.create(payload);
      if (requestUserId !== sessionUserId.current) return;
      setNotice('Đã thêm khách hàng.');
      setPage(0);
    }
    setModalMode(null);
    setSelectedCustomer(null);
    setReloadVersion((current) => current + 1);
  }

  async function disableCustomer(customer) {
    if (!canManage) throw new Error('Phiên đăng nhập không còn quyền quản lý khách hàng.');
    const requestUserId = sessionUserId.current;
    let alreadyInactive = false;
    try {
      await customerService.disable(customer.id);
    } catch (requestError) {
      if (requestUserId === sessionUserId.current && requestError.code === 'CUSTOMER_NOT_FOUND') {
        setReloadVersion((current) => current + 1);
      }
      if (requestError.status !== 409 || requestError.code !== 'CUSTOMER_ALREADY_INACTIVE') throw requestError;
      alreadyInactive = true;
    }
    if (requestUserId !== sessionUserId.current) return;
    setData((current) => current && {
      ...current,
      content: current.content.map((item) => item.id === customer.id ? { ...item, trangThai: 0 } : item),
    });
    if (listLoading.current) setReloadVersion((current) => current + 1);
    setDisableTarget(null);
    setNotice(alreadyInactive
      ? `Khách hàng ${customer.hoTen} đã bị khóa trước đó.`
      : `Đã khóa tài khoản khách hàng ${customer.hoTen}.`);
  }

  return (
    <AdminShell user={user} activeKey="customers">
      <div className="mb-6 flex items-center justify-between gap-3 text-xs text-[#667895]">
        <span>{user?.vaiTro === 'ADMIN' ? 'Quản trị' : 'Nhân viên'} / Quản lý khách hàng</span>
        <span>Vân Việt • HCM</span>
      </div>

      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-[#172137]">Quản lý khách hàng</h1>
          <p className="mt-1 text-sm text-[#667895]">Thông tin liên hệ và giấy tờ của khách hàng trong hệ thống.</p>
          {hasSearched && visibleData && <div className="mt-3"><span className="rounded-full bg-[#e1f4ff] px-2.5 py-1 text-[11px] font-semibold text-[#0874af]">{total} khách hàng phù hợp</span></div>}
        </div>
        <button type="button" disabled={!canManage || loadingDetail} onClick={openCreateModal} className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0284c7] px-4 text-xs font-semibold text-white hover:bg-[#0369a1] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]">
          <img src={plusIcon} alt="" className="size-4" />
          Thêm khách hàng
        </button>
      </div>

      {!canManage && <div role="status" className="mb-5 rounded-lg border border-[#bae6fd] bg-[#eff8ff] px-4 py-3 text-xs text-[#075985]">{authLoading ? 'Đang kiểm tra phiên đăng nhập...' : 'Cần đăng nhập bằng tài khoản quản trị hoặc nhân viên để xem khách hàng.'}</div>}
      {notice && (
        <div role="status" className="mb-5 rounded-lg border border-[#bae6fd] bg-[#eff8ff] px-4 py-3 text-xs text-[#075985]">
          {notice}
        </div>
      )}
      {actionError && <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{actionError.message}</div>}
      {loadingDetail && <div role="status" className="mb-5 text-xs text-[#667895]">Đang tải hồ sơ khách hàng...</div>}

      <form onSubmit={search} className="mb-5 grid gap-3 rounded-xl border border-[#dce5ef] bg-white p-4 shadow-sm md:grid-cols-[176px_minmax(0,1fr)_auto_auto] md:items-end">
        <label className="block text-[11px] font-semibold text-[#33435e]">
          Tìm theo
          <select disabled={!canManage} value={searchBy} onChange={(event) => setSearchBy(event.target.value)} className="mt-1.5 h-9 w-full rounded-lg border border-[#c9d7e7] bg-white px-3 text-xs font-normal text-[#23324a] outline-none focus:border-[#0284c7]">
            <option value="EMAIL">Email</option>
            <option value="HO_TEN">Họ tên</option>
          </select>
        </label>
        <label className="block text-[11px] font-semibold text-[#33435e]">
          Từ khóa
          <span className="relative block">
            <input disabled={!canManage} value={keyword} onChange={(event) => setKeyword(event.target.value)} maxLength={100} className="mt-1.5 h-9 w-full rounded-lg border border-[#c9d7e7] px-3 pr-9 text-xs font-normal text-[#23324a] outline-none focus:border-[#0284c7]" placeholder={searchBy === 'EMAIL' ? 'Nhập email khách hàng' : 'Nhập họ tên khách hàng'} />
            <img src={searchIcon} alt="" className="absolute right-3 top-4 size-4" />
          </span>
        </label>
        <button type="submit" disabled={!canManage} className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#0284c7] px-4 text-xs font-semibold text-white hover:bg-[#0369a1] disabled:opacity-50 md:justify-start">
          <span className="relative inline-flex items-center gap-2">
            <img src={searchButtonIcon} alt="" className="absolute right-full mr-2 size-4 md:static md:mr-0" />
            Tìm
          </span>
        </button>
        <button type="button" disabled={!canManage} onClick={resetSearch} className="h-9 rounded-lg border border-[#c9d7e7] px-4 text-xs font-semibold text-[#3e506c] hover:bg-[#f2f7fb] disabled:opacity-50">
          Đặt lại
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-[#dce5ef] bg-white">
        <table aria-busy={loading} className={`w-full min-w-[980px] border-collapse text-left text-xs transition-opacity ${loading && visibleData ? 'opacity-60' : ''}`}>
          <thead className="bg-[#f0f4f8] text-[10px] font-semibold text-[#637692]">
            <tr>
              {['STT', 'Họ tên', 'Ngày sinh', 'Giới tính', 'Email', 'SĐT', 'CCCD / Hộ chiếu', 'Trạng thái', 'Thao tác'].map((title) => (
                <th key={title} scope="col" className="whitespace-nowrap px-3 py-3">{title}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleCustomers.map((customer, index) => (
              <tr key={customer.id} className={`border-t border-[#e1e8f0] text-[#354660] hover:bg-[#f7fbfe] ${customer.trangThai === 0 ? 'opacity-60' : ''}`}>
                <td className="px-3 py-3 text-[#72839c]">{start + index}</td>
                <td className="whitespace-nowrap px-3 py-3 font-semibold">{customer.hoTen}</td>
                <td className="whitespace-nowrap px-3 py-3">{formatDate(customer.ngaySinh)}</td>
                <td className="px-3 py-3">{customer.gioiTinh === 'Nu' ? 'Nữ' : customer.gioiTinh === 'Nam' ? 'Nam' : 'Khác'}</td>
                <td className="whitespace-nowrap px-3 py-3">{customer.email}</td>
                <td className="whitespace-nowrap px-3 py-3">{customer.soDienThoai || '—'}</td>
                <td className="whitespace-nowrap px-3 py-3">{customer.cmndPassport || '—'}</td>
                <td className={`whitespace-nowrap px-3 py-3 ${customer.trangThai === 0 ? 'text-red-700' : customer.trangThai === 1 ? 'text-green-700' : ''}`}>
                  {customer.trangThai === 0 ? 'Đã khóa' : customer.trangThai === 1 ? 'Hoạt động' : 'Không rõ'}
                </td>
                <td className="px-3 py-3">
                  <button type="button" disabled={loading || loadingDetail || customer.trangThai !== 1} onClick={() => openEditModal(customer)} className="font-semibold text-[#0284c7] hover:underline disabled:cursor-not-allowed disabled:opacity-50">
                    Sửa
                  </button>
                  <button type="button" disabled={loading || loadingDetail || customer.trangThai !== 1 || customer.id === user?.id} onClick={() => { setNotice(''); setActionError(null); setDisableTarget(customer); }} aria-label={`Khóa tài khoản ${customer.hoTen}`} className="ml-3 whitespace-nowrap font-semibold text-red-600 hover:underline disabled:cursor-not-allowed disabled:opacity-50">
                    Khóa
                  </button>
                </td>
              </tr>
            ))}
            {!loading && !error && visibleData && visibleCustomers.length === 0 && (
              <tr>
                <td colSpan="9" className="px-4 py-12 text-center text-sm text-[#667895]">
                  Không tìm thấy khách hàng phù hợp. Hãy thử từ khóa khác.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {(authLoading || (canManage && loading && !visibleData)) && <div role="status" className="p-12 text-center text-sm text-[#667895]">Đang tải danh sách khách hàng...</div>}
        {canManage && !loading && error && <div role="alert" className="p-12 text-center text-sm"><p className="font-semibold">Không tải được danh sách khách hàng</p><p className="mt-2 text-[#667895]">{error.message}</p><button type="button" onClick={() => setReloadVersion((current) => current + 1)} className="mt-4 rounded-lg bg-[#0284c7] px-4 py-2 font-semibold text-white">Thử lại</button></div>}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#667895]">
        <span>{visibleData && `Hiển thị ${start}–${end} trong ${total} bản ghi`}</span>
        <nav aria-label="Phân trang khách hàng" className="flex items-center gap-1.5">
          <button type="button" disabled={!visibleData || loading || page === 0} onClick={() => setPage((current) => current - 1)} className="rounded-lg border border-[#c9d7e7] px-3 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-50">
            Trước
          </button>
          {visibleData && <span aria-current="page" className="rounded-lg bg-[#0284c7] px-3 py-2 font-semibold text-white">{loadedPage + 1}</span>}
          <button type="button" disabled={!visibleData || loading || page >= visibleData.totalPages - 1} onClick={() => setPage((current) => current + 1)} className="rounded-lg border border-[#c9d7e7] px-3 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-50">
            Sau
          </button>
        </nav>
      </div>

      {canManage && modalMode && (
        <CustomerFormModal
          mode={modalMode}
          customer={selectedCustomer}
          onClose={() => {
            setModalMode(null);
            setSelectedCustomer(null);
          }}
          onSave={saveCustomer}
        />
      )}
      {canManage && disableTarget && <CustomerDisableDialog customer={disableTarget} onClose={() => setDisableTarget(null)} onConfirm={disableCustomer} />}
    </AdminShell>
  );
}
