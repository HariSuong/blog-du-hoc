export type Post = {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  excerpt: string | null;
  content: string;
  cover_image_url: string | null;
  created_at: string;
  updated_at: string;
};

export type PostListItem = Pick<
  Post,
  "id" | "title" | "slug" | "category" | "excerpt" | "cover_image_url" | "created_at"
> & {
  content?: string | null;
};
