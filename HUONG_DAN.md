# Hướng dẫn toàn tập — Little Journal (Blog IT & Software Testing)

Tài liệu này cung cấp hướng dẫn chi tiết bằng tiếng Việt cho cả **lập trình viên / AI assistant** (kiến trúc, database schema, cài đặt, deploy) và **nhân sự biên tập nội dung** (sử dụng trang Quản trị `/admin`).

---

## 1. Tổng quan Kiến trúc & Tech Stack (Dành cho Dev / AI)

### Tech Stack
- **Framework:** Next.js `16.4.2` (App Router, React `19.3.0`, TypeScript `^5`, `cacheComponents: true`).
- **Database, Auth & Storage:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`).
- **Styling & Typography:** Tailwind CSS v4 (`@tailwindcss/postcss`, `@tailwindcss/typography`), font **Playfair Display** (`--font-heading`) & **Montserrat** (`--font-body`), tone màu chủ đạo `#D1E1D6` (`--sage`).
- **Rich Text Editor:** Tiptap v3 (`@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-image`, `@tiptap/extension-link`, `@tiptap/extension-placeholder`, `@tiptap/extension-text-align`).
- **Icons:** `lucide-react`.

### Cấu trúc thư mục chính (`src/`)
```text
src/
├── app/
│   ├── layout.tsx                   # Root layout, Google Fonts (Playfair Display, Montserrat)
│   ├── globals.css                  # Tailwind v4 theme variables & TipTap / Prose styles (bao gồm code block)
│   ├── page.tsx                     # Trang chủ (/): Hero 2 cột + 3 bài viết mới nhất kèm badge chuyên mục
│   ├── category/[slug]/page.tsx     # Trang danh sách bài viết theo chuyên mục (lưới 3 cột)
│   ├── posts/[slug]/page.tsx        # Trang đọc chi tiết bài viết + AuthorBox + Bình luận + RecentPosts
│   ├── blog/page.tsx                # Trang tất cả bài viết
│   ├── contact/page.tsx             # Trang liên hệ (bố cục 2 cột)
│   ├── ebooks/page.tsx              # Đã ẩn (redirect về /)
│   ├── comments/actions.ts          # Server Actions cho độc giả gửi bình luận
│   └── admin/
│       ├── layout.tsx               # Layout khu vực quản trị
│       ├── page.tsx                 # Dashboard /admin: danh sách bài viết kèm nhãn chuyên mục
│       ├── actions.ts               # Server Actions: login, logout, createPost, updatePost, deletePost
│       ├── login/page.tsx           # Đăng nhập Admin (/admin/login)
│       ├── posts/new/page.tsx       # Trang viết bài mới (/admin/posts/new)
│       ├── posts/[id]/edit/page.tsx # Trang sửa bài (/admin/posts/[id]/edit)
│       └── comments/page.tsx        # Quản lý & trả lời bình luận (/admin/comments)
├── components/
│   ├── site-header.tsx              # Navbar chính (Home, Câu hỏi interview, AI Testing, API, Database, Contact)
│   ├── site-footer.tsx              # Footer
│   ├── hero-section.tsx             # Hero 2 cột ở trang chủ
│   ├── post-card.tsx                # Card bài viết 2 tầng tone #D1E1D6 + badge chuyên mục
│   ├── post-content.tsx             # Render HTML bài viết với @tailwindcss/typography
│   └── admin/
│       ├── post-form.tsx            # Form tạo/sửa bài (Tiêu đề, Select Chuyên mục bắt buộc, Ảnh bìa, Tiptap)
│       ├── rich-text-editor.tsx     # Cấu hình Tiptap (hỗ trợ Code, CodeBlock, Image upload, Link...)
│       └── editor-toolbar.tsx       # Thanh công cụ Tiptap
├── lib/
│   ├── categories.ts                # Định nghĩa 4 chuyên mục chuẩn & helper mapping slug <-> label
│   ├── author.ts                    # Cấu hình thông tin tác giả, Hero copy, Social links
│   ├── supabase/
│   │   ├── client.ts                # Browser Supabase client
│   │   ├── server.ts                # Server Supabase client (có cookies cho Auth/Admin)
│   │   ├── public.ts                # Public Supabase client (dùng trong "use cache")
│   │   └── middleware.ts            # Bảo vệ route /admin/* qua proxy.ts
│   └── upload-image.ts              # Upload ảnh lên Supabase Storage bucket `blog-images`
├── proxy.ts                         # Next.js 16 request proxy gọi updateSession()
└── types/
    ├── post.ts                      # TypeScript types: Post, PostListItem (có trường `category`)
    └── comment.ts                   # TypeScript types cho bình luận
```

