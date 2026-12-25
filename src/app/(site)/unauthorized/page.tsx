import Link from "next/link";
import { ShieldX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";

/** Meaningful unauthorized-access page. */
export default function UnauthorizedPage() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <ShieldX className="size-12 text-danger" aria-hidden="true" />
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        Access denied
      </h1>
      <p className="mt-2 max-w-sm text-muted-foreground">
        Your account does not have permission to view this page. If you think
        this is a mistake, contact support.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button asChild size="lg">
          <Link href="/">Back to home</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/login">Switch account</Link>
        </Button>
      </div>
    </Container>
  );
}
