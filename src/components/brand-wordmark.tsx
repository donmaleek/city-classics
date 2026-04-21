import Link from "next/link";
import Image from "next/image";

type BrandWordmarkProps = {
  href?: string;
  className?: string;
  variant?: "navbar" | "footer";
};

const VARIANTS = {
  navbar: { src: "/city-classic-logo-navbar.png", width: 752, height: 418 },
  footer: { src: "/city-classic-logo-trimmed.png", width: 752, height: 824 },
};

export function BrandWordmark({
  href = "/",
  className = "",
  variant = "footer",
}: BrandWordmarkProps) {
  const rootClass = `brand-mark ${className}`.trim();
  const { src, width, height } = VARIANTS[variant];

  const content = (
    <div className="brand-mark-frame">
      <Image
        src={src}
        alt="City Classic Designs"
        width={width}
        height={height}
        priority
        className="brand-mark-image h-full w-full"
      />
      <span className="sr-only">City Classic Designs</span>
    </div>
  );

  if (!href) {
    return (
      <div className={rootClass} aria-label="City Classic Designs">
        {content}
      </div>
    );
  }

  return (
    <Link href={href} className={rootClass} aria-label="City Classic Designs">
      {content}
    </Link>
  );
}
