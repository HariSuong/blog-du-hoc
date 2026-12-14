export type CategorySlug =
  | "cau-hoi-interview"
  | "ai-testing"
  | "api"
  | "database";

export type CategoryInfo = {
  slug: CategorySlug;
  label: string;
  description: string;
};

export const CATEGORIES: readonly CategoryInfo[] = [
  {
    slug: "cau-hoi-interview",
    label: "Câu hỏi interview",
    description:
      "Tổng hợp câu hỏi phỏng vấn QA/QC, Tester và kinh nghiệm trả lời thực tế.",
  },
  {
    slug: "ai-testing",
    label: "AI Testing",
    description:
      "Ứng dụng AI vào kiểm thử phần mềm, prompt cho QA và tự động hóa thông minh.",
  },
  {
    slug: "api",
    label: "API",
    description:
      "Kiến thức kiểm thử API, Postman, REST/GraphQL, HTTP status và automation API.",
  },
  {
    slug: "database",
    label: "Database",
    description:
      "SQL thực chiến cho Tester, kiểm tra dữ liệu, truy vấn nâng cao và tối ưu.",
  },
] as const;

export function isValidCategory(value: string): value is CategorySlug {
  return CATEGORIES.some((c) => c.slug === value);
}

export function getCategoryBySlug(slug: string): CategoryInfo | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getCategoryLabel(
  category: string | null | undefined,
): string | null {
  if (!category) return null;
  const found = CATEGORIES.find(
    (c) =>
      c.slug === category ||
      c.label.toLowerCase() === category.trim().toLowerCase(),
  );
  return found ? found.label : category;
}
