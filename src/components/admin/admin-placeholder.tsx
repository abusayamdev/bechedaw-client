import * as React from "react";
import { Construction } from "lucide-react";

/**
 * Honest placeholder for admin sections whose backend modules land in
 * later prompts (listings/categories/orders/payments/reviews).
 * Shown instead of fake data.
 */
function AdminPlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <section className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-input bg-surface px-6 py-16 text-center">
      <Construction className="size-10 text-muted-foreground" aria-hidden="true" />
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
    </section>
  );
}

export { AdminPlaceholder };
