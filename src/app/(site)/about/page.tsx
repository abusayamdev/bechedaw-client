import { Container } from "@/components/layout/container";

export default function AboutPage() {
  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        About Bechedaw.com
      </h1>
      <div className="mt-6 space-y-5 leading-relaxed text-foreground">
        <p>
          Bechedaw.com is a community marketplace for pre-owned goods in
          Bangladesh. Instead of scattered social-media buy-and-sell groups,
          everything lives in one place: verified sellers, moderated listings,
          secure payments and honest reviews.
        </p>
        <p>
          Every seller account is reviewed by an admin before it can list, and
          every listing goes through moderation before it appears publicly.
          Payments are verified server-side through the gateway, so the browser
          can never invent an amount or a &quot;paid&quot; status.
        </p>
        <p>
          Our goal is simple: help good things find a second home, and make
          every trade between neighbours feel safe and fair.
        </p>
        <div className="rounded-xl border border-border bg-surface p-5 text-sm text-muted-foreground">
          <strong className="font-semibold text-foreground">Our promises</strong>
          <ul className="mt-2 list-inside list-disc space-y-1">
            <li>Sellers are verified before they can sell.</li>
            <li>Listings are reviewed before they go public.</li>
            <li>Money moves only after server-side verification.</li>
            <li>Reviews come only from delivered orders.</li>
          </ul>
        </div>
      </div>
    </Container>
  );
}
