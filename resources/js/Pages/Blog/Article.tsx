import { Head, Link } from "@inertiajs/react";
import { BlogLayout } from "./components";

export default function Article() {
  return (
    <BlogLayout active="journal">
      <Head title="The Rooms That Help Us Think More Clearly — Northstar" />
      <article>
        <header className="site-container max-w-5xl py-16 text-center sm:py-24">
          <p className="eyebrow">Field Notes · Design</p>
          <h1 className="mx-auto mt-5 text-5xl leading-[0.98] tracking-tight sm:text-7xl">
            The rooms that help us think more clearly
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-xl leading-8 text-ink/65">
            A practical look at light, texture, and the small rituals that turn a
            workspace into a place of focus.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-3 text-sm text-ink/55">
            <span>By <Link href="/about" className="font-bold text-ink hover:text-clay">Mara Ellis</Link></span>
            <span aria-hidden="true">·</span>
            <time dateTime="2026-06-18">June 18, 2026</time>
            <span aria-hidden="true">·</span>
            <span>8 min read</span>
          </div>
        </header>
        <figure className="site-container">
          <img src="https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=1600&q=90" alt="Bright home workspace with wood furniture and abundant plants" width="1600" height="1067" fetchPriority="high" className="h-[22rem] w-full rounded-[2rem] object-cover sm:h-[34rem] lg:h-[40rem]" />
          <figcaption className="mt-3 text-center text-xs text-ink/50">
            A room designed around natural light and unhurried routines.
          </figcaption>
        </figure>
        <div className="site-container grid gap-12 py-16 lg:grid-cols-[220px_minmax(0,680px)_1fr] lg:py-24">
          <aside className="lg:sticky lg:top-8 lg:self-start">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink/45">In this story</p>
            <ol className="mt-4 space-y-3 text-sm text-ink/65">
              <li><a href="#light" className="hover:text-clay">Begin with light</a></li>
              <li><a href="#texture" className="hover:text-clay">Let texture soften</a></li>
              <li><a href="#ritual" className="hover:text-clay">Build a ritual</a></li>
            </ol>
          </aside>
          <div className="prose prose-lg max-w-none text-[1.08rem] leading-8 text-ink/75">
            <p className="first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-ink">
              A room changes the way a mind moves. Not because it needs to be beautiful
              in a magazine sense, but because it can make a quiet promise: here, the
              noise can settle.
            </p>
            <p>For years, I treated my desk as a place to store unfinished things. The result was predictable. Every project began with a negotiation between my attention and a pile of evidence that I had not finished yesterday.</p>
            <h2 id="light" className="scroll-mt-8 mt-14 text-4xl text-ink">Begin with light</h2>
            <p>Before buying furniture or rearranging shelves, notice the light. Where does it arrive in the morning? Which corner becomes warm in the afternoon? A useful room is often less about a perfect arrangement than about making the most of what already exists.</p>
            <blockquote className="my-10 border-l-4 border-clay pl-7 font-serif text-3xl leading-snug text-ink">
              “The best spaces do not demand attention. They quietly make room for it.”
            </blockquote>
            <p>Move the desk toward the window if you can. Keep the brightest surface clear. If daylight is scarce, choose a lamp with a warm, focused beam rather than flooding the whole room with overhead light.</p>
            <h2 id="texture" className="scroll-mt-8 mt-14 text-4xl text-ink">Let texture soften the edges</h2>
            <p>We respond to texture before we can name it. Linen, timber, wool, and paper bring a tactile calm that glossy surfaces rarely offer. They also age in a way that makes a room feel lived in rather than staged.</p>
            <p>Choose fewer materials and let each one have a clear role. A wooden tray can hold the tools you reach for. A simple cloth can mark the edge of your desk. The goal is not decoration; it is orientation.</p>
            <h2 id="ritual" className="scroll-mt-8 mt-14 text-4xl text-ink">Build one small ritual</h2>
            <p>The room is only part of the story. A repeatable opening gesture gives the mind a cue: open the notebook, make the tea, clear the desk, begin. Keep it simple enough that you can do it on the least inspired day.</p>
            <p>Clarity rarely arrives all at once. It grows from a place that helps us return—and from the gentle consistency of returning there.</p>
          </div>
          <aside className="border-t border-ink/15 pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-ink/45">Share</p>
            <div className="mt-4 flex gap-4 text-sm font-bold lg:flex-col">
              <a href="#copy" className="hover:text-clay">Copy link</a>
              <a href="#email" className="hover:text-clay">Email</a>
              <a href="#pinterest" className="hover:text-clay">Pinterest</a>
            </div>
          </aside>
        </div>
      </article>
      <section className="border-y border-ink/10 bg-white py-16" aria-labelledby="related-heading">
        <div className="site-container">
          <p className="eyebrow">Keep reading</p>
          <h2 id="related-heading" className="mt-3 text-4xl">More from the journal</h2>
          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <RelatedStory title="The notebook as a place to wander" category="Creative Practice" image="https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=600&q=85" />
            <RelatedStory title="A slower way to move through the day" category="Wellbeing" image="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=85" />
          </div>
        </div>
      </section>
    </BlogLayout>
  );
}

function RelatedStory({ title, category, image }: { title: string; category: string; image: string }) {
  return (
    <article className="grid gap-5 sm:grid-cols-[180px_1fr]">
      <img src={image} alt="" width="600" height="400" loading="lazy" className="h-44 w-full rounded-xl object-cover sm:h-full" />
      <div>
        <p className="eyebrow">{category}</p>
        <h3 className="mt-2 text-2xl"><Link href="/article" className="hover:text-clay">{title}</Link></h3>
        <p className="mt-3 text-sm text-ink/55">Read story</p>
      </div>
    </article>
  );
}
