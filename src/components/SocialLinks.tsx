import { FaFacebookF, FaInstagram } from "react-icons/fa6";
import { socialLinks } from "@/lib/site";

const icons = {
  Instagram: FaInstagram,
  Facebook: FaFacebookF,
};

type SocialLinksProps = {
  className?: string;
  iconClassName?: string;
};

export function SocialLinks({ className = "", iconClassName = "" }: SocialLinksProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {socialLinks.map((link) => {
        const Icon = icons[link.label as keyof typeof icons];

        return (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open Mr Sparkle on ${link.label}`}
            title={link.label}
            className={`group flex h-11 w-11 items-center justify-center rounded-full border border-cyan-100 bg-white/85 text-sky-900 shadow-sm shadow-sky-950/10 transition duration-300 hover:-translate-y-1 hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-700 hover:shadow-xl hover:shadow-cyan-300/35 focus:outline-none focus:ring-4 focus:ring-cyan-200 ${iconClassName}`}
          >
            <Icon
              aria-hidden="true"
              className="h-5 w-5 transition duration-300 group-hover:scale-110"
            />
          </a>
        );
      })}
    </div>
  );
}
