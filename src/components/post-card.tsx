import Image from "next/image";
import Link from "next/link";
import { getCategoryLabel } from "@/lib/categories";
import {
  estimateReadingTime,
  formatReadingTime,
} from "@/lib/reading-time";
import type { PostListItem } from "@/types/post";

type PostCardProps = {
  post: PostListItem & { content?: string | null };
  categoryLabel?: string | null;
};

export function PostCard({ post, categoryLabel: propLabel }: PostCardProps) {
  const minutes = estimateReadingTime(post.content ?? post.excerpt);
  const categoryLabel =
    propLabel !== undefined ? propLabel : getCategoryLabel(post.category);

  return (
    <article className="group flex h-full flex-col overflow-hidden bg-white shadow-sm ring-1 ring-black/5 transition-shadow hover:shadow-md">
      <Link href={`/posts/${post.slug}`} className="flex h-full flex-col">
        <div className="relative aspect-[4/3] overflow-hidden bg-sage/50">
          {post.cover_image_url ? (
            <Image
              src={post.cover_image_url}
              alt=""
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-sage">
              <span className="font-serif text-2xl font-bold tracking-normal text-ink/30">
                QA
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col bg-sage px-5 py-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-sans text-xs font-light uppercase tracking-[0.14em] text-ink/55">
              {formatReadingTime(minutes)}
            </p>
            {categoryLabel ? (
              <span className="inline-block rounded-full bg-sage-deep px-2.5 py-0.5 font-sans text-[11px] font-medium tracking-wide text-white">
                {categoryLabel}
              </span>
            ) : null}
          </div>
          <h2 className="mt-2 font-serif text-lg font-bold leading-snug tracking-normal text-ink sm:text-[1.2rem]">
            {post.title || "Không tiêu đề"}
          </h2>
          {post.excerpt ? (
            <p className="mt-2 line-clamp-3 font-sans text-sm font-light leading-relaxed text-ink/70">
              {post.excerpt}
            </p>
          ) : null}
        </div>
      </Link>
    </article>
  );
}
