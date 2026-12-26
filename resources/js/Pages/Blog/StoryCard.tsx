import { Link } from "@inertiajs/react";
import type { Story } from "./data";

export function StoryCard({ story }: { story: Story }) {
  return (
    <article className="card-link">
      <Link href="/article" className="block overflow-hidden rounded-2xl">
        <img
          src={story.image}
          alt={story.alt}
          width="900"
          height="600"
          loading="lazy"
          className="aspect-[3/2] w-full object-cover"
        />
      </Link>
      <p className="eyebrow mt-5">{story.category}</p>
      <h2 className="mt-2 text-2xl leading-snug">
        <Link href="/article" className="hover:text-clay">{story.title}</Link>
      </h2>
      <p className="mt-3 line-clamp-2 leading-7 text-ink/65">
        {story.description}
      </p>
      <p className="mt-5 text-sm text-ink/50">
        {story.date} · {story.minutes} min
      </p>
    </article>
  );
}
