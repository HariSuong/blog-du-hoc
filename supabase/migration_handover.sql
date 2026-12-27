-- =============================================================================
-- SUPABASE HANDOVER MIGRATION — QA Engineer Blog
-- Chạy toàn bộ file này trong Supabase Dashboard -> SQL Editor trên project mới.
-- Script an toàn để chạy lại (idempotent: IF NOT EXISTS / DROP POLICY IF EXISTS / ON CONFLICT).
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Bảng categories (Quản lý chuyên mục động)
-- -----------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists categories_sort_order_idx
  on public.categories (sort_order asc);

alter table public.categories enable row level security;

drop policy if exists "categories_select_public" on public.categories;
drop policy if exists "Categories are publicly readable" on public.categories;
create policy "categories_select_public"
  on public.categories for select
  to anon, authenticated
  using (true);

drop policy if exists "categories_insert_auth" on public.categories;
drop policy if exists "Authenticated users can insert categories" on public.categories;
create policy "categories_insert_auth"
  on public.categories for insert
  to authenticated
  with check (true);

drop policy if exists "categories_update_auth" on public.categories;
drop policy if exists "Authenticated users can update categories" on public.categories;
create policy "categories_update_auth"
  on public.categories for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "categories_delete_auth" on public.categories;
drop policy if exists "Authenticated users can delete categories" on public.categories;
create policy "categories_delete_auth"
  on public.categories for delete
  to authenticated
  using (true);

-- Dữ liệu mặc định (6 chuyên mục đúng thứ tự trên menu)
insert into public.categories (name, slug, description, sort_order)
values
  ('Interview', 'interview', 'Tổng hợp câu hỏi phỏng vấn QA/QC, Tester và kinh nghiệm trả lời thực tế.', 1),
  ('AI Testing', 'ai-testing', 'Ứng dụng AI vào kiểm thử phần mềm, prompt cho QA và tự động hóa thông minh.', 2),
  ('Automation Test', 'automation-test', 'Playwright, Selenium, Cypress và chiến lược xây dựng framework automation.', 3),
  ('API', 'api', 'Kiến thức kiểm thử API, Postman, REST/GraphQL, HTTP status và automation API.', 4),
  ('Database', 'database', 'SQL thực chiến cho Tester, kiểm tra dữ liệu, truy vấn nâng cao và tối ưu.', 5),
  ('Performance', 'performance', 'Kiểm thử hiệu năng với JMeter, k6, phân tích bottleneck và tối ưu hệ thống.', 6)
on conflict (slug) do update
  set name = excluded.name,
      description = excluded.description,
      sort_order = excluded.sort_order;

-- -----------------------------------------------------------------------------
-- 2. Bảng posts (Bài viết blog)
-- -----------------------------------------------------------------------------
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category text,
  excerpt text,
  content text not null default '',
  cover_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Bổ sung cột category nếu bảng posts đã tồn tại từ trước
alter table public.posts
  add column if not exists category text;

create index if not exists posts_category_idx
  on public.posts (category);

create index if not exists posts_created_at_idx
  on public.posts (created_at desc);

alter table public.posts enable row level security;

drop policy if exists "posts_select_public" on public.posts;
create policy "posts_select_public"
  on public.posts for select
  to anon, authenticated
  using (true);

drop policy if exists "posts_insert_auth" on public.posts;
create policy "posts_insert_auth"
  on public.posts for insert
  to authenticated
  with check (true);

drop policy if exists "posts_update_auth" on public.posts;
create policy "posts_update_auth"
  on public.posts for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "posts_delete_auth" on public.posts;
create policy "posts_delete_auth"
  on public.posts for delete
  to authenticated
  using (true);

-- -----------------------------------------------------------------------------
-- 3. Bảng comments (Bình luận & trả lời lồng nhau)
-- -----------------------------------------------------------------------------
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  parent_id uuid references public.comments (id) on delete cascade,
  author_name text not null,
  author_email text,
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists comments_post_id_idx
  on public.comments (post_id);

create index if not exists comments_parent_id_idx
  on public.comments (parent_id);

create index if not exists comments_created_at_idx
  on public.comments (created_at desc);

alter table public.comments enable row level security;

drop policy if exists "comments_select_public" on public.comments;
create policy "comments_select_public"
  on public.comments for select
  to anon, authenticated
  using (true);

-- Độc giả công khai có thể gửi bình luận
drop policy if exists "comments_insert_public" on public.comments;
create policy "comments_insert_public"
  on public.comments for insert
  to anon, authenticated
  with check (true);

-- Chỉ Admin đăng nhập mới được sửa / xóa bình luận
drop policy if exists "comments_update_auth" on public.comments;
create policy "comments_update_auth"
  on public.comments for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "comments_delete_auth" on public.comments;
create policy "comments_delete_auth"
  on public.comments for delete
  to authenticated
  using (true);

-- -----------------------------------------------------------------------------
-- 4. Bảng ebooks (Tài liệu / PDF — route công khai hiện đã ẩn, nhưng /admin/ebooks vẫn tham chiếu)
-- -----------------------------------------------------------------------------
create table if not exists public.ebooks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default '',
  cover_image_url text,
  file_url text not null,
  created_at timestamptz not null default now()
);

create index if not exists ebooks_created_at_idx
  on public.ebooks (created_at desc);

alter table public.ebooks enable row level security;

drop policy if exists "ebooks_select_public" on public.ebooks;
create policy "ebooks_select_public"
  on public.ebooks for select
  to anon, authenticated
  using (true);

drop policy if exists "ebooks_insert_auth" on public.ebooks;
create policy "ebooks_insert_auth"
  on public.ebooks for insert
  to authenticated
  with check (true);

drop policy if exists "ebooks_update_auth" on public.ebooks;
create policy "ebooks_update_auth"
  on public.ebooks for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "ebooks_delete_auth" on public.ebooks;
create policy "ebooks_delete_auth"
  on public.ebooks for delete
  to authenticated
  using (true);

-- -----------------------------------------------------------------------------
-- 5. Storage Buckets & Policies (blog-images, blog-files)
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values
  ('blog-images', 'blog-images', true),
  ('blog-files', 'blog-files', true)
on conflict (id) do update
  set public = true;

-- Public đọc file từ 2 bucket
drop policy if exists "blog_storage_select_public" on storage.objects;
create policy "blog_storage_select_public"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id in ('blog-images', 'blog-files'));

-- Chỉ Admin đăng nhập mới được upload / cập nhật / xóa file
drop policy if exists "blog_storage_insert_auth" on storage.objects;
create policy "blog_storage_insert_auth"
  on storage.objects for insert
  to authenticated
  with check (bucket_id in ('blog-images', 'blog-files'));

drop policy if exists "blog_storage_update_auth" on storage.objects;
create policy "blog_storage_update_auth"
  on storage.objects for update
  to authenticated
  using (bucket_id in ('blog-images', 'blog-files'))
  with check (bucket_id in ('blog-images', 'blog-files'));

drop policy if exists "blog_storage_delete_auth" on storage.objects;
create policy "blog_storage_delete_auth"
  on storage.objects for delete
  to authenticated
  using (bucket_id in ('blog-images', 'blog-files'));