### Danh sách 4 Chuyên mục (Categories)
Định nghĩa cố định trong `src/lib/categories.ts`:
1. `cau-hoi-interview` — **Câu hỏi interview** (`/category/cau-hoi-interview`)
2. `ai-testing` — **AI Testing** (`/category/ai-testing`)
3. `api` — **API** (`/category/api`)
4. `database` — **Database** (`/category/database`)

### Database Schema (Supabase PostgreSQL)
1. **Bảng `posts`**:
   - `id` (`uuid`, primary key, default `gen_random_uuid()`)
   - `title` (`text`, not null)
   - `slug` (`text`, unique, not null)
   - `category` (`text`, nullable — lưu slug của chuyên mục: `'cau-hoi-interview' | 'ai-testing' | 'api' | 'database'`)
   - `excerpt` (`text`, nullable)
   - `content` (`text`, not null — HTML từ Tiptap)
   - `cover_image_url` (`text`, nullable)
   - `created_at` (`timestamptz`, default `now()`)
   - `updated_at` (`timestamptz`, default `now()`)
   - File migration bổ sung cột `category`: xem `supabase/schema-posts-category.sql`.

2. **Bảng `comments`**:
   - `id` (`uuid`, primary key)
   - `post_id` (`uuid`, FK -> `posts.id` on delete cascade)
   - `parent_id` (`uuid`, nullable, FK -> `comments.id` on delete cascade)
   - `author_name` (`text`, not null)
   - `author_email` (`text`, nullable)
   - `content` (`text`, not null)
   - `created_at` (`timestamptz`, default `now()`)
   - Tham chiếu: `supabase/schema-comments.sql`.

3. **Supabase Storage**:
   - Bucket: `blog-images` (Public bucket), lưu ảnh bìa (`covers/`) và ảnh trong nội dung (`content/`), giới hạn 5MB/ảnh.

---

## 2. Hướng dẫn Cài đặt & Chạy dự án trên máy cá nhân

### Yêu cầu hệ thống
- **Node.js** phiên bản `>= 20.9.0` — **khuyến nghị dùng bản Node.js LTS (20 LTS hoặc 22 LTS)** để đảm bảo tương thích tối đa (tránh dùng các bản lẻ/thử nghiệm).
- **npm** đi kèm Node.js.
- Tài khoản **Supabase** đã tạo project.

> **Lưu ý về cấu hình Webpack:** Dự án đã được cấu hình sẵn cờ `--webpack` trong `package.json` (`next dev --webpack` và `next build --webpack`) thay vì Turbopack mặc định, giúp bất kỳ máy tính nào (macOS, Windows, Linux) tải source về chạy lệnh `npm run dev` hoặc `npm run build` đều hoạt động ổn định, không bị crash do Turbopack.

### Các bước cài đặt

**Bước 1: Cài đặt thư viện**
Mở Terminal tại thư mục gốc dự án và chạy:
```bash
npm install
```

**Bước 2: Cập nhật Database trên Supabase**
Vào **Supabase Dashboard → SQL Editor**, chạy nội dung file `supabase/schema-posts-category.sql` để đảm bảo bảng `posts` đã có cột `category`:
```sql
alter table public.posts
  add column if not exists category text;

create index if not exists posts_category_idx on public.posts (category);
```

**Bước 3: Cấu hình biến môi trường (`.env.local`)**
Tạo file `.env.local` ở thư mục gốc dự án với các biến sau (lấy từ **Supabase Dashboard → Project Settings → API**):
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key

# Chỉ dùng khi chạy script tạo tài khoản admin (không cần đưa lên client)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

**Bước 4: Tạo tài khoản Admin (nếu chưa có)**
Chạy lệnh sau và làm theo hướng dẫn trên terminal để tạo tài khoản đăng nhập trang `/admin`:
```bash
npm run create-admin
```

**Bước 5: Chạy dự án ở chế độ phát triển (Development)**
```bash
npm run dev
```
Mở trình duyệt và truy cập:
- Trang chủ: `http://localhost:3000`
- Trang quản trị: `http://localhost:3000/admin`

**Kiểm tra build Production trước khi deploy:**
```bash
npm run build
```

---

## 3. Hướng dẫn Deploy lên Vercel & Kết nối Supabase

