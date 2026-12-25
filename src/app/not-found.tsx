import Link from "next/link";
import { SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";

/** Custom 404 page with a way back home. */
export default function NotFound() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <SearchX className="size-12 text-muted-foreground" aria-hidden="true" />
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-2 max-w-sm text-muted-foreground">
        The page you are looking for may have moved, been sold, or never
        existed.
      </p>
      <Button asChild size="lg" className="mt-6">
        <Link href="/">Back to home</Link>
      </Button>
    </Container>
  );
}
