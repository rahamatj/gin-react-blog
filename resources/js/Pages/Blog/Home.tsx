import { Head, Link } from "@inertiajs/react";
import { FormEvent, useState } from "react";
import { BlogLayout } from "./components";
import { stories } from "./data";
import { StoryCard } from "./StoryCard";

export default function Home() {
  const [subscribed, setSubscribed] = useState(false);

  function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubscribed(true);
  }

  return (
    <BlogLayout active="journal">
      <Head title="Northstar — A Journal for Curious Minds" />
      <section className="site-container grid gap-10 py-16 lg:grid-cols-[1.15fr_.85fr] lg:items-end lg:py-24">
        <div>
          <p className="eyebrow">Independent journal · Issue 08</p>
          <h1 className="mt-5 max-w-4xl text-5xl leading-[0.94] tracking-tight sm:text-7xl lg:text-8xl">
            Ideas for a more considered life.
          </h1>
        </div>
        <div className="border-l border-ink/20 pl-6 lg:mb-2">
          <p className="max-w-md text-lg leading-8 text-ink/70">
            Stories about creative work, thoughtful spaces, and the quiet choices
            that shape how we live.
          </p>
          <a href="#latest" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-moss hover:text-clay">
            Explore the latest <span aria-hidden="true">↓</span>
          </a>
        </div>
      </section>

      <section className="site-container pb-20" aria-labelledby="featured-heading">
        <article className="group grid overflow-hidden rounded-[2rem] bg-ink text-white shadow-soft lg:grid-cols-[1.15fr_.85fr]">
          <img
            src="https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=1400&q=85"
            alt="Sunlit room with a wooden desk and leafy plants"
            width="1400"
            height="933"
            className="h-72 w-full object-cover sm:h-[28rem] lg:h-full"
            fetchPriority="high"
          />
          <div className="flex flex-col justify-between p-8 sm:p-12 lg:p-14">
            <div>
              <p className="eyebrow text-[#e9a183]">Field Notes · Design</p>
              <h2 id="featured-heading" className="mt-5 text-4xl leading-tight sm:text-5xl">
                The rooms that help us think more clearly
              </h2>
              <p className="mt-6 max-w-lg leading-7 text-white/70">
                A practical look at light, texture, and the small rituals that turn
                a workspace into a place of focus.
              </p>
            </div>
            <div className="mt-10 flex items-center justify-between gap-4 border-t border-white/15 pt-6">
              <span className="text-sm text-white/60">8 min read</span>
              <Link href="/article" className="rounded-full bg-white px-5 py-3 text-sm font-bold text-ink transition-colors hover:bg-sage">
                Read story <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </article>
      </section>

      <section id="latest" className="bg-white py-20" aria-labelledby="latest-heading">
        <div className="site-container">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="eyebrow">From the journal</p>
              <h2 id="latest-heading" className="mt-3 text-4xl sm:text-5xl">Latest stories</h2>
            </div>
            <Link href="/stories" className="hidden text-sm font-bold text-moss hover:text-clay sm:inline">
              View all stories →
            </Link>
          </div>
          <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {stories.slice(1, 4).map((story) => <StoryCard key={story.title} story={story} />)}
          </div>
          <Link href="/stories" className="button-secondary mt-10 sm:hidden">View all stories</Link>
        </div>
      </section>

      <section className="site-container py-20" aria-labelledby="newsletter-heading">
        <div className="rounded-[2rem] bg-sage px-7 py-12 sm:px-12 lg:flex lg:items-center lg:justify-between lg:gap-16 lg:px-16">
          <div>
            <p className="eyebrow">A letter from Northstar</p>
            <h2 id="newsletter-heading" className="mt-3 text-4xl sm:text-5xl">
              One thoughtful story, every Sunday.
            </h2>
          </div>
          <form onSubmit={subscribe} className="mt-8 lg:mt-0 lg:w-full lg:max-w-md">
            <label htmlFor="email" className="text-sm font-bold">Email address</label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" className="field mt-0 min-w-0 flex-1" />
              <button type="submit" className="button-primary shrink-0">Subscribe</button>
            </div>
            <p className="mt-3 text-xs text-ink/55" role="status">
              {subscribed ? "Thank you — your first letter is on its way." : "No noise. No tracking. Unsubscribe anytime."}
            </p>
          </form>
        </div>
      </section>
    </BlogLayout>
  );
}
