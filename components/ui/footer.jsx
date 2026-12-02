import Link from "next/link";
import { Sprout } from "lucide-react";

const FOOTER_LINKS = [
  { href: "/overview", label: "Live Mandis" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/trends", label: "Trends" },
  { href: "/insights", label: "Insights" },
  { href: "/auth", label: "Login" },
];

export function Footer() {
  return (
    <footer className="bg-forest-green text-on-forest-green border-t border-dark-outline-variant/60 mt-auto">
      <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-gutter-xl grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-center">
        <div className="md:col-span-5 flex flex-col gap-gutter-xs">
          <Link href="/" className="inline-flex items-center gap-gutter-sm w-fit">
            <span className="w-8 h-8 rounded-lg bg-harvest-gold text-on-harvest-gold flex items-center justify-center">
              <Sprout className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-headline text-title-lg text-on-forest-green">
              Krishi Mandi
            </span>
          </Link>
          <p className="font-body text-body-md text-dark-on-surface-variant">
            Empowering Indian farmers with transparent mandi prices and AI-backed selling decisions.
          </p>
        </div>

        <nav
          className="md:col-span-4 flex flex-wrap gap-gutter-lg font-label text-label-lg text-dark-on-surface-variant"
          aria-label="Footer Navigation"
        >
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hover:text-harvest-gold transition-colors duration-state-change ease-state-change"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="md:col-span-3 md:text-right">
          <p className="font-label text-label-sm text-harvest-gold tabular-nums">
            Kisan Helpline: 1800-180-1551
          </p>
          <p className="font-label text-label-sm text-dark-on-surface-variant mt-1">
            © 2026 Krishi Mandi India
          </p>
        </div>
      </div>
    </footer>
  );
}
