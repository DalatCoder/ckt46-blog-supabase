# Hướng dẫn sửa lỗi không thể truy cập trang Admin

Tài liệu này hướng dẫn cách khắc phục lỗi người dùng có Role `admin` nhưng vẫn bị chuyển hướng về trang chủ khi truy cập `/admin`.

## 1. Nguyên nhân (Root Cause)

Lỗi xảy ra do **Đệ quy vô hạn (Infinite Recursion)** trong chính sách bảo mật Row Level Security (RLS) của bảng `profiles`.

Trong file `supabase/admin_schema_update.sql`, chính sách kiểm tra quyền admin được viết như sau:
```sql
CREATE POLICY "Admin can view all profiles." ON public.profiles
    FOR SELECT USING (
        auth.uid() = id OR 
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );
```
Khi Middleware thực hiện truy vấn `supabase.from('profiles').select('role')...`, PostgreSQL sẽ kiểm tra policy này. Câu lệnh `SELECT` bên trong `EXISTS` lại truy cập vào bảng `profiles`, tiếp tục kích hoạt chính policy đó, tạo thành một vòng lặp vô tận. Kết quả là truy vấn trả về lỗi (thường là 500 hoặc Timeout), khiến Middleware không nhận diện được role admin và thực hiện chuyển hướng.

## 2. Giải pháp: Sử dụng hàm `SECURITY DEFINER`

Để khắc phục, chúng ta cần tạo một hàm PostgreSQL có thuộc tính `SECURITY DEFINER` để bỏ qua kiểm tra RLS khi truy vấn role của chính người dùng đang đăng nhập.

### Bước 1: Chạy SQL Fix
Truy cập vào **Supabase Dashboard** -> **SQL Editor** và chạy đoạn mã sau:

```sql
-- 1. Tạo hàm SECURITY DEFINER để kiểm tra quyền admin (Bỏ qua RLS)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_role text;
BEGIN
  -- Truy vấn trực tiếp vào bảng profiles mà không bị chặn bởi RLS
  SELECT role INTO user_role FROM public.profiles WHERE id = auth.uid();
  RETURN user_role = 'admin';
END;
$$;

-- 2. Cập nhật lại RLS cho bảng profiles để loại bỏ vòng lặp đệ quy
DROP POLICY IF EXISTS "Admin can view all profiles." ON public.profiles;
CREATE POLICY "Admin can view all profiles." ON public.profiles
    FOR SELECT USING (
        auth.uid() = id OR public.is_admin()
    );

DROP POLICY IF EXISTS "Admin can update roles." ON public.profiles;
CREATE POLICY "Admin can update roles." ON public.profiles
    FOR UPDATE USING (
        auth.uid() = id OR public.is_admin()
    );

-- 3. Cập nhật RLS cho các bảng khác (Categories, Posts, Comments)
DROP POLICY IF EXISTS "Only admin can modify categories." ON public.categories;
CREATE POLICY "Only admin can modify categories." ON public.categories
    FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "Only admin can insert posts." ON public.posts;
CREATE POLICY "Only admin can insert posts." ON public.posts
    FOR INSERT WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Only admin can update posts." ON public.posts;
CREATE POLICY "Only admin can update posts." ON public.posts
    FOR UPDATE USING (public.is_admin());

DROP POLICY IF EXISTS "Only admin can delete posts." ON public.posts;
CREATE POLICY "Only admin can delete posts." ON public.posts
    FOR DELETE USING (public.is_admin());

DROP POLICY IF EXISTS "Admin and owners can delete comments." ON public.comments;
CREATE POLICY "Admin and owners can delete comments." ON public.comments
    FOR DELETE USING (
        auth.uid() = author_id OR public.is_admin()
    );
```

### Bước 2: Cải thiện Debug trong Code (Tùy chọn)
Cập nhật file `src/lib/supabase/middleware.ts` để ghi log lỗi nếu truy vấn profile thất bại:

```typescript
// Tìm đoạn code truy vấn profile và cập nhật như sau:
const { data: profile, error } = await supabase
  .from('profiles')
  .select('role')
  .eq('id', user.id)
  .single()

if (error) {
  console.error('RLS Error in Middleware:', error.message)
}

console.log('User role:', profile?.role)
```

## 3. Kiểm tra kết quả
1. Đăng xuất và đăng nhập lại bằng tài khoản Admin.
2. Truy cập địa chỉ `/admin`.
3. Nếu Sidebar Admin xuất hiện và không bị đẩy về trang chủ, lỗi đã được sửa thành công.
