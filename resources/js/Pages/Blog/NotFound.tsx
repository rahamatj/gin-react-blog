import { Head, Link } from "@inertiajs/react";
import { BlogLayout } from "./components";

export default function NotFound() {
  return (
    <BlogLayout active="journal">
      <Head title="Page Not Found — Northstar" />
      <section className="site-container grid min-h-[calc(100vh-10rem)] place-items-center py-16 text-center">
        <div className="max-w-2xl">
          <p className="font-serif text-8xl text-clay sm:text-9xl" aria-hidden="true">404</p>
          <p className="eyebrow mt-8">Lost in the margins</p>
          <h1 className="mt-4 text-4xl sm:text-6xl">This page has wandered off.</h1>
          <p className="mx-auto mt-6 max-w-lg text-lg leading-8 text-ink/65">
            The story you’re looking for may have moved, or the address may be incomplete.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/" className="button-primary">Back to the journal</Link>
            <Link href="/stories" className="button-secondary">Browse all stories</Link>
          </div>
        </div>
      </section>
    </BlogLayout>
  );
}
