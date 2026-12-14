# Little Journal — Blog Chia Sẻ Kiến Thức IT & Software Testing

Blog chuyên ngành IT / Software Testing xây dựng với **Next.js App Router**, **Supabase** và **Tailwind CSS**, tập trung vào 4 chuyên mục cốt lõi:
- **Câu hỏi interview** (`/category/cau-hoi-interview`)
- **AI Testing** (`/category/ai-testing`)
- **API** (`/category/api`)
- **Database** (`/category/database`)

> Xem tài liệu hướng dẫn chi tiết bằng tiếng Việt (Kiến trúc, Database Schema, Cài đặt, Deploy Vercel & Hướng dẫn Admin cho nhân sự) tại **[HUONG_DAN.md](./HUONG_DAN.md)**.

---

## Khởi chạy nhanh (Local Development)

1. Cài đặt dependencies:
   ```bash
   npm install
   ```

2. Chạy migration cột `category` trên Supabase SQL Editor (file `supabase/schema-posts-category.sql`):
   ```sql
   alter table public.posts add column if not exists category text;
   create index if not exists posts_category_idx on public.posts (category);
   ```

3. Cấu hình `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

4. Chạy dev server:
   ```bash
   npm run dev
   ```

5. Kiểm tra build production:
   ```bash
   npm run build
   ```
