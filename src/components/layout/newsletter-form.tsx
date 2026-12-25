"use client";

import * as React from "react";
import { CheckCircle2, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * Footer newsletter signup. Frontend only for now — nothing is stored yet:
 * validates locally and confirms inline; it intentionally persists nothing
 * and calls no backend. Built from shadcn/ui Input + Button + Label.
 * Replace submit handling when a real endpoint exists.
 */
function NewsletterForm() {
  const [email, setEmail] = React.useState("");
  const [subscribed, setSubscribed] = React.useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (email.trim().length > 0) setSubscribed(true);
  }

  if (subscribed) {
    return (
      <p
        role="status"
        className="flex items-center gap-2 text-sm font-medium text-success"
      >
        <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
        Thanks — you&apos;re on the list. (Demo form: nothing was sent yet.)
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <Label htmlFor="newsletter-email" className="sr-only">
        Email address for newsletter
      </Label>
      <div className="flex gap-2">
        <Input
          id="newsletter-email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="min-w-0 flex-1"
        />
        <Button type="submit" aria-label="Subscribe to newsletter">
          <Send aria-hidden="true" />
          <span className="hidden sm:inline">Subscribe</span>
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Marketplace finds and price-drop ideas. No spam.
      </p>
    </form>
  );
}

export { NewsletterForm };
