import Image from "next/image";
import { CreditCard, Recycle, ShieldCheck } from "lucide-react";

import { Logo } from "@/components/layout/logo";

/**
 * Auth split-screen brand panel (desktop): logo, headline, product
 * collage and trust points. Shared by Login and Register so both
 * screens look identical. Content is vertically centered as one group
 * (no large empty gap under the logo). Hidden below lg (mobile uses
 * the centered logo + bottom collage pattern instead).
 */
function AuthBrandPanel({ headingId }: { headingId: string }) {
  return (
    <section
      aria-labelledby={headingId}
      className="relative hidden flex-col overflow-hidden bg-primary-soft/50 px-5 pt-6 pb-0 sm:px-10 lg:flex lg:px-14 lg:pt-10"
    >
      {/* Soft decorative circles filling the panel field */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-28 size-80 rounded-full bg-primary/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 size-72 rounded-full bg-highlight/10"
      />

      <div className="relative">
        <Logo />
      </div>

      <div className="relative flex flex-1 flex-col justify-center py-8">
        <div className="max-w-md">
          <h1
            id={headingId}
            className="text-3xl font-extrabold tracking-tight text-foreground text-balance sm:text-4xl xl:text-5xl"
          >
            Buy &amp; Sell Pre-Owned Items with{" "}
            <span className="relative inline-block whitespace-nowrap text-primary">
              Confidence
              <svg
                aria-hidden="true"
                viewBox="0 0 220 12"
                preserveAspectRatio="none"
                className="absolute -bottom-2 left-0 h-2.5 w-full text-highlight"
              >
                <path
                  d="M3 9C60 3 160 3 217 8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            A trusted community marketplace to find great deals and give items
            a second life.
          </p>
        </div>

        <div
          aria-hidden="true"
          className="relative mt-6 h-44 overflow-hidden sm:h-52 lg:mt-8 lg:h-60"
        >
          <Image
            src="/images/auth_screen.png"
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-contain drop-shadow-xl"
          />
        </div>

        <ul className="flex flex-wrap items-center gap-x-3 gap-y-2 py-4 text-sm font-medium whitespace-nowrap text-foreground xl:gap-x-5">
          <li className="flex items-center gap-1.5">
            <ShieldCheck className="size-4.5 shrink-0 text-primary" aria-hidden="true" />
            Verified Users
          </li>
          <li className="flex items-center gap-1.5">
            <CreditCard className="size-4.5 shrink-0 text-primary" aria-hidden="true" />
            Secure Payments
          </li>
          <li className="flex items-center gap-1.5">
            <Recycle className="size-4.5 shrink-0 text-primary" aria-hidden="true" />
            Sustainable Choice
          </li>
        </ul>
      </div>
    </section>
  );
}

export { AuthBrandPanel };
