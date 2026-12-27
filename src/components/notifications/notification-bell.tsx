"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";

import { apiFetchWithMeta } from "@/lib/api-client";
import { Button } from "@/components/ui/button";

export function NotificationBell() {
  const pathname = usePathname();
  const [unread, setUnread] = React.useState(0);

  React.useEffect(() => {
    let cancelled = false;
    apiFetchWithMeta<unknown>("/notifications/me")
      .then(({ meta }) => {
        if (!cancelled) setUnread(meta?.unreadCount ?? 0);
      })
      .catch(() => {
        if (!cancelled) setUnread(0);
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return (
    <Button
      asChild
      variant="ghost"
      size="icon"
      className="relative"
      aria-label={
        unread > 0 ? `Notifications, ${unread} unread` : "Notifications"
      }
    >
      <Link href="/notifications">
        <Bell aria-hidden="true" />
        {unread > 0 ? (
          <span className="absolute -top-0.5 -right-0.5 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
            {unread > 99 ? "99+" : unread}
          </span>
        ) : null}
      </Link>
    </Button>
  );
}
