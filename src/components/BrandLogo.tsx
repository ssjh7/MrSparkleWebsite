import Image from "next/image";
import { site } from "@/lib/site";

type BrandLogoProps = {
  className?: string;
  imageClassName?: string;
  priority?: boolean;
  sizes?: string;
};

export function BrandLogo({
  className = "",
  imageClassName = "",
  priority = false,
  sizes = "160px",
}: BrandLogoProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-sky-100 ${className}`}
    >
      <Image
        src="/brand/mr-sparkle-logo.webp"
        alt={`${site.name} logo`}
        fill
        priority={priority}
        sizes={sizes}
        className={`object-contain p-2 ${imageClassName}`}
      />
    </div>
  );
}
