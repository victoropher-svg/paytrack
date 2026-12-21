export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const navLinks = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how" },
  { label: "Who it's for", href: "/#who" },
  { label: "Security", href: "/#security" },
  { label: "FAQ", href: "/#faq" },
  { label: "Blog", href: "/blog" },
];
