import { Mail, MapPin, Phone } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/components/layout/container";
import { ContactForm } from "@/components/contact/contact-form";

export default function ContactPage() {
  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        Contact us
      </h1>
      <p className="mt-2 max-w-xl text-muted-foreground">
        Questions about buying, selling or verification? Reach out — we reply
        within one business day.
      </p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Card className="gap-0 py-0">
          <CardContent className="space-y-2 p-4">
            <Mail className="size-5 text-primary" aria-hidden="true" />
            <p className="font-semibold">Email</p>
            <p className="text-sm text-muted-foreground">hello@bechedaw.com</p>
          </CardContent>
        </Card>
        <Card className="gap-0 py-0">
          <CardContent className="space-y-2 p-4">
            <Phone className="size-5 text-primary" aria-hidden="true" />
            <p className="font-semibold">Phone</p>
            <p className="text-sm text-muted-foreground">+880 1XXX-XXXXXX</p>
          </CardContent>
        </Card>
        <Card className="gap-0 py-0">
          <CardContent className="space-y-2 p-4">
            <MapPin className="size-5 text-primary" aria-hidden="true" />
            <p className="font-semibold">Office</p>
            <p className="text-sm text-muted-foreground">Dhaka, Bangladesh</p>
          </CardContent>
        </Card>
      </div>
      <p className="mt-6 rounded-xl border border-border bg-surface p-5 text-sm text-muted-foreground">
        For the fastest help with an order, use the actions on your order page
        in the dashboard — they reach the right team automatically.
      </p>
      <ContactForm />
    </Container>
  );
}
