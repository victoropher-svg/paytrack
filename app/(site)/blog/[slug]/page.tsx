import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TransitionLink } from "@/components/transitions/transition-link";
import { Photo } from "@/components/ui/photo";
import { getPost, getPosts } from "@/lib/content";
import { longDate } from "@/lib/format";

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { type: "article", publishedTime: post.publishedAt },
  };
}

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="mt-5">{children}</p>,
    h2: ({ children }) => (
      <h2 className="mt-12 text-[clamp(26px,3vw,34px)] leading-tight font-bold tracking-[-0.035em] text-ink">
        {children}
      </h2>
    ),
    h3: ({ children }) => <h3 className="mt-9 text-xl font-bold tracking-[-0.02em] text-ink">{children}</h3>,
    blockquote: ({ children }) => (
      <blockquote className="display my-12 text-[clamp(26px,3.4vw,40px)] leading-[1.12] text-ink">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="mt-5 list-disc space-y-2 pl-5 marker:text-brand">{children}</ul>,
    number: ({ children }) => <ol className="mt-5 list-decimal space-y-2 pl-5 marker:text-brand">{children}</ol>,
  },
  marks: {
    link: ({ value, children }) => (
      <a href={value?.href} className="text-brand underline underline-offset-4">
        {children}
      </a>
    ),
  },
};

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const post = await getPost((await params).slug);
  if (!post) notFound();

  return (
    <article className="wrap pt-14">
      <div className="mx-auto max-w-[760px]">
        <TransitionLink href="/blog" className="text-[15px] font-semibold text-brand">
          <span aria-hidden="true">← </span>All posts
        </TransitionLink>
        <p className="eyebrow mt-10">{post.category}</p>
        <h1 className="display mt-4 text-[clamp(38px,5.4vw,68px)]">{post.title}</h1>
        <time dateTime={post.publishedAt} className="mt-5 block text-mute">
          {longDate(post.publishedAt)}
        </time>
      </div>
      {post.image && (
        <Photo
          image={post.image}
          sizes="(max-width: 1100px) 100vw, 1000px"
          preload
          className="mx-auto mt-10 h-[clamp(280px,44vw,520px)] w-full max-w-[1000px] rounded-[32px] object-cover"
        />
      )}
      <div className="mx-auto mt-10 max-w-[660px] text-lg leading-[1.7] text-ink-2">
        <PortableText value={post.body} components={components} />
      </div>
    </article>
  );
}
