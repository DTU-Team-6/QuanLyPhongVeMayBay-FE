import { Link } from 'react-router-dom';

const POLICY_NAV = [
  { slug: 'dieu-khoan', to: '/dieu-khoan', label: 'Điều khoản sử dụng' },
  { slug: 'chinh-sach-bao-mat', to: '/chinh-sach-bao-mat', label: 'Chính sách bảo mật' },
  { slug: 'quy-dinh-doi-tra', to: '/quy-dinh-doi-tra', label: 'Quy định đổi, hoàn vé' },
];

const POLICY_CONTENT = {
  'dieu-khoan': {
    badge: 'ĐIỀU KHOẢN & ĐIỀU KIỆN',
    title: 'Điều khoản sử dụng',
    updatedAt: 'Cập nhật lần cuối: 01/12/2026',
    lead: 'Chào mừng quý khách đến với Phòng vé máy bay Vân Việt. Khi truy cập, tra cứu hoặc đặt vé trên hệ thống, quý khách đồng ý tuân thủ các điều khoản dưới đây.',
    sections: [
      {
        heading: '1. Phạm vi dịch vụ',
        paragraphs: [
          'Phòng vé Vân Việt là đại lý cung cấp dịch vụ tìm kiếm chuyến bay, đặt giữ chỗ, xuất vé máy bay nội địa và quốc tế từ các hãng hàng không đối tác như Vietnam Airlines, Vietjet Air và Bamboo Airways.',
          'Mọi hành trình vận chuyển đều chịu sự điều chỉnh bởi Điều lệ vận chuyển của từng hãng hàng không khai thác chuyến bay.',
        ],
      },
      {
        heading: '2. Đặt vé và xác nhận thanh toán',
        paragraphs: [
          'Thông tin hành khách (họ tên, ngày sinh, giấy tờ tùy thân, email, số điện thoại) cần được cung cấp chính xác và trùng khớp với giấy tờ sử dụng khi làm thủ tục bay.',
          'Đơn đặt chỗ chỉ được xác nhận xuất vé sau khi hệ thống ghi nhận thanh toán thành công trong thời hạn giữ chỗ. Giá vé và tình trạng ghế có thể thay đổi trước khi thanh toán hoàn tất.',
        ],
      },
      {
        heading: '3. Giá vé, thuế và phí dịch vụ',
        paragraphs: [
          'Giá vé trên hệ thống được hiển thị bằng Đồng Việt Nam (VNĐ) và nêu rõ các khoản thuế, phí sân bay hoặc dịch vụ cộng thêm (như hành lý ký gửi) trước bước thanh toán.',
          'Quý khách vui lòng kiểm tra kỹ chi tiết hành trình, hạng vé và tổng số tiền trước khi xác nhận giao dịch.',
        ],
      },
      {
        heading: '4. Trách nhiệm của hành khách',
        bullets: [
          'Tự kiểm tra giấy tờ tùy thân, hộ chiếu, thị thực (nếu bay quốc tế) còn hiệu lực theo quy định.',
          'Có mặt tại quầy làm thủ tục đúng thời gian khuyến nghị của hãng hàng không.',
          'Không sử dụng thông tin giả mạo hoặc thực hiện hành vi gây gián đoạn hệ thống đặt vé.',
          'Bảo mật mã đặt chỗ, mã vé và thông tin đăng nhập tài khoản cá nhân.',
        ],
      },
      {
        heading: '5. Thay đổi điều khoản và hỗ trợ',
        paragraphs: [
          'Vân Việt có thể cập nhật nội dung điều khoản để phù hợp với quy định pháp luật và chính sách của hãng hàng không. Các thay đổi có hiệu lực ngay khi được đăng tải trên website.',
          'Mọi thắc mắc liên quan vui lòng liên hệ tổng đài 1900 6868 hoặc email hotro@vanviet.vn.',
        ],
      },
    ],
  },
  'chinh-sach-bao-mat': {
    badge: 'QUYỀN RIÊNG TƯ & DỮ LIỆU',
    title: 'Chính sách bảo mật',
    updatedAt: 'Cập nhật lần cuối: 01/12/2026',
    lead: 'Phòng vé Vân Việt cam kết bảo vệ thông tin cá nhân và quyền riêng tư của khách hàng trong suốt quá trình tra cứu, đặt vé và sử dụng dịch vụ.',
    sections: [
      {
        heading: '1. Thông tin chúng tôi thu thập',
        bullets: [
          'Thông tin tài khoản: họ tên, email, số điện thoại và mật khẩu được mã hóa một chiều.',
          'Thông tin hành khách khi đặt vé: họ tên, giới tính, ngày sinh, giấy tờ tùy thân (khi cần thiết) và thông tin liên hệ.',
          'Thông tin giao dịch: mã đặt chỗ, lịch sử thanh toán, trạng thái xuất vé (hệ thống không lưu số thẻ ngân hàng hoặc mã CVV của quý khách).',
        ],
      },
      {
        heading: '2. Mục đích sử dụng thông tin',
        bullets: [
          'Thực hiện đặt chỗ, xuất vé điện tử và gửi thông báo xác nhận hành trình.',
          'Hỗ trợ tra cứu vé, đổi lịch bay, hoàn vé và chăm sóc khách hàng 24/7.',
          'Phát hiện, ngăn chặn các giao dịch bất thường và bảo vệ an toàn tài khoản.',
          'Nâng cao chất lượng phục vụ và tuân thủ nghĩa vụ pháp lý hiện hành.',
        ],
      },
      {
        heading: '3. Chia sẻ thông tin với bên thứ ba',
        paragraphs: [
          'Vân Việt chỉ chia sẻ dữ liệu cần thiết với các hãng hàng không khai thác chuyến bay, cổng thanh toán được cấp phép (như VNPay, PayPal) nhằm hoàn tất giao dịch đặt vé của quý khách.',
          'Chúng tôi không bán, trao đổi hoặc cho thuê thông tin cá nhân của khách hàng cho bất kỳ bên thứ ba nào vì mục đích quảng cáo trái phép.',
        ],
      },
      {
        heading: '4. Bảo vệ và lưu trữ dữ liệu',
        paragraphs: [
          'Dữ liệu truyền tải trên hệ thống được bảo vệ qua giao thức mã hóa, kiểm soát quyền truy cập theo vai trò (RBAC) và bảo vệ phiên đăng nhập bằng cookie an toàn cùng cơ chế chống giả mạo yêu cầu (CSRF).',
          'Thông tin được lưu trữ trong thời gian cần thiết để phục vụ hành trình, đối soát kế toán và đáp ứng yêu cầu của cơ quan nhà nước có thẩm quyền.',
        ],
      },
      {
        heading: '5. Quyền của khách hàng',
        paragraphs: [
          'Quý khách có quyền xem, cập nhật thông tin cá nhân trong mục Tài khoản, yêu cầu giải đáp về cách sử dụng dữ liệu hoặc liên hệ bộ phận hỗ trợ khi phát hiện thông tin sai lệch.',
          'Mọi yêu cầu về bảo mật thông tin xin gửi về hotro@vanviet.vn hoặc gọi hotline 1900 6868.',
        ],
      },
    ],
  },
  'quy-dinh-doi-tra': {
    badge: 'CHÍNH SÁCH HỖ TRỢ VÉ',
    title: 'Quy định đổi, hoàn vé',
    updatedAt: 'Cập nhật lần cuối: 01/12/2026',
    lead: 'Chính sách đổi ngày giờ bay, đổi thông tin hành khách và hoàn hủy vé tại Phòng vé Vân Việt được áp dụng theo đúng điều kiện hạng vé của từng hãng hàng không.',
    sections: [
      {
        heading: '1. Nguyên tắc chung',
        paragraphs: [
          'Mỗi hạng vé (Tiết kiệm, Phổ thông linh hoạt, Thương gia…) có điều kiện đổi, hoàn khác nhau do hãng hàng không quy định tại thời điểm xuất vé.',
          'Các loại vé khuyến mãi hoặc siêu tiết kiệm thường không hỗ trợ hoàn tiền; việc thay đổi ngày giờ bay có thể phát sinh phí đổi và chênh lệch giá vé.',
        ],
      },
      {
        heading: '2. Đổi ngày, giờ bay và chỉnh sửa thông tin',
        bullets: [
          'Yêu cầu đổi chuyến cần được gửi trước giờ khởi hành theo thời hạn tối thiểu của hãng (thường từ 3–24 giờ).',
          'Phí đổi vé và khoản chênh lệch giá (nếu chuyến mới có giá cao hơn) sẽ được nhân viên báo rõ để quý khách xác nhận trước khi thực hiện.',
          'Việc sửa lỗi chính tả họ tên hoặc đổi tên hành khách phụ thuộc vào chính sách riêng của từng hãng và từng hạng vé.',
        ],
      },
      {
        heading: '3. Hoàn vé và hủy đặt chỗ',
        bullets: [
          'Đối với vé chưa thanh toán: đặt chỗ sẽ tự động hủy khi hết thời hạn giữ chỗ mà không phát sinh chi phí.',
          'Đối với vé đã xuất và đủ điều kiện hoàn: số tiền hoàn lại bằng tổng tiền vé đã thanh toán trừ phí hoàn của hãng và các khoản phí dịch vụ không hoàn lại (nếu có).',
          'Tiền hoàn sẽ được chuyển về phương thức thanh toán ban đầu; thời gian nhận tiền dự kiến từ 5–15 ngày làm việc tùy ngân hàng và cổng thanh toán.',
        ],
      },
      {
        heading: '4. Hãng hàng không thay đổi hoặc hủy chuyến',
        paragraphs: [
          'Trong trường hợp chuyến bay bị chậm nhiều giờ, đổi lịch hoặc hủy do hãng hàng không, quý khách sẽ được hỗ trợ chuyển sang chuyến bay phù hợp khác hoặc hoàn vé theo chính sách khắc phục của hãng.',
          'Vân Việt sẽ chủ động thông báo qua email hoặc điện thoại khi nhận được cập nhật lịch bay từ hãng.',
        ],
      },
      {
        heading: '5. Quy trình gửi yêu cầu hỗ trợ',
        paragraphs: [
          'Quý khách vui lòng chuẩn bị mã đặt chỗ hoặc mã vé, cùng email và số điện thoại đã dùng khi đặt vé, sau đó liên hệ tổng đài 1900 6868 (24/7) hoặc nhắn tin trực tiếp qua khung chat hỗ trợ trên website.',
          'Đội ngũ tư vấn viên Vân Việt sẽ kiểm tra điều kiện vé cụ thể và phản hồi phương án tối ưu trong thời gian sớm nhất.',
        ],
      },
    ],
  },
};

