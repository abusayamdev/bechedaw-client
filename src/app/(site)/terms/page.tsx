import { Container } from "@/components/layout/container";

export default function TermsPage() {
  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        Terms of use
      </h1>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-muted-foreground">
        <p>
          Bechedaw.com connects buyers and sellers of pre-owned goods. By using
          the platform you agree to act honestly, describe items accurately,
          and complete payments only through the provided checkout.
        </p>
        <p>
          Listings must be your own items. Prohibited or unsafe goods are not
          allowed, and admins may remove any listing that breaks platform rules.
        </p>
        <p>
          Reviews may only be left for delivered orders. Abusive or fraudulent
          reviews are removed by moderation.
        </p>
        <p>
          Prices shown are in BDT unless stated otherwise. The platform is not
          a party to the sale itself; buyers and sellers remain responsible for
          their own trade, while we provide verification, moderation and secure
          payments to make it safer.
        </p>
      </div>
    </Container>
  );
}
