import { createBrowserRouter } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import HomePage from '../features/home/pages/HomePage';
import ReportPage from '../features/reports/pages/ReportPage';
import PlaceholderPage from '../components/common/PlaceholderPage';
import EmployeePage from '../features/employees/pages/EmployeePage';
import TicketPage from '../features/tickets/pages/TicketPage';
import AdminChatPage from '../features/chat/pages/AdminChatPage';
import MyFlightsPage from '../features/my-flights/pages/MyFlightsPage';
import CustomerPage from '../features/customers/pages/CustomerPage';
import FlightSearchPage from '../features/flight-search/pages/FlightSearchPage';
import PassengerInfoPage from '../features/booking/pages/PassengerInfoPage';
import PaymentPage from '../features/payment/pages/PaymentPage';
import PaymentResultPage from '../features/payment/pages/PaymentResultPage';
import TransactionHistoryPage from '../features/payment/pages/TransactionHistoryPage';
import AdminNewsListPage from '../features/news/pages/AdminNewsListPage';
import AdminNewsFormPage from '../features/news/pages/AdminNewsFormPage';
import PublicNewsListPage from '../features/news/pages/PublicNewsListPage';
import PublicNewsDetailPage from '../features/news/pages/PublicNewsDetailPage';
import LoginPage from '../features/auth/pages/LoginPage';
import RegisterPage from '../features/auth/pages/RegisterPage';
import ForgotPasswordPage from '../features/auth/pages/ForgotPasswordPage';
import ResetPasswordPage from '../features/auth/pages/ResetPasswordPage';
import OAuthCallbackPage from '../features/auth/pages/OAuthCallbackPage';
import PersonalInfoPage from '../features/account/pages/PersonalInfoPage';
import ChangePasswordPage from '../features/account/pages/ChangePasswordPage';

export const router = createBrowserRouter([
  { path: '/quan-ly-nhan-vien', element: <EmployeePage /> },
  { path: '/quan-ly-ban-ve', element: <TicketPage /> },
  { path: '/quan-ly-chat', element: <AdminChatPage /> },
  { path: '/quan-ly-khach-hang', element: <CustomerPage /> },
  { path: '/quan-ly-tin-tuc', element: <AdminNewsListPage /> },
  { path: '/quan-ly-tin-tuc/them-moi', element: <AdminNewsFormPage mode="create" /> },
  { path: '/quan-ly-tin-tuc/:id/chinh-sua', element: <AdminNewsFormPage mode="edit" /> },
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'chuyen-bay-cua-toi',
        element: <MyFlightsPage />,
      },
      {
        path: 'tin-tuc',
        element: <PublicNewsListPage />,
      },
      {
        path: 'tin-tuc/:id',
        element: <PublicNewsDetailPage />,
      },
      {
        path: 'khuyen-mai',
        element: (
          <PlaceholderPage
            title="Tin khuyến mãi"
            description="Tổng hợp các chương trình ưu đãi vé máy bay mới nhất."
          />
        ),
      },
      {
        path: 'gioi-thieu',
        element: (
          <PlaceholderPage
            title="Giới thiệu phòng vé Vân Việt"
            description="Đại lý vé máy bay nội địa và quốc tế uy tín hàng đầu."
          />
        ),
      },
      {
        path: 'quy-dinh-hanh-ly',
        element: (
          <PlaceholderPage
            title="Quy định hành lý"
            description="Thông tin chi tiết về kích thước, trọng lượng hành lý xách tay và ký gửi."
          />
        ),
      },
      {
        // 6.4.6 – Trang danh sách chuyến bay
        path: 'chuyen-bay',
        element: <FlightSearchPage />,
      },
      {
        // 6.4.8 – Trang khai báo thông tin hành khách
        path: 'dat-ve/hanh-khach',
        element: <PassengerInfoPage />,
      },
      {
        // 6.4.3 – Trang thanh toán đặt vé
        path: 'dat-ve/thanh-toan',
        element: <PaymentPage />,
      },
      {
        // 6.4.3 – Xác nhận kết quả callback VNPay / PayPal
        path: 'dat-ve/thanh-toan/ket-qua',
        element: <PaymentResultPage />,
      },
      {
        path: 'thanh-toan/that-bai',
        element: <PaymentResultPage isCancelled />,
      },
      {
        path: 'tai-khoan',
        element: <PersonalInfoPage />,
      },
      {
        // 6.4.3 – Thanh toán vé trong khu vực tài khoản
        path: 'tai-khoan/thanh-toan',
        element: <PaymentPage />,
      },
      {
        // 6.4.4 – Xem lịch sử giao dịch
        path: 'tai-khoan/lich-su-giao-dich',
        element: <TransactionHistoryPage />,
      },
      {
        path: 'tai-khoan/doi-mat-khau',
        element: <ChangePasswordPage />,
      },
      {
        path: 'bao-cao',
        element: <ReportPage />,
      },
      {
        path: 'thong-ke',
        element: <ReportPage />,
      },
      {
        path: 'dang-nhap',
        element: <LoginPage />,
      },
      {
        path: 'dang-ky',
        element: <RegisterPage />,
      },
      {
        path: 'quen-mat-khau',
        element: <ForgotPasswordPage />,
      },
      {
        path: 'dat-lai-mat-khau',
        element: <ResetPasswordPage />,
      },
      {
        path: 'auth/callback',
        element: <OAuthCallbackPage />,
      },
      {
        path: '*',
        element: (
          <PlaceholderPage
            title="404 - Không tìm thấy trang"
            description="Đường dẫn bạn yêu cầu không tồn tại hoặc đã được chuyển dời."
          />
        ),
      },
    ],
  },
]);

export default router;
