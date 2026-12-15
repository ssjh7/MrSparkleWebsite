import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { SocialLinks } from "@/components/SocialLinks";
import { navItems, site } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/70 bg-white/85 shadow-sm shadow-sky-950/5 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-4 sm:px-8">
        <Link href="/" className="group flex shrink-0 items-center gap-3" aria-label="Home">
          <BrandLogo
            className="h-14 w-14 rounded-xl transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-lg group-hover:shadow-cyan-200/40"
            sizes="56px"
            priority
          />
          <span className="leading-tight">
            <span className="block text-sm font-black uppercase tracking-[0.18em] text-sky-950">
              Mr Sparkle
            </span>
            <span className="block text-xs font-semibold text-slate-500">
              Swimming Pool Services
            </span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-1 rounded-full border border-slate-200 bg-white/70 p-1 text-sm font-semibold text-slate-600 shadow-sm 2xl:flex"
          aria-label="Main navigation"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-full px-3 py-2 transition hover:bg-cyan-50 hover:text-sky-800"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-3 sm:flex">
          <SocialLinks />
          <a
            href={site.phoneHref}
            className="rounded-full bg-sky-950 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-sky-950/20 transition hover:-translate-y-0.5 hover:bg-sky-800"
          >
            Call {site.phoneDisplay}
          </a>
        </div>
      </div>
      <nav
        className="flex gap-2 overflow-x-auto border-t border-slate-100 px-5 py-3 text-xs font-bold text-slate-600 sm:px-8 2xl:hidden"
        aria-label="Mobile navigation"
      >
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-2 hover:border-cyan-200 hover:text-sky-800"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
