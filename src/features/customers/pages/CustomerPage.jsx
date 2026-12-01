import { useMemo, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import AdminShell from '../../../components/layout/AdminShell';
import plusIcon from '../../../assets/employees/plus.svg';
import searchIcon from '../../../assets/employees/search.svg';
import searchButtonIcon from '../../../assets/employees/searchButton.svg';
import DEMO_CUSTOMERS from '../customerDemoData.js';

const PAGE_SIZE = 8;

function formatDate(date) {
  if (!date) return '—';
  const [year, month, day] = date.split('-');
  return year && month && day ? `${day}/${month}/${year}` : date;
}

function CustomerFormModal({ mode, customer, onClose, onSave }) {
  const isEditing = mode === 'edit';

  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    onSave(Object.fromEntries(new FormData(form)));
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#172137]/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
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
            aria-label="Đóng"
            className="rounded-md p-1 text-[#8a9ab1] hover:bg-[#f1f5f9] hover:text-[#33435e]"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
              <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        <form onSubmit={submit}>
          <div className="max-h-[min(70vh,520px)] space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
            {isEditing && (
              <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${customer.daXacThuc ? 'bg-[#e9fbf3] text-[#07805e]' : 'bg-[#fff7e6] text-[#a56800]'}`}>
                {customer.daXacThuc ? 'Khách hàng đã xác thực' : 'Chưa xác thực'}
              </span>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-[#33435e]">
                Họ tên *
                <input
                  required
                  name="hoTen"
                  defaultValue={customer?.hoTen || ''}
                  maxLength={100}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#c9d7e7] px-3 text-sm font-normal text-[#23324a] outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15"
                  placeholder="Nhập họ và tên"
                />
              </label>
              <label className="block text-xs font-semibold text-[#33435e]">
                Giới tính
                <select
                  name="gioiTinh"
                  defaultValue={customer?.gioiTinh || 'Nu'}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#c9d7e7] bg-white px-3 text-sm font-normal text-[#23324a] outline-none focus:border-[#0284c7]"
                >
                  <option value="Nu">Nữ</option>
                  <option value="Nam">Nam</option>
                  <option value="Khac">Khác</option>
                </select>
              </label>
              <label className="block text-xs font-semibold text-[#33435e]">
                Email *
                <input
                  required
                  type="email"
                  name="email"
                  defaultValue={customer?.email || ''}
                  maxLength={254}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#c9d7e7] px-3 text-sm font-normal text-[#23324a] outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15"
                  placeholder="email@example.com"
                />
              </label>
              <label className="block text-xs font-semibold text-[#33435e]">
                Số điện thoại *
                <input
                  required
                  type="tel"
                  name="soDienThoai"
                  defaultValue={customer?.soDienThoai || ''}
                  maxLength={20}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#c9d7e7] px-3 text-sm font-normal text-[#23324a] outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15"
                  placeholder="Nhập số điện thoại"
                />
              </label>
              <label className="block text-xs font-semibold text-[#33435e]">
                CMND-Passport *
                <input
                  required
                  name="giayTo"
                  defaultValue={customer?.giayTo || ''}
                  maxLength={30}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#c9d7e7] px-3 text-sm font-normal text-[#23324a] outline-none focus:border-[#0284c7] focus:ring-2 focus:ring-[#0284c7]/15"
                  placeholder="Nhập số giấy tờ"
                />
              </label>
              <label className="block text-xs font-semibold text-[#33435e]">
                Ngày sinh
                <input
                  type="date"
                  name="ngaySinh"
                  defaultValue={customer?.ngaySinh || ''}
                  className="mt-1.5 h-10 w-full rounded-lg border border-[#c9d7e7] bg-white px-3 text-sm font-normal text-[#23324a] outline-none focus:border-[#0284c7]"
                />
              </label>
            </div>

            <div className="flex gap-2 rounded-lg bg-[#e1f4ff] px-3.5 py-3 text-xs leading-relaxed text-[#1672a8]">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="mt-0.5 size-4 shrink-0">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
                <path d="M12 11v5m0-8h.01" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
              <p>Thông tin giấy tờ cần chính xác để xuất vé. Email được dùng để gửi xác nhận đặt chỗ và vé điện tử.</p>
            </div>
          </div>

          <footer className="flex justify-end gap-2 border-t border-[#e1e8f0] bg-[#f8fafc] px-5 py-3 sm:px-6">
            <button type="button" onClick={onClose} className="h-9 rounded-lg border border-[#c9d7e7] bg-white px-4 text-xs font-semibold text-[#3e506c] hover:bg-[#f2f7fb]">
              Hủy
            </button>
            <button type="submit" className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#0284c7] px-4 text-xs font-semibold text-white hover:bg-[#0369a1]">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4">
                <path d="m5 12 4 4L19 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Xác nhận
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default function CustomerPage() {
  const { user } = useAuth();
  const [customers, setCustomers] = useState(DEMO_CUSTOMERS);
  const [searchBy, setSearchBy] = useState('email');
  const [keyword, setKeyword] = useState('');
  const [appliedSearch, setAppliedSearch] = useState({ field: 'email', term: '' });
  const [page, setPage] = useState(0);
  const [modalMode, setModalMode] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [notice, setNotice] = useState('');

  const filteredCustomers = useMemo(() => {
    const term = appliedSearch.term.toLocaleLowerCase('vi').trim();
    if (!term) return customers;
    return customers.filter((customer) => customer[appliedSearch.field].toLocaleLowerCase('vi').includes(term));
  }, [customers, appliedSearch]);

  const pageCount = Math.ceil(filteredCustomers.length / PAGE_SIZE);
  const visibleCustomers = filteredCustomers.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const start = filteredCustomers.length ? page * PAGE_SIZE + 1 : 0;
  const end = Math.min((page + 1) * PAGE_SIZE, filteredCustomers.length);
  const newThisMonth = customers.filter((customer) => customer.moiTrongThang).length;

  function search(event) {
    event.preventDefault();
    setPage(0);
    setAppliedSearch({ field: searchBy, term: keyword.trim() });
  }

  function resetSearch() {
    setSearchBy('email');
    setKeyword('');
    setAppliedSearch({ field: 'email', term: '' });
    setPage(0);
  }

  function openCreateModal() {
    setSelectedCustomer(null);
    setModalMode('create');
  }

  function openEditModal(customer) {
    setSelectedCustomer(customer);
    setModalMode('edit');
  }

  function saveCustomer(values) {
    if (modalMode === 'edit' && selectedCustomer) {
      setCustomers((current) => current.map((customer) => (
        customer.id === selectedCustomer.id
          ? { ...customer, ...values }
          : customer
      )));
      setNotice('Đã cập nhật dữ liệu demo trong phiên này; thông tin chưa được lưu lên Backend.');
    } else {
      const nextId = Math.max(...customers.map((customer) => Number(customer.id.slice(2)))) + 1;
      setCustomers((current) => [{
        id: `KH${String(nextId).padStart(4, '0')}`,
        ...values,
        daXacThuc: false,
        moiTrongThang: true,
      }, ...current]);
      setPage(0);
      setNotice('Đã thêm dữ liệu demo trong phiên này; thông tin chưa được lưu lên Backend.');
    }
    setModalMode(null);
    setSelectedCustomer(null);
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
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-[#e1f4ff] px-2.5 py-1 text-[11px] font-semibold text-[#0874af]">{customers.length} khách hàng mẫu</span>
            <span className="rounded-full bg-[#e9fbf3] px-2.5 py-1 text-[11px] font-semibold text-[#07805e]">{newThisMonth} khách hàng mới tháng này (demo)</span>
          </div>
        </div>
        <button type="button" onClick={openCreateModal} className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0284c7] px-4 text-xs font-semibold text-white hover:bg-[#0369a1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]">
          <img src={plusIcon} alt="" className="size-4" />
          Thêm khách hàng
        </button>
      </div>

      <div role="status" className="mb-5 rounded-lg border border-[#bae6fd] bg-[#eff8ff] px-4 py-3 text-xs leading-relaxed text-[#075985]">
        Bản demo: dữ liệu minh họa; thao tác thêm và sửa chỉ cập nhật trong phiên hiện tại, chưa kết nối Backend.
      </div>
      {notice && (
        <div role="status" className="mb-5 rounded-lg border border-[#bae6fd] bg-[#eff8ff] px-4 py-3 text-xs text-[#075985]">
          {notice}
        </div>
      )}

      <form onSubmit={search} className="mb-5 grid gap-3 rounded-xl border border-[#dce5ef] bg-white p-4 shadow-sm md:grid-cols-[176px_minmax(0,1fr)_auto_auto] md:items-end">
        <label className="block text-[11px] font-semibold text-[#33435e]">
          Tìm theo
          <select value={searchBy} onChange={(event) => setSearchBy(event.target.value)} className="mt-1.5 h-9 w-full rounded-lg border border-[#c9d7e7] bg-white px-3 text-xs font-normal text-[#23324a] outline-none focus:border-[#0284c7]">
            <option value="email">Email</option>
            <option value="hoTen">Họ tên</option>
          </select>
        </label>
        <label className="block text-[11px] font-semibold text-[#33435e]">
          Từ khóa
          <span className="relative block">
            <input value={keyword} onChange={(event) => setKeyword(event.target.value)} maxLength={100} className="mt-1.5 h-9 w-full rounded-lg border border-[#c9d7e7] px-3 pr-9 text-xs font-normal text-[#23324a] outline-none focus:border-[#0284c7]" placeholder={searchBy === 'email' ? 'Nhập email khách hàng' : 'Nhập họ tên khách hàng'} />
            <img src={searchIcon} alt="" className="absolute right-3 top-4 size-4" />
          </span>
        </label>
        <button type="submit" className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#0284c7] px-4 text-xs font-semibold text-white hover:bg-[#0369a1]">
          <img src={searchButtonIcon} alt="" className="size-4" />
          Tìm
        </button>
        <button type="button" onClick={resetSearch} className="h-9 rounded-lg border border-[#c9d7e7] px-4 text-xs font-semibold text-[#3e506c] hover:bg-[#f2f7fb]">
          Đặt lại
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border border-[#dce5ef] bg-white">
        <table className="w-full min-w-[980px] border-collapse text-left text-xs">
          <thead className="bg-[#f0f4f8] text-[10px] font-semibold text-[#637692]">
            <tr>
              {['STT', 'Họ tên', 'Ngày sinh', 'Giới tính', 'Email', 'SĐT', 'CMND-Passport', 'Sửa'].map((title) => (
                <th key={title} scope="col" className="whitespace-nowrap px-3 py-3">{title}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleCustomers.map((customer, index) => (
              <tr key={customer.id} className="border-t border-[#e1e8f0] text-[#354660] hover:bg-[#f7fbfe]">
                <td className="px-3 py-3 text-[#72839c]">{start + index}</td>
                <td className="whitespace-nowrap px-3 py-3 font-semibold">{customer.hoTen}</td>
                <td className="whitespace-nowrap px-3 py-3">{formatDate(customer.ngaySinh)}</td>
                <td className="px-3 py-3">{customer.gioiTinh === 'Nu' ? 'Nữ' : customer.gioiTinh === 'Nam' ? 'Nam' : 'Khác'}</td>
                <td className="whitespace-nowrap px-3 py-3">{customer.email}</td>
                <td className="whitespace-nowrap px-3 py-3">{customer.soDienThoai}</td>
                <td className="whitespace-nowrap px-3 py-3">{customer.giayTo}</td>
                <td className="px-3 py-3">
                  <button type="button" onClick={() => openEditModal(customer)} className="font-semibold text-[#0284c7] hover:underline">
                    Sửa
                  </button>
                </td>
              </tr>
            ))}
            {visibleCustomers.length === 0 && (
              <tr>
                <td colSpan="8" className="px-4 py-12 text-center text-sm text-[#667895]">
                  Không tìm thấy khách hàng phù hợp. Hãy thử từ khóa khác.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#667895]">
        <span>Hiển thị {start}–{end} trong {filteredCustomers.length} bản ghi demo</span>
        <nav aria-label="Phân trang khách hàng" className="flex items-center gap-1.5">
          <button type="button" disabled={page === 0} onClick={() => setPage((current) => current - 1)} className="rounded-lg border border-[#c9d7e7] px-3 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-50">
            Trước
          </button>
          {Array.from({ length: pageCount }, (_, index) => (
            <button key={index} type="button" aria-current={page === index ? 'page' : undefined} onClick={() => setPage(index)} className={`min-w-8 rounded-lg border px-2.5 py-2 font-semibold ${page === index ? 'border-[#0284c7] bg-[#0284c7] text-white' : 'border-[#c9d7e7] text-[#3e506c] hover:bg-[#f2f7fb]'}`}>
              {index + 1}
            </button>
          ))}
          <button type="button" disabled={page >= pageCount - 1} onClick={() => setPage((current) => current + 1)} className="rounded-lg border border-[#c9d7e7] px-3 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-50">
            Sau
          </button>
        </nav>
      </div>

      {modalMode && (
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
    </AdminShell>
  );
}
