import { Head } from "@inertiajs/react";
import { FormEvent, useState } from "react";
import { BlogLayout } from "./components";

export default function Contact() {
  const [sent, setSent] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
  }

  return (
    <BlogLayout active="contact">
      <Head title="Contact — Northstar" />
      <section className="site-container py-16 sm:py-24">
        <div className="max-w-3xl">
          <p className="eyebrow">Start a conversation</p>
          <h1 className="mt-4 text-5xl leading-[0.96] sm:text-7xl">We’d love to hear from you.</h1>
          <p className="mt-6 text-xl leading-8 text-ink/65">
            Send a story pitch, ask a question, or simply say hello. We read every
            note and usually reply within 3 business days.
          </p>
        </div>
      </section>
      <section className="bg-white py-16">
        <div className="site-container grid gap-12 lg:grid-cols-[.7fr_1.3fr]">
          <aside>
            <h2 className="text-2xl">Other ways to reach us</h2>
            <div className="mt-6 space-y-6 text-sm leading-7 text-ink/65">
              <div><h3 className="font-bold text-ink">Editorial pitches</h3><a href="mailto:pitches@northstar.example" className="hover:text-clay">pitches@northstar.example</a></div>
              <div><h3 className="font-bold text-ink">General questions</h3><a href="mailto:hello@northstar.example" className="hover:text-clay">hello@northstar.example</a></div>
              <div><h3 className="font-bold text-ink">Press & partnerships</h3><a href="mailto:studio@northstar.example" className="hover:text-clay">studio@northstar.example</a></div>
            </div>
            <div className="mt-10 border-t border-ink/10 pt-6">
              <h2 className="text-sm font-bold">Response times</h2>
              <p className="mt-2 text-sm leading-7 text-ink/60">We reply Monday–Friday, 9am–5pm. For pitches, please include a short summary and a link to your work.</p>
            </div>
          </aside>
          <form onSubmit={submit} className="rounded-[2rem] bg-paper p-7 sm:p-10">
            <div className="grid gap-6 sm:grid-cols-2">
              <div><label htmlFor="name" className="text-sm font-bold">Name</label><input id="name" name="name" type="text" autoComplete="name" required placeholder="Your name" className="field" /></div>
              <div><label htmlFor="email" className="text-sm font-bold">Email</label><input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" className="field" /></div>
            </div>
            <div className="mt-6"><label htmlFor="topic" className="text-sm font-bold">Topic</label><select id="topic" name="topic" className="field"><option value="pitch">Story pitch</option><option value="question">General question</option><option value="partnership">Partnership</option><option value="other">Other</option></select></div>
            <div className="mt-6"><label htmlFor="message" className="text-sm font-bold">Message</label><textarea id="message" name="message" rows={7} required placeholder="Tell us what’s on your mind…" className="field resize-y" /></div>
            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-xs text-xs leading-5 text-ink/50">By submitting, you agree to our privacy policy. We never share your information.</p>
              <button type="submit" className="button-primary">Send message</button>
            </div>
            {sent && <p className="mt-5 text-sm font-bold text-moss" role="status">Thanks — your message has been received.</p>}
          </form>
        </div>
      </section>
      <section className="site-container py-16">
        <div className="grid gap-8 rounded-[2rem] bg-sage p-8 sm:p-12 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div><p className="eyebrow">For contributors</p><h2 className="mt-3 text-3xl sm:text-4xl">Pitching a story?</h2></div>
          <p className="leading-7 text-ink/65">Tell us what you want to explore, why it matters now, and how you plan to approach it. A 150–300 word summary is plenty. Please include links to two or three relevant examples of your work.</p>
        </div>
      </section>
    </BlogLayout>
  );
}
