import { ExternalLink, MessagesSquare, Pencil, Plus, Tags } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { DeletePostButton } from "@/components/admin/delete-post-button";
import { LogoutButton } from "@/components/admin/logout-button";
import { getCategories, getCategoryLabelFromList } from "@/lib/categories";
import { formatPostDate } from "@/lib/format-date";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Quản trị",
};

type AdminPostRow = {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  excerpt: string | null;
  cover_image_url: string | null;
  created_at: string;
  comments: { count: number }[] | null;
};

async function getAdminPosts(): Promise<AdminPostRow[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("posts")
    .select(
      "id, title, slug, category, excerpt, cover_image_url, created_at, comments(count)",
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Không thể tải bài viết admin:", error.message);
    return [];
  }

  return (data ?? []) as AdminPostRow[];
}

async function AdminDashboardContent() {
  const [posts, categories] = await Promise.all([
    getAdminPosts(),
    getCategories(),
  ]);
  const totalComments = posts.reduce(
    (sum, post) => sum + (post.comments?.[0]?.count ?? 0),
    0,
  );

  return (
    <>
      <header className="mb-10 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted">
            <Link href="/" className="transition-colors hover:text-ink">
              QA Engineer
            </Link>
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold tracking-normal text-ink">
            Quản trị
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/categories"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-white px-3 py-2.5 text-sm text-muted transition-colors hover:text-ink"
          >
            <Tags className="size-4" aria-hidden />
            Chuyên mục
          </Link>
          <Link
            href="/admin/comments"
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-white px-3 py-2.5 text-sm text-muted transition-colors hover:text-ink"
          >
            <MessagesSquare className="size-4" aria-hidden />
            Bình luận
            {totalComments > 0 ? (
              <span className="rounded-full bg-sage-deep px-1.5 py-0.5 text-xs font-medium text-white">
                {totalComments}
              </span>
            ) : null}
          </Link>
          <Link
            href="/admin/posts/new"
            className="inline-flex items-center gap-1.5 rounded-md bg-cta px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-85"
          >
            <Plus className="size-4" aria-hidden />
            Viết bài mới
          </Link>
          <LogoutButton />
        </div>
      </header>

      {posts.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-white/60 px-6 py-14 text-center">
          <p className="font-serif text-xl font-bold tracking-normal text-ink">Chưa có bài viết nào</p>
          <p className="mt-2 text-sm text-muted">
            Hãy bắt đầu bằng vài dòng đầu tiên.
          </p>
          <Link
            href="/admin/posts/new"
            className="mt-6 inline-flex items-center gap-1.5 rounded-md bg-cta px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-85"
          >
            <Plus className="size-4" aria-hidden />
            Viết bài mới
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-white">
          {posts.map((post) => {
            const commentCount = post.comments?.[0]?.count ?? 0;
            const categoryLabel = getCategoryLabelFromList(
              categories,
              post.category,
            );

            return (
              <li
                key={post.id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5"
              >
                <div className="relative size-16 shrink-0 overflow-hidden rounded-md bg-sage/15 sm:size-14">
                  {post.cover_image_url ? (
                    <Image
                      src={post.cover_image_url}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="64px"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-xs text-ink/40">
                      —
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate font-serif text-lg font-bold tracking-normal text-ink">
                      {post.title || "Không tiêu đề"}
                    </h2>
                    <span
                      className={`inline-block shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        categoryLabel
                          ? "bg-sage-deep text-white"
                          : "bg-stone-100 text-muted"
                      }`}
                    >
                      {categoryLabel ?? "Chưa phân loại"}
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                    <time dateTime={post.created_at}>
                      {formatPostDate(post.created_at)}
                    </time>
                    <Link
                      href="/admin/comments"
                      className="inline-flex items-center gap-1 transition-colors hover:text-ink"
                    >
                      <MessagesSquare className="size-3.5" aria-hidden />
                      {commentCount} bình luận
                    </Link>
                  </div>
                </div>

                <div className="flex items-center gap-4 sm:shrink-0">
                  <Link
                    href={`/posts/${post.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-ink"
                  >
                    <ExternalLink className="size-3.5" aria-hidden />
                    Xem bài
                  </Link>
                  <Link
                    href={`/admin/posts/${post.id}/edit`}
                    className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-ink"
                  >
                    <Pencil className="size-3.5" aria-hidden />
                    Chỉnh sửa
                  </Link>
                  <DeletePostButton
                    postId={post.id}
                    postTitle={post.title || "Không tiêu đề"}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function AdminDashboardSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden>
      <div className="mb-10 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="h-4 w-24 rounded bg-stone-200/70" />
          <div className="mt-2 h-9 w-36 rounded bg-stone-200/80" />
        </div>
        <div className="flex gap-2">
          <div className="h-10 w-28 rounded-md bg-stone-200/70" />
          <div className="h-10 w-32 rounded-md bg-stone-200/80" />
          <div className="h-10 w-24 rounded-md bg-stone-200/70" />
        </div>
      </div>
      <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-white">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-4 p-4">
            <div className="size-14 shrink-0 rounded-md bg-stone-200/70" />
            <div className="flex-1 space-y-2">
              <div className="h-5 w-2/3 rounded bg-stone-200/70" />
              <div className="h-4 w-1/3 rounded bg-stone-200/50" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-6 sm:py-14">
      <Suspense fallback={<AdminDashboardSkeleton />}>
        <AdminDashboardContent />
      </Suspense>
    </div>
  );
}
