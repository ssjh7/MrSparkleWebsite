import { site } from "@/lib/site";

export function FloatingMessage() {
  return (
    <a
      href={site.emailHref}
      className="fixed bottom-5 right-5 z-50 rounded-full border border-white/70 bg-cyan-400 px-5 py-3 text-sm font-black text-sky-950 shadow-2xl shadow-sky-950/25 transition hover:-translate-y-1 hover:bg-cyan-300"
    >
      Message Mr Sparkle
    </a>
  );
}