1. **Đưa code lên GitHub** (hoặc GitLab / Bitbucket).
2. Đăng nhập [Vercel](https://vercel.com), chọn **Add New… → Project** và import repository của bạn.
3. Trong mục **Environment Variables** trên Vercel, thêm 2 biến môi trường:
   - `NEXT_PUBLIC_SUPABASE_URL` = URL project Supabase của bạn
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = Anon key của project Supabase
4. Nhấn **Deploy**. Vercel sẽ tự động chạy `npm run build` và xuất bản website.
5. **Lưu ý cấu hình Domain ảnh Supabase:**
   - Mở file `next.config.ts`, kiểm tra `images.remotePatterns` đã có đúng `hostname` của project Supabase (dạng `<project-ref>.supabase.co`). Nếu bạn đổi sang project Supabase mới, hãy cập nhật lại `hostname` này và push code lại.
6. **Lưu ý Auth Redirect URL trên Supabase:**
   - Trong **Supabase Dashboard → Authentication → URL Configuration**, đặt **Site URL** là domain Vercel của bạn (ví dụ `https://your-blog.vercel.app`).

---

## 4. Hướng dẫn Sử dụng Trang Quản trị (Dành cho Nhân sự viết bài)

### 4.1. Đăng nhập vào trang Quản trị
1. Truy cập đường dẫn `/admin` (hoặc bấm dấu chấm nhỏ `·` ở góc phải thanh menu trên cùng).
2. Nhập **Email** và **Mật khẩu** tài khoản Admin được cấp.
3. Sau khi đăng nhập thành công, bạn sẽ vào màn hình **Quản trị** hiển thị danh sách tất cả bài viết kèm **nhãn chuyên mục** bên cạnh tiêu đề.

### 4.2. Viết bài mới & Chọn chuyên mục
1. Bấm nút **Viết bài mới** (màu đen ở góc phải).
2. **Tiêu đề:** Nhập tiêu đề bài viết rõ ràng, chuẩn SEO (ví dụ: *"Top 20 câu hỏi Interview QA Tester hay gặp 2026"*).
3. **Chuyên mục (Bắt buộc):** Chọn 1 trong 4 chuyên mục từ danh sách thả xuống:
   - `Câu hỏi interview`
   - `AI Testing`
   - `API`
   - `Database`
4. **Ảnh bìa:** Kéo thả hoặc bấm chọn ảnh bìa từ máy tính (dung lượng dưới 5MB, định dạng JPG/PNG/WebP).

### 4.3. Soạn thảo nội dung kỹ thuật với Rich Text Editor (Tiptap)
Thanh công cụ hỗ trợ đầy đủ định dạng cho bài viết IT / Testing:
- **B / I / S:** In đậm, In nghiêng, Gạch ngang.
- **H2 / H3:** Chia đề mục lớn/nhỏ cho bài viết dễ đọc.
- **Danh sách dấu chấm / đánh số:** Liệt kê các bước test case, checklist.
- **Trích dẫn (`"`):** Nhấn mạnh lưu ý quan trọng hoặc định nghĩa.
- **Code inline (`</>`):** Bôi đen từ khóa kỹ thuật ngắn (ví dụ `GET /api/users`, `SELECT * FROM`) rồi bấm nút **Code inline**.
- **Code block (biểu tượng file code):** Dùng để chèn đoạn code dài (SQL, JSON, Playwright, Python, Java...). Bấm nút **Code block** rồi dán code vào khung tối màu.
- **Chèn liên kết:** Bôi đen chữ cần gắn link → bấm biểu tượng mắt xích → dán URL → Lưu.
- **Chèn ảnh minh họa:** Bấm biểu tượng hình ảnh trên thanh công cụ (hoặc **copy-paste trực tiếp ảnh** từ clipboard / kéo thả ảnh vào khung soạn thảo). Ảnh tự động được tải lên hệ thống.

Sau khi hoàn tất, bấm **Đăng bài**. Bài viết sẽ hiển thị ngay trên Trang chủ và trang Chuyên mục tương ứng.

### 4.4. Chỉnh sửa hoặc Xóa bài viết
- Tại trang `/admin`, tìm bài viết cần sửa và bấm **Chỉnh sửa**. Bạn có thể đổi chuyên mục, thay ảnh bìa, cập nhật nội dung rồi bấm **Cập nhật**.
- Để xóa bài, bấm **Xóa** và xác nhận trong hộp thoại.

### 4.5. Quản lý & Trả lời bình luận
1. Tại trang `/admin`, bấm nút **Bình luận** ở góc trên bên phải (hoặc bấm số bình luận dưới từng bài).
2. Tại đây bạn có thể xem tất cả bình luận mới từ độc giả, bấm **Trả lời** để phản hồi trực tiếp dưới danh nghĩa tác giả, hoặc **Xóa** các bình luận spam/không phù hợp.
