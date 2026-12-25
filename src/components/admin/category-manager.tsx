"use client";

import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  createCategory,
  deleteCategory,
  updateCategory,
} from "@/app/admin/categories/actions";
import { createCategorySlug } from "@/lib/slug";
import type { Category } from "@/types/category";

type CategoryManagerProps = {
  categories: Category[];
};

export function CategoryManager({ categories }: CategoryManagerProps) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState<string>(
    String(
      categories.length > 0
        ? Math.max(...categories.map((c) => c.sort_order ?? 0)) + 1
        : 1,
    ),
  );
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const [deletingCategory, setDeletingCategory] = useState<Category | null>(
    null,
  );
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, startDeleteTransition] = useTransition();

  function getNextSortOrder() {
    if (categories.length === 0) return "1";
    return String(Math.max(...categories.map((c) => c.sort_order ?? 0)) + 1);
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setSlug("");
    setSlugTouched(false);
    setDescription("");
    setSortOrder(getNextSortOrder());
    setError(null);
  }

  function startEdit(category: Category) {
    setEditingId(category.id);
    setName(category.name);
    setSlug(category.slug);
    setSlugTouched(true);
    setDescription(category.description ?? "");
    setSortOrder(String(category.sort_order ?? 0));
    setError(null);
    setSuccess(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleNameChange(value: string) {
    setName(value);
    if (!slugTouched) {
      setSlug(createCategorySlug(value));
    }
  }

  function handleSlugChange(value: string) {
    setSlugTouched(true);
    setSlug(value);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const formData = new FormData();
    formData.set("name", name.trim());
    formData.set("slug", slug.trim() || createCategorySlug(name));
    formData.set("description", description.trim());
    formData.set("sort_order", sortOrder.trim());

    startTransition(async () => {
      const result = editingId
        ? await updateCategory(editingId, formData)
        : await createCategory(formData);

      if (result.error) {
        setError(result.error);
        return;
      }

      setSuccess(result.success ?? "Đã lưu chuyên mục.");
      resetForm();
      router.refresh();
    });
  }

  function confirmDelete() {
    if (!deletingCategory) return;
    setDeleteError(null);
    setSuccess(null);

    startDeleteTransition(async () => {
      const result = await deleteCategory(deletingCategory.id);
      if (result.error) {
        setDeleteError(result.error);
        return;
      }

      if (editingId === deletingCategory.id) {
        resetForm();
      }
      setDeletingCategory(null);
      setSuccess(result.success ?? "Đã xóa chuyên mục.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-10">
      <section
        aria-label={editingId ? "Sửa chuyên mục" : "Thêm chuyên mục mới"}
        className="rounded-lg border border-border bg-white p-5 sm:p-6"
      >
        <h2 className="font-serif text-xl font-bold tracking-normal text-ink">
          {editingId ? "Chỉnh sửa chuyên mục" : "Thêm chuyên mục mới"}
        </h2>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="cat-name"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Tên chuyên mục <span className="text-red-600">*</span>
              </label>
              <input
                id="cat-name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                disabled={pending}
                placeholder="Ví dụ: Automation Test"
                className="w-full rounded-md border border-border bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition-shadow placeholder:text-muted/60 focus:border-sage-deep focus:ring-2 focus:ring-sage-deep/20 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="cat-slug"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Slug (URL) <span className="text-red-600">*</span>
              </label>
              <input
                id="cat-slug"
                name="slug"
                type="text"
                required
                value={slug}
                onChange={(e) => handleSlugChange(e.target.value)}
                disabled={pending}
                placeholder="automation-test"
                className="w-full rounded-md border border-border bg-white px-3.5 py-2.5 font-mono text-sm text-ink outline-none transition-shadow placeholder:font-sans placeholder:text-muted/60 focus:border-sage-deep focus:ring-2 focus:ring-sage-deep/20 disabled:opacity-60"
              />
              <p className="mt-1 text-xs text-muted">
                Tự động tạo từ tên chuyên mục, có thể sửa tay.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="sm:col-span-3">
              <label
                htmlFor="cat-description"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Mô tả ngắn
              </label>
              <input
                id="cat-description"
                name="description"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={pending}
                placeholder="Hiển thị dưới tiêu đề trên trang chuyên mục"
                className="w-full rounded-md border border-border bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition-shadow placeholder:text-muted/60 focus:border-sage-deep focus:ring-2 focus:ring-sage-deep/20 disabled:opacity-60"
              />
            </div>

            <div>
              <label
                htmlFor="cat-sort-order"
                className="mb-1.5 block text-sm font-medium text-ink"
              >
                Thứ tự (`sort_order`)
              </label>
              <input
                id="cat-sort-order"
                name="sort_order"
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                disabled={pending}
                className="w-full rounded-md border border-border bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition-shadow focus:border-sage-deep focus:ring-2 focus:ring-sage-deep/20 disabled:opacity-60"
              />
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {error}
            </p>
          ) : null}

          {success ? (
            <p
              role="status"
              className="rounded-md border border-sage-deep/25 bg-sage px-3 py-2 text-sm text-ink"
            >
              {success}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={pending}
              className="inline-flex items-center justify-center gap-1.5 rounded-md bg-cta px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pending ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  Đang lưu…
                </>
              ) : editingId ? (
                "Cập nhật chuyên mục"
              ) : (
                <>
                  <Plus className="size-4" aria-hidden />
                  Thêm chuyên mục
                </>
              )}
            </button>

            {editingId ? (
              <button
                type="button"
                onClick={resetForm}
                disabled={pending}
                className="rounded-md border border-border bg-white px-4 py-2.5 text-sm text-muted transition-colors hover:text-ink disabled:opacity-60"
              >
                Hủy
              </button>
            ) : null}
          </div>
        </form>
      </section>

      <section aria-label="Danh sách chuyên mục">
        <h2 className="mb-4 font-serif text-xl font-bold tracking-normal text-ink">
          Danh sách chuyên mục ({categories.length})
        </h2>

        {categories.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border bg-white/60 px-6 py-12 text-center">
            <p className="font-serif text-lg font-bold tracking-normal text-ink">
              Chưa có chuyên mục nào
            </p>
            <p className="mt-1 text-sm text-muted">
              Hãy thêm chuyên mục đầu tiên ở biểu mẫu phía trên.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border bg-white">
            <table className="w-full min-w-[600px] divide-y divide-border text-left text-sm">
              <thead className="bg-stone-50/80 text-xs font-medium uppercase tracking-wide text-muted">
                <tr>
                  <th className="w-20 px-4 py-3 text-center">Thứ tự</th>
                  <th className="px-4 py-3">Tên chuyên mục</th>
                  <th className="px-4 py-3">Slug</th>
                  <th className="px-4 py-3">Mô tả</th>
                  <th className="w-36 px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {categories.map((category) => (
                  <tr
                    key={category.id}
                    className={
                      editingId === category.id ? "bg-sage/40" : "bg-white"
                    }
                  >
                    <td className="px-4 py-3 text-center font-medium text-ink">
                      {category.sort_order}
                    </td>
                    <td className="px-4 py-3 font-medium text-ink">
                      {category.name}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted">
                      /category/{category.slug}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {category.description || "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => startEdit(category)}
                          className="inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-ink"
                        >
                          <Pencil className="size-3.5" aria-hidden />
                          Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDeleteError(null);
                            setDeletingCategory(category);
                          }}
                          className="inline-flex items-center gap-1 text-sm text-red-600 transition-opacity hover:opacity-80"
                        >
                          <Trash2 className="size-3.5" aria-hidden />
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {deletingCategory ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-category-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        >
          <div className="w-full max-w-sm rounded-lg border border-border bg-white p-6 shadow-xl">
            <h3
              id="delete-category-title"
              className="font-serif text-xl font-bold tracking-normal text-ink"
            >
              Xóa chuyên mục?
            </h3>
            <p className="mt-2 text-sm text-muted">
              Bạn chắc chắn muốn xóa chuyên mục{" "}
              <span className="font-medium text-ink">
                “{deletingCategory.name}”
              </span>
              ? Các bài viết đang dùng slug này sẽ không bị xóa.
            </p>
            {deleteError ? (
              <p
                role="alert"
                className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {deleteError}
              </p>
            ) : null}
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeletingCategory(null)}
                disabled={deleting}
                className="rounded-md border border-border bg-white px-4 py-2 text-sm text-muted transition-colors hover:text-ink disabled:opacity-60"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                    Đang xóa…
                  </>
                ) : (
                  "Xóa chuyên mục"
                )}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
