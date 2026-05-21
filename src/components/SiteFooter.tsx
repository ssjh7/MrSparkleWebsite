import Link from "next/link";
import { SocialLinks } from "@/components/SocialLinks";
import { navItems, site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-sky-100 bg-sky-950 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1.3fr_0.8fr_1fr]">
        <div>
          <div className="mb-4 inline-flex rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-black uppercase tracking-[0.2em] text-cyan-100">
            Mr Sparkle
          </div>
          <p className="max-w-md text-sm leading-7 text-sky-100">
            Premium pool cleaning, maintenance, equipment installs, inspections,
            and troubleshooting across Brisbane and surrounding service areas.
          </p>
          <SocialLinks className="mt-6" iconClassName="border-white/15 bg-white/10 text-white hover:bg-cyan-300 hover:text-sky-950" />
        </div>

        <div>
          <h2 className="mb-4 text-sm font-black uppercase tracking-[0.18em] text-cyan-200">
            Site
          </h2>
          <div className="grid gap-2 text-sm text-sky-100">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="hover:text-white">
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-black uppercase tracking-[0.18em] text-cyan-200">
            Contact
          </h2>
          <div className="grid gap-2 text-sm text-sky-100">
            <a href={site.phoneHref} className="hover:text-white">
              {site.phoneDisplay}
            </a>
            <a href={site.emailHref} className="hover:text-white">
              {site.email}
            </a>
            <span>{site.location}</span>
            <span>ABN {site.abn}</span>
            <span>{site.domain}</span>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-5 text-center text-xs text-sky-200 sm:px-8">
        No residential address is published on this website.
      </div>
    </footer>
  );
}
