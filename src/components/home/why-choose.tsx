import { BadgeCheck, FileCheck2, Lock, Sparkles, Star } from "lucide-react";

import { Container } from "@/components/layout/container";

const benefits = [
  {
    title: "Verified Sellers",
    text: "Seller accounts are reviewed and approved by admins before they can list anything.",
    Icon: BadgeCheck,
  },
  {
    title: "Moderated Listings",
    text: "Every listing starts pending and appears publicly only after admin approval.",
    Icon: FileCheck2,
  },
  {
    title: "Secure Payments",
    text: "Payments run through the gateway with server-side verification — never trust the browser.",
    Icon: Lock,
  },
  {
    title: "Community Reviews",
    text: "Ratings after delivered orders help the best sellers stand out to the next buyer.",
    Icon: Star,
  },
  {
    title: "AI Shopping Assistant",
    text: "Describe what you need and the assistant finds matching real listings on the platform.",
    Icon: Sparkles,
  },
];

function WhyChoose() {
  return (
    <section aria-labelledby="why-choose-heading" className="py-12 sm:py-16">
      <Container>
        <h2
          id="why-choose-heading"
          className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
        >
          Why choose Bechedaw
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Built to make second-hand buying and selling transparent and safe.
        </p>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {benefits.map(({ title, text, Icon }) => (
            <div
              key={title}
              className="flex h-full flex-col gap-3 rounded-xl border border-border bg-surface p-5 shadow-sm"
            >
              <span className="flex size-11 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-bold text-foreground">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </div>
            </div>
          ))}
          <div className="flex h-full flex-col gap-3 rounded-xl border border-highlight/40 bg-highlight-soft p-5 shadow-sm md:col-span-2 lg:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex size-11 items-center justify-center rounded-lg bg-highlight text-highlight-foreground">
                <Sparkles className="size-5" aria-hidden="true" />
              </span>
              <span className="rounded-full bg-highlight px-3 py-1 text-xs font-semibold text-highlight-foreground">
                Smart feature
              </span>
            </div>
            <div className="max-w-2xl">
              <h3 className="font-bold text-foreground">AI Shopping Assistant</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Tell the assistant what you need — &quot;a used phone under 30,000 BDT
                in Dhaka&quot; — and it answers with real listings, real prices and
                honest availability. It never makes anything up.
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

export { WhyChoose };
