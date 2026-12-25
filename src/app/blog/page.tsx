import { cacheTag } from "next/cache";
import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/empty-state";
import { PostCard } from "@/components/post-card";
import { PostListSkeleton } from "@/components/post-list-skeleton";
import { SiteShell } from "@/components/site-shell";
import { getCategories, getCategoryLabelFromList } from "@/lib/categories";
import { createPublicClient } from "@/lib/supabase/public";
import type { PostListItem } from "@/types/post";

export const metadata: Metadata = {
  title: "Blog",
  description: "Toàn bộ bài viết của QA Engineer.",
};

async function getAllPosts(): Promise<PostListItem[]> {
  "use cache";
  cacheTag("posts");

  const supabase = createPublicClient();

  const { data, error } = await supabase
    .from("posts")
    .select(
      "id, title, slug, category, excerpt, cover_image_url, created_at, content",
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Không thể tải danh sách blog:", error.message);
    return [];
  }

  return data ?? [];
}

async function BlogList() {
  const [posts, categories] = await Promise.all([
    getAllPosts(),
    getCategories(),
  ]);

  if (posts.length === 0) {
    return (
      <EmptyState
        title="Blog còn trống"
        description="Hãy quay lại khi có bài viết mới được đăng."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          categoryLabel={getCategoryLabelFromList(categories, post.category)}
        />
      ))}
    </div>
  );
}

export default function BlogPage() {
  return (
    <SiteShell>
      <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-6 sm:py-20">
        <header className="mb-12 text-center sm:mb-14">
          <h1 className="font-serif text-5xl font-bold tracking-normal text-ink sm:text-6xl lg:text-7xl">
            Blog
          </h1>
          <p className="mx-auto mt-4 max-w-lg font-sans text-[15px] font-light leading-relaxed text-muted">
            Tất cả bài viết chia sẻ kiến thức IT &amp; Software Testing.
          </p>
        </header>

        <Suspense fallback={<PostListSkeleton count={8} />}>
          <BlogList />
        </Suspense>
      </div>
    </SiteShell>
  );
}
