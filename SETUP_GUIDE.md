# Hướng dẫn Cài đặt Môi trường Phát triển (Dành cho Sinh viên/Người mới bắt đầu)

Chào mừng bạn đến với dự án **Simple Blog**! Dự án này được xây dựng bằng **Next.js 14+ (App Router)** và **Supabase** (thay thế cho Backend truyền thống). 

Tài liệu này sẽ hướng dẫn bạn từng bước từ con số 0 để có thể tự tay chạy được dự án này trên máy tính cá nhân.

---

## 📋 Yêu cầu chuẩn bị (Prerequisites)

Trước khi bắt đầu, hãy đảm bảo máy tính của bạn đã cài đặt các phần mềm sau:
1. **Node.js** (phiên bản 18.17.0 trở lên): [Tải tại đây](https://nodejs.org/). Chọn bản LTS (Long Term Support).
2. **Trình soạn thảo code (IDE)**: Khuyến khích dùng [Visual Studio Code (VSCode)](https://code.visualstudio.com/).
3. **Git**: [Tải tại đây](https://git-scm.com/) (để quản lý mã nguồn nếu cần).
4. **Tài khoản Supabase**: Đăng ký miễn phí tại [supabase.com](https://supabase.com/).
5. **Tài khoản GitHub**: Đăng ký tại [github.com](https://github.com/) (để cấu hình đăng nhập bằng GitHub).

---

## 🚀 Bước 1: Cấu hình Supabase (Backend as a Service)

Supabase sẽ đóng vai trò là Cơ sở dữ liệu (PostgreSQL), Hệ thống xác thực (Authentication) và API cho dự án của bạn.

### 1.1. Tạo Project mới
1. Đăng nhập vào [Supabase Dashboard](https://supabase.com/dashboard).
2. Nhấn nút **New Project**.
3. Điền thông tin:
   - **Name**: `simple-blog` (hoặc tên bất kỳ).
   - **Database Password**: Nhập một mật khẩu an toàn (và **hãy ghi nhớ nó**).
   - **Region**: Chọn vùng gần bạn nhất (ví dụ: `Singapore` cho tốc độ nhanh nhất tại VN).
4. Nhấn **Create new project** và đợi vài phút để Supabase thiết lập máy chủ.

### 1.2. Khởi tạo Cơ sở dữ liệu (Database Schema)
Dự án đã có sẵn file SQL để tạo các bảng (tables) và chính sách bảo mật (RLS).
1. Trong giao diện Supabase, nhìn sang menu bên trái, chọn **SQL Editor** (biểu tượng dấu `</>`).
2. Nhấn **New Query**.
3. Mở file `supabase/schema.sql` trong mã nguồn dự án trên máy tính của bạn (bằng VSCode hoặc Notepad).
4. Copy toàn bộ nội dung của file `schema.sql` và dán vào SQL Editor trên trình duyệt.
5. Nhấn nút **Run** (Góc dưới bên phải). Nếu thông báo "Success, no rows returned", bạn đã tạo DB thành công!

### 1.3. Lấy API Keys để kết nối với Next.js
1. Vẫn ở Supabase Dashboard, nhìn menu bên trái, chọn **Project Settings** (biểu tượng bánh răng ⚙️) -> chọn tab **API**.
2. Ở phần **Project URL**, copy đoạn URL (ví dụ: `https://xxxx.supabase.co`).
3. Ở phần **Project API keys**, copy đoạn mã của **`anon`** `public`.
*(Lưu lại 2 thông tin này để dùng ở Bước 2).*

### 1.4. Cấu hình Xác thực (Authentication)
**Bật Đăng ký bằng Email:**
1. Vào menu **Authentication** (biểu tượng hình người) -> Chọn **Providers** ở menu phụ.
2. Mở mục **Email** và đảm bảo nó đã được **Enable** (mặc định đã bật).
3. *(Tuỳ chọn)* Bạn có thể tắt phần "Confirm email" (Xác nhận qua email) trong quá trình phát triển (Dev) để test cho nhanh: Vào **Authentication** -> **Providers** -> **Email** -> Tắt "Confirm email" -> Nhấn Save.

**Bật Đăng nhập bằng GitHub:**
1. Vào **Authentication** -> **Providers** -> Bật **GitHub**.
2. Để lấy Client ID và Client Secret, bạn cần vào [GitHub Developer Settings](https://github.com/settings/developers) -> **OAuth Apps** -> **New OAuth App**.
3. Điền thông tin bên GitHub:
   - Application name: `Simple Blog Local`
   - Homepage URL: `http://localhost:3000`
   - Authorization callback URL: `https://<YOUR_SUPABASE_PROJECT_ID>.supabase.co/auth/v1/callback` (Lấy URL này trong màn hình cài đặt GitHub Provider của Supabase).
4. Sau khi tạo xong OAuth App trên GitHub, copy `Client ID` và `Client Secret` dán ngược lại vào Supabase và nhấn **Save**.

---

## 💻 Bước 2: Cài đặt Ứng dụng Next.js (Frontend)

### 2.1. Cài đặt các thư viện (Dependencies)
1. Mở thư mục dự án `simple-blog` bằng VSCode.
2. Mở Terminal tích hợp trong VSCode bằng cách chọn tab **Terminal** -> **New Terminal** (hoặc phím tắt `` Ctrl + ` ``).
3. Chạy lệnh sau để tải các gói thư viện về máy:
   ```bash
   npm install
   ```

### 2.2. Kết nối Next.js với Supabase
1. Trong thư mục gốc của dự án `simple-blog`, tìm file có tên `.env.local` (Nếu không có, hãy tạo mới một file tên là `.env.local`).
2. Mở file đó ra và dán thông tin bạn đã lấy ở **Bước 1.3** vào theo định dạng sau:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR... (chuỗi mã rất dài)
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
   *(Lưu ý: Không để dấu cách hoặc ngoặc kép thừa).*

---

## 🏃 Bước 3: Khởi chạy Ứng dụng

### 3.1. Chạy môi trường Development
Trên Terminal của VSCode (đang ở thư mục `simple-blog`), chạy lệnh:
```bash
npm run dev
```

### 3.2. Truy cập ứng dụng
- Mở trình duyệt web (Chrome, Edge, Safari...) và truy cập địa chỉ: `http://localhost:3000`.
- Nếu bạn thấy trang chủ "Simple Blog", chúc mừng bạn đã cài đặt thành công! 🎉

---

## 🧪 Bước 4: Trải nghiệm & Kiểm thử các tính năng

Đây là cách bạn có thể test thử các luồng hoạt động của dự án:

1. **Đăng ký tài khoản**: Nhấn "Đăng ký" trên thanh điều hướng, nhập Tên, Email và Mật khẩu. Nếu thành công, bạn sẽ được tự động đăng nhập.
2. **Dashboard**: Nhấn vào "Dashboard" trên thanh điều hướng. Đây là trang quản lý riêng của bạn.
3. **Viết bài (Markdown)**: 
   - Nhấn "Viết bài mới".
   - Thử nhập Tiêu đề và soạn nội dung bài viết bằng Markdown (bạn có thể nhấn các nút in đậm, in nghiêng trên thanh công cụ của Editor).
   - Chọn Trạng thái: **"Bản nháp"** (chỉ mình bạn thấy trong Dashboard) hoặc **"Xuất bản"** (hiển thị ngoài Trang chủ).
   - Nhấn Lưu.
4. **Trang chủ & Đọc bài**: Ra Trang chủ, bạn sẽ thấy bài viết vừa xuất bản. Nhấp vào "Đọc tiếp" để xem chi tiết bài viết.
5. **Bình luận theo thời gian thực (Realtime)**:
   - Hãy mở bài viết chi tiết ở 2 cửa sổ trình duyệt khác nhau (hoặc 1 cửa sổ thường, 1 cửa sổ Ẩn danh). 
   - (Ở cửa sổ ẩn danh, hãy đăng nhập bằng một tài khoản khác).
   - Thử gửi bình luận. Bạn sẽ thấy bình luận lập tức xuất hiện ở cửa sổ kia mà **không cần tải lại trang (F5)** nhờ tính năng Realtime của Supabase!

---

## 🛠️ Xử lý lỗi thường gặp (Troubleshooting)

- **Lỗi `fetch failed` hoặc `database error`**: Kiểm tra lại file `.env.local` xem bạn đã điền đúng URL và ANON KEY của Supabase chưa. Nhớ khởi động lại server (`Ctrl + C` rồi chạy lại `npm run dev`) nếu bạn sửa file `.env.local`.
- **Lỗi không đăng nhập/đăng ký được**: Nếu bạn dùng Email giả để test, hãy đảm bảo bạn đã tắt phần "Confirm email" trong cài đặt Authentication của Supabase (như hướng dẫn ở Bước 1.4).
- **Lỗi Github OAuth redirect**: Kiểm tra lại `Authorization callback URL` khai báo trên GitHub có khớp chính xác với URL do Supabase cung cấp không.

---

**Chúc bạn học tập vui vẻ với Next.js và Supabase!** Nếu gặp khó khăn, hãy đọc kỹ lại từng bước hoặc tra cứu thêm trên [Docs của Next.js](https://nextjs.org/docs) và [Docs của Supabase](https://supabase.com/docs).
