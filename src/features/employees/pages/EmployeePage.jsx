import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import AdminShell from '../../../components/layout/AdminShell';
import employeeService from '../employeeService';
import { TIEU_CHI_TIM } from '../employeeTypes';
import EmployeeForm, { EmployeeFormInfo } from '../components/EmployeeForm';
import plusIcon from '../../../assets/employees/plus.svg';
import searchIcon from '../../../assets/employees/search.svg';
import searchButtonIcon from '../../../assets/employees/searchButton.svg';
import EmployeeDeleteDialog from '../components/EmployeeDeleteDialog';

const PAGE_SIZE = 20;

function formatDate(date) {
  if (!date) return '—';
  const [year, month, day] = date.split('-');
  return year && month && day ? `${day}/${month}/${year}` : date;
}

function EmployeeShell({ children, user }) {
  return (
    <AdminShell user={user} activeKey="employees">
      {children}
    </AdminShell>
  );
}

export default function EmployeePage() {
  const { user, loading: authLoading } = useAuth();
  const [searchBy, setSearchBy] = useState('MA_NHAN_VIEN');
  const [keyword, setKeyword] = useState('');
  const [filter, setFilter] = useState({ trang: 0, kichThuoc: PAGE_SIZE });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formMode, setFormMode] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [notice, setNotice] = useState('');
  const isAdmin = !authLoading && user?.vaiTro === 'ADMIN';
  const sessionUserId = useRef(null);
  const currentFilter = useRef(filter);
  const listRequest = useRef(0);
  const loadRef = useRef(null);
  sessionUserId.current = isAdmin ? user.id : null;
  currentFilter.current = filter;

  const load = useCallback(async ({ background = false } = {}) => {
    const requestId = ++listRequest.current;
    const requestUserId = sessionUserId.current;
    if (!background) setLoading(true);
    setError(null);
    try {
      const result = await employeeService.list(filter);
      if (requestId === listRequest.current && requestUserId === sessionUserId.current) setData(result);
    } catch (requestError) {
      if (requestId === listRequest.current && requestUserId === sessionUserId.current) {
        if (!background) setData(null);
        setError(requestError);
      }
    } finally {
      if (requestId === listRequest.current && requestUserId === sessionUserId.current) setLoading(false);
    }
  }, [filter]);
  loadRef.current = load;

  useEffect(() => {
    if (isAdmin) load();
    return () => { listRequest.current += 1; };
  }, [isAdmin, user?.id, load]);

  useEffect(() => {
    setDeleteTarget(null);
  }, [isAdmin, user?.id]);

  const employees = isAdmin ? data?.nhanVien || [] : [];
  const total = isAdmin ? data?.tongSo || 0 : 0;
  const start = total ? filter.trang * PAGE_SIZE + 1 : 0;
  const end = Math.min((filter.trang + 1) * PAGE_SIZE, total);
  const backendPending = error?.status === 404 || error?.status === 405;

  function search(event) {
    event.preventDefault();
    if (!isAdmin) return;
    const term = keyword.trim();
    setFilter(term
      ? { tieuChi: searchBy, tuKhoa: term, trang: 0, kichThuoc: PAGE_SIZE }
      : { trang: 0, kichThuoc: PAGE_SIZE });
  }

  function reset() {
    setSearchBy('MA_NHAN_VIEN');
    setKeyword('');
    setFilter({ trang: 0, kichThuoc: PAGE_SIZE });
  }

  async function saveEmployee(payload) {
    if (!isAdmin) throw new Error('Cần đăng nhập Admin để lưu thông tin nhân viên.');
    if (formMode === 'create') {
      await employeeService.create(payload);
      setNotice('Thêm nhân viên thành công.');
      setFormMode(null);
      load();
    } else if (formMode === 'edit' && selectedEmployee) {
      await employeeService.update(selectedEmployee.id, payload);
      setNotice(`Cập nhật nhân viên ${selectedEmployee.maNhanVien} thành công.`);
      setFormMode(null);
      setSelectedEmployee(null);
      load();
    }
  }

  async function deleteEmployee(employee) {
    if (!isAdmin) throw new Error('Cần đăng nhập Admin để khóa tài khoản nhân viên.');
    if (employee.id === user?.id) throw new Error('Không thể tự khóa tài khoản của mình.');
    const requestUserId = sessionUserId.current;
    let alreadyInactive = false;
    try {
      await employeeService.remove(employee.id);
    } catch (requestError) {
      if (requestError.status !== 409 || requestError.code !== 'EMPLOYEE_ALREADY_INACTIVE') throw requestError;
      alreadyInactive = true;
    }
    if (requestUserId !== sessionUserId.current) return;
    setData((current) => {
      if (!current?.nhanVien.some((item) => item.id === employee.id)) return current;
      const tongSo = Math.max(0, current.tongSo - 1);
      return {
        ...current,
        nhanVien: current.nhanVien.filter((item) => item.id !== employee.id),
        tongSo,
        tongTrang: Math.ceil(tongSo / current.kichThuoc),
      };
    });
    setDeleteTarget(null);
    setNotice(alreadyInactive
      ? `Tài khoản nhân viên ${employee.maNhanVien} đã bị khóa trước đó.`
      : `Đã khóa tài khoản nhân viên ${employee.maNhanVien} - ${employee.hoTen}.`);
    if (currentFilter.current === filter && filter.trang > 0 && data?.nhanVien.length === 1 && data.nhanVien[0].id === employee.id) {
      setFilter((current) => ({ ...current, trang: current.trang - 1 }));
    } else {
      loadRef.current({ background: true });
    }
  }

  if (formMode === 'create') return <EmployeeShell user={user}>
    <div className="mb-6 flex justify-between text-xs text-[#64748b]"><span>Quản trị / Quản lý nhân viên</span><span>Vân Việt • HCM</span></div>
    <div className="mb-6"><h1 className="text-2xl font-bold text-[#0f172a]">Thêm nhân viên</h1><p className="mt-1 text-sm text-[#64748b]">Tạo tài khoản mới và thiết lập quyền truy cập phù hợp.</p></div>
    <EmployeeForm mode="create" canSubmit={isAdmin} onCancel={() => setFormMode(null)} onSave={saveEmployee} />
    <EmployeeFormInfo mode="create" />
  </EmployeeShell>;

  if (formMode === 'edit' && selectedEmployee) return <EmployeeShell user={user}>
    <div className="mb-6 flex justify-between text-xs text-[#64748b]"><span>Quản trị / Quản lý nhân viên</span><span>Vân Việt • HCM</span></div>
    <div className="mb-6"><h1 className="text-2xl font-bold text-[#0f172a]">Sửa nhân viên</h1><p className="mt-1 text-sm text-[#64748b]">{selectedEmployee.maNhanVien} – {selectedEmployee.hoTen} • Cập nhật thông tin và quyền truy cập.</p></div>
    <EmployeeForm mode="edit" employee={selectedEmployee} onCancel={() => { setFormMode(null); setSelectedEmployee(null); }} onSave={saveEmployee} />
    <EmployeeFormInfo mode="edit" />
  </EmployeeShell>;

  return (
    <EmployeeShell user={user}>
      <div className="mb-7 flex items-center justify-between text-xs text-[#667895]"><span>Quản trị / Quản lý nhân viên</span><span>Vân Việt • HCM</span></div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div><h1 className="text-[24px] font-bold tracking-tight">Quản lý nhân viên</h1><p className="mt-1 text-sm text-[#667895]">{data ? `${total} tài khoản` : 'Tài khoản'} • Quản lý thông tin và phân quyền đội ngũ phòng vé.</p></div>
        <button type="button" onClick={() => { setNotice(''); setFormMode('create'); }} className="inline-flex items-center gap-2 rounded-lg bg-[#0284c7] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0369a1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"><img src={plusIcon} alt="" className="size-4" />Thêm nhân viên</button>
      </div>
      {!isAdmin && <div role="status" className="mb-6 rounded-lg border border-[#bae6fd] bg-[#e0f2fe] px-4 py-3 text-sm text-[#075985]">{authLoading ? 'Đang kiểm tra phiên đăng nhập...' : 'Đây là bản xem giao diện. Đăng nhập bằng tài khoản Admin và chạy Backend để xem dữ liệu, thêm, sửa hoặc xóa nhân viên.'}</div>}
      {notice && <div role="status" className="mb-6 rounded-lg border border-[#9be8c4] bg-[#eafbf3] px-4 py-3 text-sm font-semibold text-[#086b51]">{notice}</div>}
      <form onSubmit={search} className="mb-6 grid gap-4 rounded-xl border border-[#dce5ef] bg-white p-5 shadow-sm md:grid-cols-[240px_minmax(0,1fr)_auto_auto] md:items-end">
        <label className="block text-xs font-semibold text-[#33435e]">Tìm theo<select disabled={!isAdmin} className="mt-2 h-10 w-full rounded-lg border border-[#c9d7e7] bg-white px-3 text-sm font-normal text-[#23324a] focus:border-[#0284c7] focus:outline-none disabled:opacity-50" value={searchBy} onChange={(event) => setSearchBy(event.target.value)}>{TIEU_CHI_TIM.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        <label className="block text-xs font-semibold text-[#33435e]">Từ khóa<div className="relative"><input disabled={!isAdmin} className="mt-2 h-10 w-full rounded-lg border border-[#c9d7e7] px-3 pr-9 text-sm font-normal focus:border-[#0284c7] focus:outline-none disabled:opacity-50" value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="Nhập mã nhân viên hoặc họ tên" maxLength={40} /><img src={searchIcon} alt="" className="absolute right-3 top-5 size-4" /></div></label>
        <button type="submit" disabled={!isAdmin} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#0284c7] px-5 text-sm font-semibold text-white hover:bg-[#0369a1] disabled:cursor-not-allowed disabled:opacity-50 md:justify-start"><span className="relative inline-flex items-center gap-2"><img src={searchButtonIcon} alt="" className="absolute right-full mr-2 size-4 md:static md:mr-0" />Tìm</span></button>
        <button type="button" disabled={!isAdmin} onClick={reset} className="h-10 rounded-lg border border-[#c9d7e7] px-5 text-sm font-semibold text-[#3e506c] hover:bg-[#f2f7fb] disabled:cursor-not-allowed disabled:opacity-50">Đặt lại</button>
      </form>
      <div className="overflow-x-auto rounded-xl border border-[#dce5ef] bg-white">
        <table className="w-full min-w-[1050px] border-collapse text-left text-[13px]">
          <thead className="bg-[#f0f4f8] text-xs font-semibold text-[#637692]"><tr>{['STT', 'Mã NV', 'Họ tên', 'Ngày sinh', 'Giới tính', 'Email', 'SĐT', 'Phân quyền', 'Sửa / Khóa'].map((title) => <th key={title} scope="col" className="px-4 py-4">{title}</th>)}</tr></thead>
          <tbody>
            {employees.map((employee, index) => <tr key={employee.id} className="border-t border-[#e1e8f0] text-[#354660] hover:bg-[#f7fbfe]">
              <td className="px-4 py-4 text-[#72839c]">{start + index}</td>
              <td className="px-4 py-4">{employee.maNhanVien}</td>
              <td className="px-4 py-4 font-semibold">{employee.hoTen}</td>
              <td className="px-4 py-4">{formatDate(employee.ngaySinh)}</td>
              <td className="px-4 py-4">{{ Nam: 'Nam', Nu: 'Nữ', Khac: 'Khác' }[employee.gioiTinh] || employee.gioiTinh}</td>
              <td className="px-4 py-4">{employee.email}</td>
              <td className="px-4 py-4">{employee.soDienThoai}</td>
              <td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${employee.vaiTro === 'ADMIN' ? 'bg-[#dff1fc] text-[#0076b6]' : 'bg-[#eef2f6] text-[#637692]'}`}>{employee.vaiTro === 'ADMIN' ? 'Admin' : 'Nhân viên'}</span></td>
              <td className="px-4 py-4"><button type="button" onClick={() => { setSelectedEmployee(employee); setFormMode('edit'); setNotice(''); }} className="mr-3 font-semibold text-[#0284c7] hover:underline">Sửa</button><button type="button" disabled={!isAdmin || employee.id === user?.id} title={employee.id === user?.id ? 'Không thể tự khóa tài khoản của mình' : undefined} onClick={() => { setDeleteTarget(employee); setNotice(''); }} className="font-semibold text-red-600 hover:underline disabled:cursor-not-allowed disabled:opacity-50">Khóa</button></td>
            </tr>)}
          </tbody>
        </table>
        {loading && <div className="p-12 text-center text-sm text-[#667895]" role="status">Đang tải danh sách nhân viên...</div>}
        {!loading && error && <div className="p-12 text-center text-sm" role="alert"><p className="font-semibold text-[#172137]">{backendPending ? 'API danh sách nhân viên đang chờ Backend cập nhật' : 'Không tải được danh sách nhân viên'}</p><p className="mt-2 text-[#667895]">{backendPending ? 'Endpoint GET /api/v1/nhan-vien chưa có trên nhánh develop.' : error.message}</p><button type="button" onClick={() => load()} className="mt-4 rounded-lg bg-[#0284c7] px-4 py-2 font-semibold text-white">Thử lại</button></div>}
        {!loading && !error && employees.length === 0 && <div className="p-12 text-center text-sm"><p className="font-semibold">{!isAdmin ? 'Đăng nhập Admin để tải danh sách' : filter.tuKhoa ? 'Không có kết quả phù hợp' : 'Chưa có nhân viên'}</p><p className="mt-2 text-[#667895]">{!isAdmin ? 'Dữ liệu nhân viên không hiển thị khi chưa xác thực.' : filter.tuKhoa ? 'Thử thay đổi từ khóa hoặc tiêu chí tìm kiếm.' : 'Danh sách nhân viên sẽ hiển thị tại đây.'}</p></div>}
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#667895]"><span>Hiển thị {start}–{end} trong {total} bản ghi</span><div className="flex items-center gap-2"><button type="button" disabled={filter.trang === 0 || loading} onClick={() => setFilter((current) => ({ ...current, trang: current.trang - 1 }))} className="rounded-lg border border-[#c9d7e7] px-4 py-2 disabled:opacity-50">Trước</button><span className="rounded-lg bg-[#0284c7] px-3 py-2 font-semibold text-white">{filter.trang + 1}</span><button type="button" disabled={!data || filter.trang >= data.tongTrang - 1 || loading} onClick={() => setFilter((current) => ({ ...current, trang: current.trang + 1 }))} className="rounded-lg border border-[#c9d7e7] px-4 py-2 disabled:opacity-50">Sau</button></div></div>
      {isAdmin && deleteTarget && <EmployeeDeleteDialog employee={deleteTarget} onCancel={() => setDeleteTarget(null)} onConfirm={deleteEmployee} />}
    </EmployeeShell>
  );
}
