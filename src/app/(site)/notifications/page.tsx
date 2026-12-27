"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck } from "lucide-react";

import { apiFetch, apiFetchWithMeta } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface NotificationItem {
  _id: string;
  type: string;
  title: string;
  message: string;
  link?: string | null;
  isRead: boolean;
  createdAt?: string;
}

function formatWhen(iso?: string): string {
  if (!iso) return "";
  return new Date(iso).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function NotificationsPage() {
  const router = useRouter();
  const [rows, setRows] = React.useState<NotificationItem[] | null>(null);
  const [unread, setUnread] = React.useState(0);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data, meta } = await apiFetchWithMeta<NotificationItem[]>(
          "/notifications/me",
        );
        if (cancelled) return;
        setRows(Array.isArray(data) ? data : []);
        setUnread(meta?.unreadCount ?? 0);
      } catch (e) {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Could not load notifications.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function open(n: NotificationItem) {
    if (!n.isRead) {
      setRows((prev) =>
        prev ? prev.map((r) => (r._id === n._id ? { ...r, isRead: true } : r)) : prev,
      );
      setUnread((c) => Math.max(0, c - 1));
      await apiFetch(`/notifications/${n._id}/read`, { method: "POST" }).catch(
        () => undefined,
      );
    }
    if (n.link) router.push(n.link);
  }

  async function markAllRead() {
    setRows((prev) => (prev ? prev.map((r) => ({ ...r, isRead: true })) : prev));
    setUnread(0);
    await apiFetch("/notifications/read-all", { method: "POST" }).catch(
      () => undefined,
    );
  }

  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          Notifications
        </h1>
        {unread > 0 ? (
          <Button variant="outline" size="sm" onClick={() => void markAllRead()}>
            <CheckCheck aria-hidden="true" /> Mark all read
          </Button>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="mt-6 rounded-lg border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
          {error}
        </p>
      ) : null}

      {rows === null && !error ? (
        <div className="mt-6 space-y-3" aria-busy="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : rows && rows.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-xl border border-dashed border-input bg-surface px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-surface-muted text-muted-foreground">
            <Bell className="size-6" aria-hidden="true" />
          </span>
          <h2 className="font-semibold">No notifications yet</h2>
          <p className="max-w-sm text-sm text-muted-foreground">
            Order updates, payment confirmations and moderation results will
            appear here.
          </p>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {rows?.map((n) => (
            <li key={n._id}>
              <button
                type="button"
                onClick={() => void open(n)}
                className={cn(
                  "w-full rounded-xl border border-border bg-surface p-4 text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  !n.isRead && "border-primary/40 bg-primary/5",
                )}
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="font-semibold text-foreground">{n.title}</span>
                  {!n.isRead ? (
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />
                  ) : null}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">{n.message}</span>
                <span className="mt-1.5 block text-xs text-muted-foreground">
                  {formatWhen(n.createdAt)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
