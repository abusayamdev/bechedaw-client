"use client";

import * as React from "react";
import Image from "next/image";
import { Package } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Order thumbnail with a graceful fallback: if the snapshot image is
 * missing or fails to load, a neutral placeholder is shown instead of
 * a broken-image box.
 */
export function OrderThumb({
  src,
  alt,
  className,
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = React.useState(false);
  const showImage = Boolean(src) && !failed;

  return (
    <span
      className={cn(
        "relative block shrink-0 overflow-hidden rounded-lg border border-border bg-surface-muted",
        className,
      )}
    >
      {showImage ? (
        <Image
          src={src as string}
          alt={alt}
          fill
          sizes="160px"
          className="object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="flex size-full items-center justify-center text-muted-foreground">
          <Package className="size-1/3 max-h-6 max-w-6" aria-hidden="true" />
        </span>
      )}
    </span>
  );
}
