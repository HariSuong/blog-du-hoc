import { cacheTag } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { EmptyState } from "@/components/empty-state";
import { HeroSection } from "@/components/hero-section";
import { PostCard } from "@/components/post-card";
import { PostListSkeleton } from "@/components/post-list-skeleton";
import { SiteShell } from "@/components/site-shell";
import { getCategories, getCategoryLabelFromList } from "@/lib/categories";
import { createPublicClient } from "@/lib/supabase/public";
import type { PostListItem } from "@/types/post";

async function getLatestPosts(): Promise<PostListItem[]> {
  "use cache";
  cacheTag("posts");

  const supabase = createPublicClient();

  const { data, error } = await supabase
    .from("posts")
    .select(
      "id, title, slug, category, excerpt, cover_image_url, created_at, content",
    )
    .order("created_at", { ascending: false })
    .limit(4);

  if (error) {
    console.error("Không thể tải bài viết mới nhất:", error.message);
    return [];
  }

  return data ?? [];
}

async function LatestEntries() {
  const [posts, categories] = await Promise.all([
    getLatestPosts(),
    getCategories(),
  ]);

  if (posts.length === 0) {
    return (
      <EmptyState
        title="Chưa có bài viết nào"
        description="Những bài viết đầu tiên về IT &amp; Software Testing sẽ sớm xuất hiện tại đây."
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

async function getCategoryPosts(slug: string): Promise<PostListItem[]> {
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
    .order("created_at", { ascending: false })
    .limit(4);

  if (error) {
    console.error(`Không thể tải bài viết chuyên mục ${slug}:`, error.message);
    return [];
  }

  return data ?? [];
}

async function CategorySections() {
  const categories = await getCategories();

  const sections = await Promise.all(
    categories.map(async (category) => ({
      category,
      posts: await getCategoryPosts(category.slug),
    })),
  );

  const nonEmptySections = sections.filter(
    (section) => section.posts.length > 0,
  );

  if (nonEmptySections.length === 0) {
    return null;
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-16 px-5 pb-16 sm:px-6 sm:pb-24">
      {nonEmptySections.map(({ category, posts }) => (
        <section
          key={category.slug}
          aria-labelledby={`category-heading-${category.slug}`}
          className="border-t border-border/70 pt-12 sm:pt-14"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2
              id={`category-heading-${category.slug}`}
              className="font-serif text-2xl font-bold tracking-normal text-ink sm:text-3xl lg:text-4xl"
            >
              {category.name}
            </h2>
            <Link
              href={`/category/${category.slug}`}
              className="font-sans text-sm font-medium text-ink/75 transition-colors hover:text-sage-deep"
            >
              Xem tất cả →
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                categoryLabel={category.name}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <SiteShell>
      <HeroSection />

      <section className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-6 sm:py-20">
        <h2 className="text-center font-serif text-3xl font-bold tracking-normal text-ink sm:text-4xl lg:text-5xl">
          Bài viết mới nhất
        </h2>
        <div className="mt-10">
          <Suspense fallback={<PostListSkeleton count={4} />}>
            <LatestEntries />
          </Suspense>
        </div>
      </section>

      <Suspense fallback={null}>
        <CategorySections />
      </Suspense>
    </SiteShell>
  );
}
