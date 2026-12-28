import { Link } from "@inertiajs/react";
import { formatDate } from "../../formatDateTime";

export type StorySummary = {
  id: number;
  title: string;
  subtitle: string;
  category: string;
  image: string;
  created_at: string;
};

export function StoryCard({ story }: { story: StorySummary }) {
  const href = `/blog/${story.id}`;

  return (
    <article className="card-link min-w-0">
      <Link href={href} className="block overflow-hidden rounded-2xl" tabIndex={-1} aria-hidden="true">
        <img
          src={story.image}
          alt=""
          width="900"
          height="600"
          loading="lazy"
          className="aspect-[3/2] w-full object-cover"
        />
      </Link>
      {story.category && <p className="eyebrow mt-5">{story.category}</p>}
      <h2 className="mt-2 break-words text-2xl leading-snug">
        <Link href={href} className="hover:text-clay">{story.title}</Link>
      </h2>
      <p className="mt-3 line-clamp-2 break-words leading-7 text-ink/65">
        {story.subtitle}
      </p>
      <p className="mt-5 text-sm text-ink/50">{formatDate(story.created_at)}</p>
    </article>
  );
}
