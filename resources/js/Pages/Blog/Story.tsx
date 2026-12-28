import { Head, Link } from "@inertiajs/react";
import { formatDate } from "../../formatDateTime";
import { BlogLayout } from "./components";

type StoryProps = {
  blog: {
    title: string;
    subtitle: string;
    category: string;
    image: string;
    content: string;
    created_at: string;
  };
};

export default function Story({ blog }: StoryProps) {
  return (
    <BlogLayout active="journal">
      <Head title={`${blog.title} — Northstar`} />
      <article>
        <header className="site-container max-w-5xl py-16 text-center sm:py-24">
          {blog.category && <p className="eyebrow">{blog.category}</p>}
          <h1 className="mx-auto mt-5 break-words text-5xl leading-[0.98] tracking-tight sm:text-7xl">
            {blog.title}
          </h1>
          <p className="mx-auto mt-7 max-w-2xl break-words text-xl leading-8 text-ink/65">
            {blog.subtitle}
          </p>
          <p className="mt-8 text-sm text-ink/55">{formatDate(blog.created_at)}</p>
        </header>
        <div className="site-container">
          <img
            src={blog.image}
            alt=""
            width="1600"
            height="1067"
            fetchPriority="high"
            className="h-[22rem] w-full rounded-[2rem] object-cover sm:h-[34rem] lg:h-[40rem]"
          />
        </div>
        <div className="site-container py-16 lg:py-24">
          {/* The server sanitizes this HTML before sending it. */}
          <div className="story-content" dangerouslySetInnerHTML={{ __html: blog.content }} />
          <p className="story-back">
            <Link href="/" className="text-sm font-bold text-moss hover:text-clay">
              ← Back to the journal
            </Link>
          </p>
        </div>
      </article>
    </BlogLayout>
  );
}
