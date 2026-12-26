"use client";

import * as React from "react";
import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

/** Read-only 5-star display (fills by rounding to the nearest star). */
export function Stars({
  value,
  className,
  starClassName = "size-4",
}: {
  value: number;
  className?: string;
  starClassName?: string;
}) {
  const filled = Math.round(value);
  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      role="img"
      aria-label={`Rated ${value.toFixed(1)} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden="true"
          className={cn(
            starClassName,
            n <= filled ? "fill-warning text-warning" : "text-muted-foreground/40",
          )}
        />
      ))}
    </span>
  );
}

/** Interactive star picker used in the review form. */
export function StarRatingInput({
  value,
  onChange,
  label = "Your rating",
}: {
  value: number;
  onChange: (value: number) => void;
  label?: string;
}) {
  const [hover, setHover] = React.useState(0);
  const active = hover || value;
  return (
    <div
      className="flex items-center gap-1"
      role="radiogroup"
      aria-label={label}
      onMouseLeave={() => setHover(0)}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
          onFocus={() => setHover(n)}
          onBlur={() => setHover(0)}
          className="rounded-md p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Star
            aria-hidden="true"
            className={cn(
              "size-7 transition-colors",
              n <= active ? "fill-warning text-warning" : "text-muted-foreground/40",
            )}
          />
        </button>
      ))}
      <span className="ml-2 text-sm font-medium text-muted-foreground" aria-live="polite">
        {active > 0 ? `${active}/5` : ""}
      </span>
    </div>
  );
}
