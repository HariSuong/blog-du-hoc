-- Bảng categories quản lý chuyên mục động cho blog QA Engineer.
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists categories_sort_order_idx on public.categories (sort_order asc);

alter table public.categories enable row level security;

-- Cho phép mọi người đọc danh sách chuyên mục
drop policy if exists "Categories are publicly readable" on public.categories;
create policy "Categories are publicly readable"
  on public.categories for select
  using (true);

-- Chỉ tài khoản đăng nhập (Admin) mới được thêm / sửa / xóa chuyên mục
drop policy if exists "Authenticated users can insert categories" on public.categories;
create policy "Authenticated users can insert categories"
  on public.categories for insert
  to authenticated
  with check (true);

drop policy if exists "Authenticated users can update categories" on public.categories;
create policy "Authenticated users can update categories"
  on public.categories for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Authenticated users can delete categories" on public.categories;
create policy "Authenticated users can delete categories"
  on public.categories for delete
  to authenticated
  using (true);

-- Dữ liệu mẫu đúng thứ tự hiển thị trên menu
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
      sort_order = excluded.sort_order;
