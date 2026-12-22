import type { Metadata } from "next";
import { TransitionLink } from "@/components/transitions/transition-link";
import { Photo } from "@/components/ui/photo";
import { getPosts } from "@/lib/content";
import { longDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Blog",
  description: "Short reads on spending, saving and getting paid in more than one currency.",
};

export default async function BlogPage() {
  const posts = await getPosts();

  return (
    <div className="wrap pt-20">
      <h1 className="display max-w-[900px] text-[clamp(40px,6vw,84px)]">Money, minus the guessing.</h1>
      <p className="mt-5 max-w-[520px] text-lg leading-[1.55] text-ink-2">
        Short reads on spending, saving and getting paid in more than one currency.
      </p>

      {posts.length === 0 && <p className="mt-14 text-mute">Nothing published yet.</p>}

      <ul className="mt-14 grid gap-3.5 min-[901px]:grid-cols-2">
        {posts.map((post, index) => (
          <li key={post.slug} data-reveal className="first:min-[901px]:col-span-2">
            <article
              className={`lift group relative grid h-full overflow-hidden rounded-[32px] border border-line bg-surface ${
                index === 0 ? "min-[901px]:grid-cols-2" : "grid-rows-[auto_1fr]"
              }`}
            >
              {post.image && (
                <Photo
                  image={post.image}
                  sizes="(max-width: 900px) 100vw, 680px"
                  loading={index === 0 ? "eager" : "lazy"}
                  className={`w-full object-cover ${index === 0 ? "h-72 min-[901px]:h-[440px]" : "h-72"}`}
                />
              )}
              <div className="flex flex-col justify-end p-[clamp(24px,3vw,40px)]">
                <p className="eyebrow">{post.category}</p>
                <h2
                  className={`display mt-3 leading-[1.06] ${index === 0 ? "text-[clamp(30px,3.6vw,50px)]" : "text-[clamp(26px,2.4vw,34px)]"}`}
                >
                  {/* The link covers the card; its name stays just the title. */}
                  <TransitionLink href={`/blog/${post.slug}`} className="after:absolute after:inset-0">
                    {post.title}
                  </TransitionLink>
                </h2>
                <p className="mt-3 max-w-[480px] leading-[1.55] text-ink-2">{post.excerpt}</p>
                <time dateTime={post.publishedAt} className="mt-5 text-sm text-mute">
                  {longDate(post.publishedAt)}
                </time>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
