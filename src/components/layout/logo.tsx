import Link from "next/link";

import { cn } from "@/lib/utils";

/**
 * Bechedaw wordmark (provisional mark — replace the glyph block when the
 * approved Stitch/brand logo asset is supplied; see UI_GUIDELINES §2).
 * `onDark` switches the wordmark colour for the footer/dark surfaces.
 */
function Logo({
  href = "/",
  onDark = false,
  className,
}: {
  href?: string;
  onDark?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-label="Bechedaw.com — home"
      className={cn(
        "inline-flex items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-lg font-extrabold text-primary-foreground shadow-sm"
      >
        B
      </span>
      <span
        className={cn(
          "text-base font-extrabold tracking-tight sm:text-lg",
          onDark ? "text-white" : "text-foreground",
        )}
      >
        Bechedaw<span className="text-primary">.com</span>
      </span>
    </Link>
  );
}

export { Logo };
