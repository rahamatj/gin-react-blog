import { Head } from "@inertiajs/react";
import { useState } from "react";
import { BlogLayout } from "./components";
import { StoryCard, type StorySummary } from "./StoryCard";

const ALL = "All stories";

export default function Stories({ blogs }: { blogs: StorySummary[] }) {
  const [category, setCategory] = useState(ALL);
  const categories = [ALL, ...new Set(blogs.map((blog) => blog.category).filter(Boolean))];
  const visible = category === ALL ? blogs : blogs.filter((blog) => blog.category === category);

  return (
    <BlogLayout active="stories">
      <Head title="All Stories — Northstar" />
      <section className="site-container py-16 sm:py-24">
        <p className="eyebrow">The journal archive</p>
        <h1 className="mt-4 text-5xl sm:text-7xl">Stories worth lingering over.</h1>
        <p className="mt-6 max-w-2xl text-xl leading-8 text-ink/65">
          Essays and field notes for people who want to notice more, make carefully,
          and live with intention.
        </p>
        <nav aria-label="Story categories" className="mt-10 flex flex-wrap gap-3">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
              className={category === item
                ? "rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-white"
                : "rounded-full border border-ink/15 px-5 py-2.5 text-sm font-bold hover:border-ink"}
            >
              {item}
            </button>
          ))}
        </nav>
      </section>
      <section className="bg-white py-16" aria-label="Story archive">
        <div className="site-container grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((story) => <StoryCard key={story.id} story={story} />)}
          {blogs.length === 0 && <p className="text-ink/65">No stories yet. Please check back soon.</p>}
        </div>
      </section>
    </BlogLayout>
  );
}
