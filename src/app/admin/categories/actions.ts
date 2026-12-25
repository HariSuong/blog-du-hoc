"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { createCategorySlug } from "@/lib/slug";
import { createClient } from "@/lib/supabase/server";

export type CategoryActionResult =
  | { error: string; success?: never }
  | { success: string; error?: never };

function revalidateCategories(slug?: string) {
  revalidateTag("categories", "max");
  revalidateTag("posts", "max");
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/admin");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/posts/new");
  if (slug) {
    revalidateTag(`category-${slug}`, "max");
    revalidatePath(`/category/${slug}`);
  }
}

function formatCategoryDbError(
  context: string,
  code?: string,
  message?: string,
): string {
  if (code === "23505") {
    return `${context}: Slug chuyên mục đã tồn tại. Vui lòng chọn slug khác.`;
  }
  return `${context}: ${message ?? "Lỗi không xác định"}`;
}

export async function createCategory(
  formData: FormData,
): Promise<CategoryActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const rawSlug = String(formData.get("slug") ?? "").trim();
  const slug = createCategorySlug(rawSlug || name);
  const description = String(formData.get("description") ?? "").trim() || null;
  const sortOrderRaw = String(formData.get("sort_order") ?? "").trim();
  const sortOrder = sortOrderRaw === "" ? 0 : Number.parseInt(sortOrderRaw, 10);

  if (!name) {
    return { error: "Vui lòng nhập tên chuyên mục." };
  }
  if (!slug) {
    return { error: "Slug chuyên mục không hợp lệ." };
  }
  if (Number.isNaN(sortOrder)) {
    return { error: "Thứ tự hiển thị phải là số nguyên." };
  }

  const { error } = await supabase.from("categories").insert({
    name,
    slug,
    description,
    sort_order: sortOrder,
  });

  if (error) {
    console.error("Create category failed:", error.message, error.code);
    return {
      error: formatCategoryDbError(
        "Không thể thêm chuyên mục",
        error.code,
        error.message,
      ),
    };
  }

  revalidateCategories(slug);
  return { success: `Đã thêm chuyên mục “${name}”.` };
}

export async function updateCategory(
  id: string,
  formData: FormData,
): Promise<CategoryActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const rawSlug = String(formData.get("slug") ?? "").trim();
  const slug = createCategorySlug(rawSlug || name);
  const description = String(formData.get("description") ?? "").trim() || null;
  const sortOrderRaw = String(formData.get("sort_order") ?? "").trim();
  const sortOrder = sortOrderRaw === "" ? 0 : Number.parseInt(sortOrderRaw, 10);

  if (!name) {
    return { error: "Vui lòng nhập tên chuyên mục." };
  }
  if (!slug) {
    return { error: "Slug chuyên mục không hợp lệ." };
  }
  if (Number.isNaN(sortOrder)) {
    return { error: "Thứ tự hiển thị phải là số nguyên." };
  }

  const { data: existing } = await supabase
    .from("categories")
    .select("slug")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase
    .from("categories")
    .update({
      name,
      slug,
      description,
      sort_order: sortOrder,
    })
    .eq("id", id);

  if (error) {
    console.error("Update category failed:", error.message, error.code);
    return {
      error: formatCategoryDbError(
        "Không thể cập nhật chuyên mục",
        error.code,
        error.message,
      ),
    };
  }

  if (existing?.slug && existing.slug !== slug) {
    revalidateCategories(existing.slug);
  }
  revalidateCategories(slug);
  return { success: `Đã cập nhật chuyên mục “${name}”.` };
}

export async function deleteCategory(
  id: string,
): Promise<CategoryActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." };
  }

  const { data: existing } = await supabase
    .from("categories")
    .select("name, slug")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("categories").delete().eq("id", id);

  if (error) {
    console.error("Delete category failed:", error.message);
    return {
      error: formatCategoryDbError(
        "Không thể xóa chuyên mục",
        error.code,
        error.message,
      ),
    };
  }

  revalidateCategories(existing?.slug);
  return {
    success: `Đã xóa chuyên mục “${existing?.name ?? ""}".`,
  };
}
