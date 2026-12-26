import { Link } from "@inertiajs/react";
import type { ReactNode } from "react";

type BlogLayoutProps = {
  active?: "journal" | "stories" | "about" | "contact";
  children: ReactNode;
};

const navItems = [
  { label: "Journal", href: "/", page: "journal" },
  { label: "Stories", href: "/stories", page: "stories" },
  { label: "About", href: "/about", page: "about" },
  { label: "Contact", href: "/contact", page: "contact" },
] as const;

export function Logo() {
  return (
    <Link
      href="/"
      className="font-serif text-2xl font-bold tracking-tight"
      aria-label="Northstar home"
    >
      Northstar<span className="text-clay">.</span>
    </Link>
  );
}

export function BlogLayout({ active, children }: BlogLayoutProps) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-3"
      >
        Skip to content
      </a>
      <header className="border-b border-ink/10">
        <div className="site-container flex min-h-20 items-center justify-between gap-6">
          <Logo />
          <nav
            aria-label="Primary navigation"
            className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2 sm:gap-x-8"
          >
            {navItems.map((item) => (
              <Link
                key={item.page}
                href={item.href}
                className={`nav-link ${active === item.page ? "text-clay" : ""}`}
                aria-current={active === item.page ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="border-t border-ink/10">
        <div className="site-container grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Logo />
            <p className="mt-4 max-w-sm leading-7 text-ink/60">
              A small independent journal for curious people who care about how
              things are made—and how life is lived.
            </p>
          </div>
          <div>
            <h2 className="text-sm font-bold">Explore</h2>
            <div className="mt-4 flex flex-col gap-3 text-sm text-ink/60">
              <Link href="/stories" className="hover:text-clay">Stories</Link>
              <Link href="/about" className="hover:text-clay">About</Link>
              <Link href="/contact" className="hover:text-clay">Contact</Link>
            </div>
          </div>
          <div>
            <h2 className="text-sm font-bold">Follow</h2>
            <div className="mt-4 flex flex-col gap-3 text-sm text-ink/60">
              <a href="#instagram" className="hover:text-clay">Instagram</a>
              <a href="#pinterest" className="hover:text-clay">Pinterest</a>
              <a href="#rss" className="hover:text-clay">RSS feed</a>
            </div>
          </div>
        </div>
        <div className="site-container border-t border-ink/10 py-6 text-xs text-ink/45">
          © 2026 Northstar Journal. Made with care.
        </div>
      </footer>
    </>
  );
}
