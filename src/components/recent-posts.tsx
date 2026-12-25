import { PostCard } from "@/components/post-card";
import { getCategoryLabelFromList } from "@/lib/categories";
import type { Category } from "@/types/category";
import type { PostListItem } from "@/types/post";

type RecentPostsProps = {
  posts: PostListItem[];
  categories?: Category[];
};

export function RecentPosts({ posts, categories }: RecentPostsProps) {
  if (posts.length === 0) return null;

  return (
    <section
      className="mt-16 border-t border-border pt-12"
      aria-label="Bài viết mới nhất"
    >
      <h2 className="text-center font-serif text-3xl font-bold tracking-normal text-ink sm:text-4xl">
        Bài viết mới nhất
      </h2>
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            categoryLabel={
              categories
                ? getCategoryLabelFromList(categories, post.category)
                : undefined
            }
          />
        ))}
      </div>
    </section>
  );
}
