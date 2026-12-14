-- Thêm cột category vào bảng posts để phân loại bài viết theo 4 chuyên mục:
-- 'cau-hoi-interview', 'ai-testing', 'api', 'database'

alter table public.posts
  add column if not exists category text;

create index if not exists posts_category_idx on public.posts (category);
