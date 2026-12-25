import Link from "next/link";
import { PlusCircle, Tag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";

/** Start-selling CTA banner at the end of the home page. */
function SellCta() {
  return (
    <section aria-labelledby="sell-cta-heading" className="py-12 sm:py-16">
      <Container>
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-secondary p-6 text-on-secondary sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-secondary-container">
              <Tag className="size-3.5" aria-hidden="true" />
              Zero listing fee
            </span>
            <h2
              id="sell-cta-heading"
              className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
            >
              Have unused products sitting at home?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-secondary-container sm:text-base">
              Turn pre-loved electronics, furniture and books into cash while
              helping another family buy smart. Your first listing takes two minutes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild size="lg" variant="highlight">
              <Link href="/register">
                <PlusCircle aria-hidden="true" />
                Start selling free
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-secondary-container text-secondary-container hover:bg-primary hover:text-primary-foreground">
              <Link href="/browse">Browse listings</Link>
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}

export { SellCta };
