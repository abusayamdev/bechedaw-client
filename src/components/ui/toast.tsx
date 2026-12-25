"use client";

import * as React from "react";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";

import { cn } from "@/lib/utils";

type ToastVariant = "success" | "error" | "info";

interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
}

interface ToastRecord extends ToastInput {
  id: string;
}

const ToastContext = React.createContext<{ toast: (input: ToastInput) => void } | null>(null);

export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

const icons: Record<ToastVariant, React.ReactNode> = {
  success: <CheckCircle2 className="size-5 text-success" aria-hidden="true" />,
  error: <XCircle className="size-5 text-danger" aria-hidden="true" />,
  info: <Info className="size-5 text-info" aria-hidden="true" />,
};

/** Lightweight toast system: Toaster mounts once, useToast().toast(...) anywhere. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [records, setRecords] = React.useState<ToastRecord[]>([]);

  const toast = React.useCallback((input: ToastInput) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setRecords((prev) => [...prev.slice(-3), { ...input, id }]);
    window.setTimeout(() => {
      setRecords((prev) => prev.filter((r) => r.id !== id));
    }, 4500);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-4 z-[100] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2"
      >
        {records.map((r) => (
          <div
            key={r.id}
            role="status"
            className={cn(
              "pointer-events-auto flex items-start gap-2.5 rounded-xl border bg-surface p-3.5 shadow-lg",
              r.variant === "error" ? "border-danger/40" : r.variant === "success" ? "border-success/40" : "border-info/40",
            )}
          >
            {icons[r.variant ?? "info"]}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground">{r.title}</p>
              {r.description ? (
                <p className="mt-0.5 text-sm text-muted-foreground">{r.description}</p>
              ) : null}
            </div>
            <button
              type="button"
              aria-label="Dismiss"
              onClick={() => setRecords((prev) => prev.filter((x) => x.id !== r.id))}
              className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
