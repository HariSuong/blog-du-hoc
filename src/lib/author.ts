export const SITE_AUTHOR = {
  name: "QA Engineer",
  /** Email dùng để đánh dấu bình luận / trả lời của tác giả trên trang công khai. */
  email: "admin@support.com",
  bio: "Blog chia sẻ kiến thức chuyên ngành IT & Software Testing — từ câu hỏi phỏng vấn QA/QC, AI Testing, Automation Test đến kiểm thử API, Database và Performance thực chiến.",
  /** Ảnh chân dung hero / contact */
  avatarUrl: "/images/hero-banner.png",
  initials: "QA",
  heroTitle: "IT & Testing",
  heroQuote:
    "Chất lượng phần mềm không đến từ sự ngẫu nhiên — nó được xây dựng từ tư duy kiểm thử sắc bén và nền tảng kỹ thuật vững chắc.",
  heroIntro:
    "QA Engineer là blog chia sẻ kiến thức chuyên sâu về Software Testing, câu hỏi phỏng vấn QA/QC, AI Testing, Automation Test, API, Database và Performance dành cho cộng đồng Tester & Engineer.",
  socials: {
    email: "",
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
