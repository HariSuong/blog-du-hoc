import { cacheTag } from "next/cache";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EmptyState } from "@/components/empty-state";
import { PostCard } from "@/components/post-card";
import { PostListSkeleton } from "@/components/post-list-skeleton";
import { SiteShell } from "@/components/site-shell";
import { getCategoryBySlug } from "@/lib/categories";
import { createPublicClient } from "@/lib/supabase/public";
import type { PostListItem } from "@/types/post";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

async function getPostsByCategory(slug: string): Promise<PostListItem[]> {
  "use cache";
  cacheTag("posts");
  cacheTag(`category-${slug}`);

  const supabase = createPublicClient();

  const { data, error } = await supabase
    .from("posts")
    .select(
      "id, title, slug, category, excerpt, cover_image_url, created_at, content",
    )
    .eq("category", slug)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Không thể tải bài viết theo chuyên mục:", error.message);
    return [];
  }

  return data ?? [];
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    return { title: "Không tìm thấy chuyên mục" };
  }

  return {
    title: category.label,
    description: category.description,
  };
}

async function CategoryContent({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const posts = await getPostsByCategory(category.slug);

  return (
    <>
      <header className="mb-12 text-center sm:mb-14">
        <h1 className="font-serif text-5xl font-bold tracking-normal text-ink sm:text-6xl lg:text-7xl">
          {category.label}
        </h1>
        <p className="mx-auto mt-4 max-w-lg font-sans text-[15px] font-light leading-relaxed text-muted">
          {category.description}
        </p>
      </header>

      {posts.length === 0 ? (
        <EmptyState
          title={`Chưa có bài viết trong ${category.label}`}
          description="Các bài viết mới thuộc chuyên mục này sẽ sớm được cập nhật."
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </>
  );
}

function CategoryFallback() {
  return (
    <div>
      <div className="mb-12 text-center sm:mb-14" aria-hidden>
        <div className="mx-auto h-12 w-64 animate-pulse rounded bg-stone-200/70 sm:h-14 sm:w-80" />
        <div className="mx-auto mt-4 h-4 w-80 max-w-full animate-pulse rounded bg-stone-200/50" />
      </div>
      <PostListSkeleton count={6} />
    </div>
  );
}

export default function CategoryPage({ params }: CategoryPageProps) {
  return (
    <SiteShell>
      <div className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-6 sm:py-20">
        <Suspense fallback={<CategoryFallback />}>
          <CategoryContent params={params} />
        </Suspense>
      </div>
    </SiteShell>
  );
}
