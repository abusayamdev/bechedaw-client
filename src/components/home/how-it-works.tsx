import { Camera, MapPin, MessageCircle, ShieldCheck } from "lucide-react";

import { Container } from "@/components/layout/container";

const steps = [
  {
    title: "Create your account",
    text: "Sign up as a buyer or apply to sell. Seller accounts are verified before they can list.",
    Icon: ShieldCheck,
  },
  {
    title: "List or browse",
    text: "Post clear photos and a fair price, or browse listings near you by category and location.",
    Icon: Camera,
  },
  {
    title: "Pay securely",
    text: "Checkout with the integrated gateway — funds are only confirmed after server-side verification.",
    Icon: MessageCircle,
  },
  {
    title: "Receive & review",
    text: "Confirm delivery and leave a rating that helps the next buyer choose a trusted seller.",
    Icon: MapPin,
  },
];

function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works-heading" className="bg-surface py-12 sm:py-16">
      <Container>
        <h2
          id="how-it-works-heading"
          className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
        >
          How Bechedaw.com works
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          From listing an unused item to a safe handover in four steps.
        </p>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ title, text, Icon }, i) => (
            <div
              key={title}
              className="flex h-full flex-col gap-3 rounded-xl border border-border bg-background p-5"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-lg font-semibold text-primary">
                  0{i + 1}
                </span>
              </div>
              <div>
                <h3 className="font-bold text-foreground">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export { HowItWorks };
