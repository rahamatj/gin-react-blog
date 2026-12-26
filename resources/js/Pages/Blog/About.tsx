import { Head, Link } from "@inertiajs/react";
import { BlogLayout } from "./components";

const beliefs = [
  ["01", "Observe closely", "The most interesting ideas often begin with an ordinary detail noticed at the right moment."],
  ["02", "Choose carefully", "We favor depth over volume, curiosity over certainty, and lasting work over passing noise."],
  ["03", "Stay generous", "We make space for unfamiliar voices, practical wisdom, and ideas that invite conversation."],
  ["04", "Make it useful", "Every story should leave you with something to notice, try, question, or carry into your day."],
] as const;

const team = [
  ["Mara Ellis", "Editor & Founder", "Writer, researcher, and devoted observer of spaces that encourage good work.", "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=700&q=85"],
  ["Theo Kim", "Design Editor", "Designer and archivist interested in useful objects and the stories they carry.", "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=700&q=85"],
  ["Lena Ortiz", "Culture Writer", "Essayist exploring creative communities, rituals, and the texture of daily life.", "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=700&q=85"],
] as const;

export default function About() {
  return (
    <BlogLayout active="about">
      <Head title="About — Northstar" />
      <section className="site-container grid gap-10 py-16 lg:grid-cols-[1fr_.9fr] lg:items-center lg:py-24">
        <div>
          <p className="eyebrow">About Northstar</p>
          <h1 className="mt-5 text-5xl leading-[0.96] sm:text-7xl">A journal for people who pay attention.</h1>
          <p className="mt-7 max-w-xl text-xl leading-8 text-ink/65">
            We publish thoughtful stories about design, culture, creative work,
            and the everyday choices that shape a meaningful life.
          </p>
        </div>
        <img src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1100&q=85" alt="Warm, sunlit studio with shared tables and plants" width="1100" height="733" fetchPriority="high" className="h-[24rem] w-full rounded-[2rem] object-cover sm:h-[32rem]" />
      </section>
      <section className="bg-white py-20" aria-labelledby="belief-heading">
        <div className="site-container grid gap-12 lg:grid-cols-[.75fr_1.25fr]">
          <div>
            <p className="eyebrow">What we believe</p>
            <h2 id="belief-heading" className="mt-4 text-4xl sm:text-5xl">Good stories make room for another point of view.</h2>
          </div>
          <div className="grid gap-8 sm:grid-cols-2">
            {beliefs.map(([number, title, copy]) => (
              <article key={number}>
                <span className="font-serif text-5xl text-clay">{number}</span>
                <h3 className="mt-4 text-2xl">{title}</h3>
                <p className="mt-3 leading-7 text-ink/65">{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="site-container py-20" aria-labelledby="team-heading">
        <div className="max-w-2xl">
          <p className="eyebrow">The people behind it</p>
          <h2 id="team-heading" className="mt-4 text-4xl sm:text-5xl">Small team, wide-open curiosity.</h2>
        </div>
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {team.map(([name, role, copy, image]) => (
            <article key={name}>
              <img src={image} alt={`Portrait of ${name}`} width="700" height="800" loading="lazy" className="aspect-[7/8] w-full rounded-2xl object-cover" />
              <h3 className="mt-5 text-2xl">{name}</h3>
              <p className="mt-1 text-sm font-bold text-clay">{role}</p>
              <p className="mt-3 leading-7 text-ink/65">{copy}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="site-container pb-20">
        <div className="rounded-[2rem] bg-ink px-8 py-14 text-white sm:px-14">
          <p className="eyebrow text-[#e9a183]">Write with us</p>
          <h2 className="mt-4 max-w-3xl text-4xl sm:text-5xl">Have a story that deserves more attention?</h2>
          <p className="mt-5 max-w-xl leading-7 text-white/65">We welcome pitches from thoughtful writers, makers, and researchers.</p>
          <Link href="/contact" className="button-primary mt-8 bg-white text-ink hover:bg-sage">Send a pitch</Link>
        </div>
      </section>
    </BlogLayout>
  );
}
