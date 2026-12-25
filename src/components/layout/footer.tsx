import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Container } from "@/components/layout/container";
import { Logo } from "@/components/layout/logo";
import { NewsletterForm } from "@/components/layout/newsletter-form";

/** X (formerly Twitter) logo — the new X mark, not the old bird (LAY-004). */
function XLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

/**
 * Brand icons drawn inline (lucide-react no longer ships brand glyphs).
 * Stroke style matches the former lucide/feather brand icons.
 */
function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </svg>
  );
}

const exploreLinks = [
  { label: "Browse Listings", href: "/browse" },
  { label: "Categories", href: "/categories" },
  { label: "Start Selling", href: "/register" },
];

const companyLinks = [
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Terms", href: "/terms" },
];

const socials = [
  { label: "Bechedaw.com on X", href: "#", Icon: XLogo },
  { label: "Bechedaw.com on Facebook", href: "#", Icon: FacebookIcon },
  { label: "Bechedaw.com on Instagram", href: "#", Icon: InstagramIcon },
  { label: "Bechedaw.com on YouTube", href: "#", Icon: YoutubeIcon },
];

const footerLinkClass =
  "text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:rounded-sm";

/**
 * Site footer (LAY-004), built with shadcn/ui (Separator + Button + Input
 * via NewsletterForm): brand + description, quick links, company links,
 * contact information, social links (new X logo), UI-only newsletter,
 * copyright. Social/contact destinations are placeholders until the real
 * values are supplied (GAP-036) — swap the hrefs in one place here.
 */
function Footer() {
  // Static year: Next 16 Cache Components forbids Date reads during prerender.
  const year = 2026;

  return (
    <footer className="border-t border-border bg-surface">
      <Container className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            Bechedaw.com is the trusted community marketplace for pre-owned
            goods — verified sellers, moderated listings, and secure payments
            in one place.
          </p>
          <div className="flex gap-2">
            {socials.map(({ label, href, Icon }) => (
              <Button key={label} asChild variant="outline" size="icon">
                <Link href={href} aria-label={label}>
                  <Icon className="size-4" />
                </Link>
              </Button>
            ))}
          </div>
        </div>

        <nav aria-label="Explore" className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground">Explore</h2>
          <ul className="space-y-2.5">
            {exploreLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={footerLinkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-3">
          <nav aria-label="Company" className="space-y-3">
            <h2 className="text-sm font-semibold text-foreground">Company</h2>
            <ul className="space-y-2.5">
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={footerLinkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ul className="space-y-2 pt-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <Mail className="size-4 shrink-0" aria-hidden="true" />
              hello@bechedaw.com
            </li>
            <li className="flex items-center gap-2">
              <Phone className="size-4 shrink-0" aria-hidden="true" />
              +880 1XXX-XXXXXX
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0" aria-hidden="true" />
              Dhaka, Bangladesh
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-foreground">
            Stay in the loop
          </h2>
          <p className="text-sm text-muted-foreground">
            New listings and community finds, once a week.
          </p>
          <NewsletterForm />
        </div>
      </Container>

      <Container>
        <Separator />
      </Container>

      <Container className="flex flex-col items-center justify-between gap-2 py-4 text-center sm:flex-row sm:text-left">
        <p className="text-xs text-muted-foreground">
          © {year} Bechedaw.com — Community Buy &amp; Sell Marketplace. All
          rights reserved.
        </p>
        <p className="hidden text-xs text-muted-foreground sm:block">
          Buy pre-loved. Sell with confidence.
        </p>
      </Container>
    </footer>
  );
}

export { Footer, XLogo };