export default function PolicyPage({ slug = 'dieu-khoan' }) {
  const policy = POLICY_CONTENT[slug] || POLICY_CONTENT['dieu-khoan'];

  return (
    <div className="min-h-[calc(100vh-72px)] w-full bg-[#f8fafc] px-4 py-8 lg:px-8">
      <div className="mx-auto max-w-[1140px]">
        <nav aria-label="Đường dẫn" className="mb-4 flex flex-wrap items-center gap-1.5 text-[12px] text-[#64748b]">
          <Link to="/" className="hover:text-[#0284c7]">
            Trang chủ
          </Link>
          <span>/</span>
          <span className="font-medium text-[#0f172a]">{policy.title}</span>
        </nav>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
          <article className="rounded-2xl border border-[#dce5ef] bg-white p-6 shadow-xs lg:p-8">
            <span className="inline-block rounded-full bg-[#e0f2fe] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0284c7]">
              {policy.badge}
            </span>
            <h1 className="mt-3 text-[26px] font-bold leading-snug text-[#0f172a] lg:text-[32px]">
              {policy.title}
            </h1>
            <p className="mt-2 text-[12px] text-[#64748b]">{policy.updatedAt}</p>
            <p className="mt-4 border-l-4 border-[#0284c7] bg-[#f0f9ff] px-4 py-3 text-[14px] leading-relaxed text-[#334155]">
              {policy.lead}
            </p>

            <div className="mt-6 space-y-6">
              {policy.sections.map((section) => (
                <section key={section.heading} className="space-y-2.5">
                  <h2 className="text-[17px] font-bold text-[#0f172a]">
                    {section.heading}
                  </h2>
                  {section.paragraphs?.map((text) => (
                    <p key={text} className="text-[14px] leading-relaxed text-[#334155]">
                      {text}
                    </p>
                  ))}
                  {section.bullets && (
                    <ul className="list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed text-[#334155]">
                      {section.bullets.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            <div className="mt-8 border-t border-[#e2e8f0] pt-5">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#0284c7] hover:underline"
              >
                <span aria-hidden="true">←</span>
                <span>Quay lại Trang chủ</span>
              </Link>
            </div>
          </article>

          <aside className="space-y-5">
            <section className="rounded-2xl border border-[#dce5ef] bg-white p-5 shadow-xs">
              <h2 className="text-[15px] font-bold text-[#0f172a]">Thông tin cần biết</h2>
              <nav aria-label="Danh mục chính sách" className="mt-3 flex flex-col gap-1.5">
                {POLICY_NAV.map((item) => {
                  const active = item.slug === slug;
                  return (
                    <Link
                      key={item.slug}
                      to={item.to}
                      aria-current={active ? 'page' : undefined}
                      className={`rounded-lg px-3 py-2 text-[13px] transition ${
                        active
                          ? 'bg-[#e0f2fe] font-semibold text-[#0284c7]'
                          : 'text-[#334155] hover:bg-[#f8fafc] hover:text-[#0284c7]'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                <Link
                  to="/chuyen-bay-cua-toi"
                  className="rounded-lg px-3 py-2 text-[13px] text-[#334155] transition hover:bg-[#f8fafc] hover:text-[#0284c7]"
                >
                  Xem chuyến bay của tôi
                </Link>
              </nav>
            </section>

            <section className="rounded-2xl border border-[#bae6fd] bg-[#e0f2fe]/70 p-5">
              <h3 className="text-[14px] font-bold text-[#0f172a]">
                Cần hỗ trợ thêm?
              </h3>
              <p className="mt-1.5 text-[12px] leading-relaxed text-[#0369a1]">
                Phòng vé Vân Việt — 28 Nguyễn Thị Minh Khai, Quận 1, TP. Hồ Chí Minh.
              </p>
              <a
                href="tel:19006868"
                className="mt-3 block text-[20px] font-bold text-[#0284c7] hover:underline"
              >
                1900 6868
              </a>
              <p className="mt-1 text-[11px] text-[#0369a1]">hotro@vanviet.vn • 24/7</p>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
