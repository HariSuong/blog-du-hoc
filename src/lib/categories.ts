import { cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type { Category } from "@/types/category";

export type CategoryInfo = {
  slug: string;
  label: string;
  description: string;
};

/**
 * Danh sách chuyên mục dự phòng khi bảng `categories` trên Supabase chưa sẵn sàng.
 */
export const FALLBACK_CATEGORIES: readonly Category[] = [
  {
    id: "fallback-interview",
    name: "Interview",
    slug: "interview",
    description:
      "Tổng hợp câu hỏi phỏng vấn QA/QC, Tester và kinh nghiệm trả lời thực tế.",
    sort_order: 1,
  },
  {
    id: "fallback-ai-testing",
    name: "AI Testing",
    slug: "ai-testing",
    description:
      "Ứng dụng AI vào kiểm thử phần mềm, prompt cho QA và tự động hóa thông minh.",
    sort_order: 2,
  },
  {
    id: "fallback-automation-test",
    name: "Automation Test",
    slug: "automation-test",
    description:
      "Playwright, Selenium, Cypress và chiến lược xây dựng framework automation.",
    sort_order: 3,
  },
  {
    id: "fallback-api",
    name: "API",
    slug: "api",
    description:
      "Kiến thức kiểm thử API, Postman, REST/GraphQL, HTTP status và automation API.",
    sort_order: 4,
  },
  {
    id: "fallback-database",
    name: "Database",
    slug: "database",
    description:
      "SQL thực chiến cho Tester, kiểm tra dữ liệu, truy vấn nâng cao và tối ưu.",
    sort_order: 5,
  },
  {
    id: "fallback-performance",
    name: "Performance",
    slug: "performance",
    description:
      "Kiểm thử hiệu năng với JMeter, k6, phân tích bottleneck và tối ưu hệ thống.",
    sort_order: 6,
  },
] as const;

export const CATEGORIES: readonly CategoryInfo[] = FALLBACK_CATEGORIES.map(
  (c) => ({
    slug: c.slug,
    label: c.name,
    description: c.description ?? "",
  }),
);

/**
 * Lấy danh sách chuyên mục động từ bảng `categories` trên Supabase,
 * sắp xếp theo `sort_order` tăng dần.
 */
export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag("categories");

  const supabase = createPublicClient();

  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, description, sort_order, created_at")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    console.error("Không thể tải chuyên mục từ Supabase:", error.message);
    return [...FALLBACK_CATEGORIES];
  }

  return data ?? [];
}

export function getCategoryBySlugFromList(
  categories: readonly Category[],
  slug: string,
): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export function getCategoryLabelFromList(
  categories: readonly Category[],
  category: string | null | undefined,
): string | null {
  if (!category) return null;
  const found = categories.find(
    (c) =>
      c.slug === category ||
      c.name.toLowerCase() === category.trim().toLowerCase(),
  );
  if (found) return found.name;
  return getCategoryLabel(category);
}

export function isValidCategory(value: string): boolean {
  return value.trim().length > 0;
}

export function getCategoryBySlug(slug: string): CategoryInfo | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getCategoryLabel(
  category: string | null | undefined,
): string | null {
  if (!category) return null;
  const found = FALLBACK_CATEGORIES.find(
    (c) =>
      c.slug === category ||
      c.name.toLowerCase() === category.trim().toLowerCase(),
  );
  if (found) return found.name;
  if (category === "cau-hoi-interview") return "Câu hỏi interview";
  return category;
}
