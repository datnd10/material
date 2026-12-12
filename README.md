# Material

Thư viện công khai theo cấu trúc môn học → học phần → buổi học → tài liệu. Học viên mở trực tiếp đường dẫn buổi học dạng `/subjects/:subjectId/modules/:moduleId/lessons/:lessonId`. Quản trị viên đăng nhập tại `/admin`.

## Chạy bản mẫu

```sh
npm install
npm run dev
```

Khi chưa có biến môi trường Supabase, Material hiển thị ba môn mẫu, mỗi môn có ba học phần và mỗi học phần có 14 buổi. Mở Lập trình Web, học phần 1, buổi 1 để thử xem và tải mã nguồn.

## Kết nối Supabase

1. Tạo project Supabase, rồi chạy [migration](supabase/migrations/202612120001_material.sql) bằng SQL Editor hoặc Supabase CLI.
2. Trong Authentication, tạo người dùng bằng email và mật khẩu. Trong SQL Editor, cấp quyền quản trị cho đúng ID đã tạo bằng lệnh dưới đây.
3. Sao chép `.env.example` thành `.env.local`, điền Project URL và publishable key. Khởi động lại Vite rồi đăng nhập tại `/admin`. Project Supabase mới bắt đầu với thư viện trống.

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"material_admin": true}'::jsonb
where id = '<UUID_CUA_ADMIN>';
```

Mỗi môn mới tự tạo ba học phần. Tạo các buổi trong từng học phần, tải tệp lên hoặc thêm liên kết rồi bật Công bố buổi học để học viên truy cập. Storage dùng bucket riêng tư. Quyền đọc tệp dựa vào trạng thái công bố. URL xem hoặc tải đã cấp có hiệu lực tối đa năm phút.

Khi đưa web lên hosting, cấu hình chuyển các đường dẫn của ứng dụng về `index.html` để mở được link buổi học trực tiếp.

## Kiểm tra

```sh
npm run lint
npm run build
```
