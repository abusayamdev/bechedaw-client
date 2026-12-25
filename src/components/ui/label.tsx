import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Form label. Always pair with a control via `htmlFor` + matching `id`
 * (accessibility requirement, UI_GUIDELINES §5).
 */
const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement> & { required?: boolean }
>(({ className, required, children, ...props }, ref) => (
  <label
    ref={ref}
    className={cn(
      "text-sm font-medium text-foreground select-none",
      className,
    )}
    {...props}
  >
    {children}
    {required && (
      <span aria-hidden="true" className="ml-0.5 text-danger">
        *
      </span>
    )}
  </label>
));
Label.displayName = "Label";

export { Label };
