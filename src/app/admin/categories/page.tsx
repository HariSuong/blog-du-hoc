import { ArrowLeft, Tags } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { CategoryManager } from "@/components/admin/category-manager";
import { LogoutButton } from "@/components/admin/logout-button";
import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/types/category";

export const metadata = {
  title: "Quản lý chuyên mục",
};

async function getAdminCategories(): Promise<Category[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, description, sort_order, created_at")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    console.error("Không thể tải chuyên mục admin:", error.message);
    return [];
  }

  return (data ?? []) as Category[];
}

async function AdminCategoriesContent() {
  const categories = await getAdminCategories();

  return <CategoryManager categories={categories} />;
}

function AdminCategoriesSkeleton() {
  return (
    <div className="animate-pulse space-y-8" aria-hidden>
      <div className="h-64 rounded-lg border border-border bg-white" />
      <div className="h-56 rounded-lg border border-border bg-white" />
    </div>
  );
}

export default function AdminCategoriesPage() {
  return (
    <div className="mx-auto w-full max-w-4xl flex-1 px-5 py-10 sm:px-6 sm:py-14">
      <header className="mb-10 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 transition-colors hover:text-ink"
            >
              <ArrowLeft className="size-3.5" aria-hidden />
              Quản trị
            </Link>
          </p>
          <h1 className="mt-1 flex items-center gap-2 font-serif text-3xl font-bold tracking-normal text-ink">
            <Tags className="size-7 text-sage-deep" aria-hidden />
            Chuyên mục
          </h1>
          <p className="mt-1 text-sm text-muted">
            Quản lý thứ tự, tên và đường dẫn các chuyên mục hiển thị trên thanh menu và trang chủ.
          </p>
        </div>
        <LogoutButton />
      </header>

      <Suspense fallback={<AdminCategoriesSkeleton />}>
        <AdminCategoriesContent />
      </Suspense>
    </div>
  );
}
