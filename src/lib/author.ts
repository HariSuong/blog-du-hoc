export const SITE_AUTHOR = {
  name: "Little Journal",
  /** Email dùng để đánh dấu bình luận / trả lời của tác giả trên trang công khai. */
  email: "admin@support.com",
  bio: "Blog chia sẻ kiến thức chuyên ngành IT & Software Testing — từ câu hỏi phỏng vấn QA/QC, AI Testing đến kiểm thử API và Database thực chiến.",
  /** Ảnh chân dung hero / contact — thay bằng ảnh thật khi có. */
  avatarUrl:
    "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=80",
  initials: "LJ",
  heroTitle: "IT & Testing",
  heroQuote:
    "Chất lượng phần mềm không đến từ sự ngẫu nhiên — nó được xây dựng từ tư duy kiểm thử sắc bén và nền tảng kỹ thuật vững chắc.",
  heroIntro:
    "Little Journal là blog chia sẻ kiến thức chuyên sâu về Software Testing, câu hỏi phỏng vấn QA/QC, AI Testing, API và Database dành cho cộng đồng Tester & Engineer.",
  socials: {
    email: "hello@littlejournal.com",
    instagram: "https://instagram.com",
    facebook: "https://facebook.com",
    linkedin: "https://linkedin.com",
  },
};

export function isAuthorComment(comment: {
  author_email?: string | null;
  author_name?: string | null;
}): boolean {
  const email = comment.author_email?.trim().toLowerCase();
  if (email && email === SITE_AUTHOR.email.toLowerCase()) {
    return true;
  }
  return false;
}
