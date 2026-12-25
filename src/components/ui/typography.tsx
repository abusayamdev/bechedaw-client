import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/**
 * Typography scale (UI_GUIDELINES §2.2). Always render headings/text
 * through these components so sizes/weights stay consistent site-wide.
 */
const headingVariants = cva("font-bold tracking-tight text-foreground", {
  variants: {
    variant: {
      page: "text-3xl sm:text-4xl",
      section: "text-xl sm:text-2xl",
      card: "text-lg",
      subheading: "text-base font-semibold",
    },
  },
  defaultVariants: { variant: "section" },
});

export interface HeadingProps
  extends React.HTMLAttributes<HTMLHeadingElement>,
    VariantProps<typeof headingVariants> {
  /** Semantic level — must follow document order (one h1 per page). */
  level?: 1 | 2 | 3 | 4;
}

function Heading({ className, variant, level = 2, ...props }: HeadingProps) {
  const Tag = `h${level}` as "h1" | "h2" | "h3" | "h4";
  return <Tag className={cn(headingVariants({ variant }), className)} {...props} />;
}

const textVariants = cva("", {
  variants: {
    variant: {
      lead: "text-lg text-muted-foreground",
      body: "text-base text-foreground",
      small: "text-sm text-muted-foreground",
      caption: "text-xs text-muted-foreground",
      muted: "text-sm text-muted-foreground",
      error: "text-sm font-medium text-danger",
      success: "text-sm font-medium text-success",
    },
  },
  defaultVariants: { variant: "body" },
});

export interface TextProps
  extends React.HTMLAttributes<HTMLParagraphElement>,
    VariantProps<typeof textVariants> {}

function Text({ className, variant, ...props }: TextProps) {
  return <p className={cn(textVariants({ variant }), className)} {...props} />;
}

export { Heading, Text, headingVariants, textVariants };
