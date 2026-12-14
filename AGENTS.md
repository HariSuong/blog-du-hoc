<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project Guide — Little Journal (IT & Software Testing Blog)

## 1. Tech Stack & Scripts
- **Framework:** Next.js `16.4.2` (App Router, React `19.3.0`, TypeScript `^5`, `cacheComponents: true`).
- **Bundler:** Webpack (`next dev --webpack` & `next build --webpack` configured in `package.json` for cross-OS stability; avoid Turbopack due to SIGBUS issues on some environments).
- **Node.js:** `>=20.9.0` (khuyến nghị Node.js 20 LTS hoặc 22 LTS).
- **Database, Auth & Storage:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`).
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`, `@tailwindcss/typography`).
- **Rich Text Editor:** Tiptap v3 (`@tiptap/react`, `@tiptap/starter-kit` với `code` & `codeBlock` enabled, `@tiptap/extension-image`, `@tiptap/extension-link`, `@tiptap/extension-placeholder`, `@tiptap/extension-text-align`).
- **Icons:** `lucide-react` (kèm ambient type declarations tại `src/types/lucide-react.d.ts`).

## 2. Sơ đồ thư mục (`src/`)
```text
src/
├── app/
│   ├── layout.tsx                   # Root layout, Google Fonts (Playfair Display, Montserrat)
│   ├── globals.css                  # Theme tokens, Tiptap editor & .prose-journal styles (gồm pre/code)
│   ├── page.tsx                     # Trang chủ (/): Hero 2 cột + 3 bài viết mới nhất kèm badge chuyên mục
│   ├── category/[slug]/page.tsx     # Trang động chuyên mục: tiêu đề lớn + lưới 3 cột bài viết
│   ├── posts/[slug]/page.tsx        # Chi tiết bài viết + badge chuyên mục + AuthorBox + Comments + RecentPosts
│   ├── blog/page.tsx                # Danh sách toàn bộ bài viết
│   ├── contact/page.tsx             # Trang liên hệ (bố cục 2 cột)
│   ├── ebooks/page.tsx              # Đã ẩn (redirect về /)
│   ├── comments/actions.ts          # Server Actions cho độc giả gửi bình luận
│   └── admin/
│       ├── layout.tsx               # Layout khu vực /admin
│       ├── page.tsx                 # Dashboard /admin: danh sách bài viết kèm nhãn chuyên mục
│       ├── actions.ts               # Server Actions: login, logout, createPost, updatePost, deletePost
│       ├── login/page.tsx           # Đăng nhập Admin (/admin/login)
│       ├── posts/new/page.tsx       # Tạo bài viết mới (/admin/posts/new)
│       ├── posts/[id]/edit/page.tsx # Sửa bài viết (/admin/posts/[id]/edit)
│       └── comments/page.tsx        # Quản lý & trả lời bình luận (/admin/comments)
├── components/
│   ├── site-header.tsx              # Navbar chính: Home, Câu hỏi interview, AI Testing, API, Database, Contact
│   ├── site-footer.tsx              # Footer
│   ├── hero-section.tsx             # Hero 2 cột trên trang chủ
│   ├── post-card.tsx                # Card 2 tầng (ảnh 4:3 + nền #D1E1D6) kèm badge chuyên mục
│   ├── post-content.tsx             # Render HTML bài viết với Tailwind Typography
│   └── admin/
│       ├── post-form.tsx            # Form bài viết (Tiêu đề, Select Chuyên mục bắt buộc, Ảnh bìa, Tiptap)
│       ├── rich-text-editor.tsx     # Tiptap editor (Code, CodeBlock, Image upload, Link...)
│       ├── editor-toolbar.tsx       # Toolbar định dạng cho Tiptap
│       └── link-popover.tsx         # Popover chèn/gỡ liên kết
├── lib/
│   ├── categories.ts                # 4 chuyên mục chuẩn & helper mapping slug <-> label
│   ├── author.ts                    # Cấu hình tác giả, Hero copy, Social links
│   ├── supabase/
│   │   ├── client.ts                # Browser Supabase client
│   │   ├── server.ts                # Server Supabase client (cookies Auth)
│   │   ├── public.ts                # Public Supabase client (cho "use cache")
│   │   └── middleware.ts            # Bảo vệ route /admin/* qua src/proxy.ts
│   └── upload-image.ts              # Upload ảnh lên bucket `blog-images`
├── proxy.ts                         # Next.js 16 proxy gọi updateSession()
└── types/
    ├── post.ts                      # Post, PostListItem (có trường category)
    ├── comment.ts                   # Comment types
    └── lucide-react.d.ts            # Ambient types cho lucide-react
```

## 3. 4 Chuyên mục chính (`src/lib/categories.ts`)
| Slug (lưu trong DB) | Tên hiển thị | Đường dẫn |
| :--- | :--- | :--- |
| `cau-hoi-interview` | Câu hỏi interview | `/category/cau-hoi-interview` |
| `ai-testing` | AI Testing | `/category/ai-testing` |
| `api` | API | `/category/api` |
| `database` | Database | `/category/database` |

## 4. Database Schema (Supabase PostgreSQL)
- **Bảng `posts`**: `id` (`uuid` PK), `title` (`text`), `slug` (`text` unique), `category` (`text`, lưu slug chuyên mục — migration tại `supabase/schema-posts-category.sql`), `excerpt` (`text`), `content` (`text` HTML), `cover_image_url` (`text`), `created_at` (`timestamptz`), `updated_at` (`timestamptz`).
- **Bảng `comments`**: `id` (`uuid` PK), `post_id` (`uuid` FK → `posts.id`), `parent_id` (`uuid` FK → `comments.id`), `author_name` (`text`), `author_email` (`text`), `content` (`text`), `created_at` (`timestamptz`).
- **Storage**: Bucket `blog-images` (Public), chứa `covers/` và `content/`.

## 5. Quy tắc Design System
- **Màu chủ đạo:** `--background: #f9faf9`, `--sage: #d1e1d6` (nền Hero, Contact panel, đáy Card 2 tầng, AuthorBox), `--sage-deep: #8fa89a`, `--ink: #111827`, `--muted: #6b7280`, `--cta: #000000`.
- **Typography:**
  - Heading (`font-serif`): **Playfair Display** (`--font-heading`).
  - Body (`font-sans`): **Montserrat** (`--font-body`, weights 300/400/500/600).
- **Card bài viết (`PostCard`):** Giao diện 2 tầng — nửa trên ảnh tỷ lệ `4/3`, nửa dưới nền `#D1E1D6` (`bg-sage`) chứa thời gian đọc, badge chuyên mục, tiêu đề Playfair Display và mô tả ngắn Montserrat.
