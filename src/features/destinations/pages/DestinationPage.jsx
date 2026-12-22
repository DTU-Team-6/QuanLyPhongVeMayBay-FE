import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminShell from '../../../components/layout/AdminShell';
import Loading from '../../../components/common/Loading';
import { destinationService } from '../destinationService';

const inputClass = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm';

export default function DestinationPage({ admin = false, showCreate = false, introduction = false }) {
  const [airports, setAirports] = useState([]);
  const [airportError, setAirportError] = useState('');
  const [keyword, setKeyword] = useState('');
  const [search, setSearch] = useState({ keyword: '', maSanBay: '', page: 0 });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    destinationService.airports()
      .then((data) => { if (active) setAirports(data); })
      .catch((error) => { if (active) setAirportError(error.message || 'Chưa tải được danh mục sân bay.'); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setListError('');
    destinationService.list({ ...search, size: admin ? 10 : 9 })
      .then((data) => { if (active) setResult(data); })
      .catch((error) => { if (active) setListError(error.message || 'Chưa tải được danh sách điểm đến.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search, admin]);

  const createDestination = async (event) => {
    event.preventDefault();
    if (saving) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setSaving(true);
    setFormError('');
    setNotice('');
    try {
      const destination = await destinationService.create({
        tenDiemDen: values.tenDiemDen.trim(),
        maSanBay: values.maSanBay,
        moTa: values.moTa.trim() || null,
        hinhAnh: values.hinhAnh.trim() || null,
      });
      form.reset();
      setNotice(`Đã thêm điểm đến ${destination.tenDiemDen}.`);
      setKeyword('');
      setSearch({ keyword: '', maSanBay: '', page: 0 });
    } catch (error) {
      const detail = error.details?.map((item) => item.message).filter(Boolean).join(' ');
      setFormError(detail || error.message || 'Chưa thêm được điểm đến.');
    } finally {
      setSaving(false);
    }
  };

  const content = (
    <section className={admin ? 'space-y-6' : 'mx-auto max-w-6xl space-y-6 px-5 py-10'}>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {admin ? 'Quản lý điểm đến' : introduction ? 'Giới thiệu phòng vé Vân Việt' : 'Khám phá điểm đến'}
          </h1>
          {introduction && <p className="mt-2 text-slate-600">Tìm điểm đến và sân bay gần nhất để lên kế hoạch cho chuyến đi.</p>}
        </div>
        {admin && !showCreate && (
          <Link to="/quan-ly/diem-den/them-moi" className="rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white">
            Thêm điểm đến
          </Link>
        )}
      </header>

      {admin && showCreate && (
        <form onSubmit={createDestination} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-semibold">Thêm điểm đến</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1 text-sm font-medium">Tên điểm đến
              <input className={inputClass} name="tenDiemDen" required maxLength={100} />
            </label>
            <label className="space-y-1 text-sm font-medium">Sân bay gần nhất
              <select className={inputClass} name="maSanBay" required defaultValue="">
                <option value="" disabled>Chọn sân bay</option>
                {airports.map((airport) => <option key={airport.maSanBay} value={airport.maSanBay}>
                  {airport.maSanBay} · {airport.tenSanBay}
                </option>)}
              </select>
            </label>
          </div>
          <label className="block space-y-1 text-sm font-medium">Đường dẫn ảnh
            <input className={inputClass} name="hinhAnh" maxLength={255} placeholder="https://..." />
          </label>
          <label className="block space-y-1 text-sm font-medium">Mô tả
            <textarea className={inputClass} name="moTa" maxLength={5000} rows={3} />
          </label>
          {formError && <p role="alert" className="text-sm text-red-700">{formError}</p>}
          {notice && <p role="status" className="text-sm text-emerald-800">{notice}</p>}
          <div className="flex items-center gap-4">
            <button type="submit" disabled={saving || airports.length === 0} className="rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
              {saving ? 'Đang lưu…' : 'Lưu điểm đến'}
            </button>
            <Link to="/quan-ly/diem-den" className="text-sm font-medium text-sky-800">Quay lại danh sách</Link>
          </div>
        </form>
      )}

      {airportError && <p role="status" className="text-sm text-amber-800">{airportError}</p>}
      {introduction && <h2 className="text-xl font-semibold">Danh sách điểm đến</h2>}
      <form onSubmit={(event) => {
        event.preventDefault();
        setSearch((current) => ({ ...current, keyword: keyword.trim(), page: 0 }));
      }} className="flex flex-wrap items-end gap-3">
        <label className="min-w-48 flex-1 space-y-1 text-sm font-medium">Tìm điểm đến
          <input className={inputClass} value={keyword} onChange={(event) => setKeyword(event.target.value)} maxLength={100} />
        </label>
        <label className="min-w-48 flex-1 space-y-1 text-sm font-medium">Sân bay
          <select className={inputClass} value={search.maSanBay} onChange={(event) => setSearch({ keyword: keyword.trim(), maSanBay: event.target.value, page: 0 })}>
            <option value="">Tất cả sân bay</option>
            {airports.map((airport) => <option key={airport.maSanBay} value={airport.maSanBay}>
              {airport.maSanBay} · {airport.tenSanBay}
            </option>)}
          </select>
        </label>
        <button type="submit" className="rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white">Tìm kiếm</button>
      </form>

      {loading ? <Loading message="Đang tải điểm đến…" /> : listError ? (
        <p role="alert" className="text-sm text-red-700">{listError}</p>
      ) : !result?.content?.length ? (
        <p className="text-sm text-slate-600">Không tìm thấy điểm đến phù hợp.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.content.map((destination) => (
            <article key={destination.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              {destination.hinhAnh && (
                <img src={destination.hinhAnh} alt="" loading="lazy" className="aspect-video w-full object-cover"
                  onError={(event) => { event.currentTarget.style.display = 'none'; }} />
              )}
              <div className="space-y-2 p-4">
                <h3 className="font-semibold text-slate-900">{destination.tenDiemDen}</h3>
                <p className="text-sm text-slate-600">{destination.tenSanBay} ({destination.maSanBay})</p>
                {destination.moTa && <p className="whitespace-pre-line text-sm text-slate-700">{destination.moTa}</p>}
              </div>
            </article>
          ))}
        </div>
      )}
      {!loading && !listError && result?.totalPages > 1 && (
        <nav aria-label="Phân trang điểm đến" className="flex items-center gap-3 text-sm">
          <button type="button" disabled={search.page === 0} onClick={() => setSearch({ ...search, page: search.page - 1 })} className="rounded border px-3 py-1 disabled:opacity-40">Trang trước</button>
          <span>Trang {search.page + 1} / {result.totalPages}</span>
          <button type="button" disabled={search.page + 1 >= result.totalPages} onClick={() => setSearch({ ...search, page: search.page + 1 })} className="rounded border px-3 py-1 disabled:opacity-40">Trang sau</button>
        </nav>
      )}
    </section>
  );

  return admin ? <AdminShell activeKey="destinations">{content}</AdminShell> : content;
}
