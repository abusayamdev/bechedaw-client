"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Heading, Text } from "@/components/ui/typography";
import { Logo } from "@/components/layout/logo";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon?: React.ReactNode;
}

export interface DashboardShellProps {
  navItems: DashboardNavItem[];
  title: string;
  description?: string;
  actions?: React.ReactNode;
  profileSlot?: React.ReactNode;
  children: React.ReactNode;
}

function NavList({
  items,
  pathname,
  onNavigate,
}: {
  items: DashboardNavItem[];
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-1">
      {items.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4.5 [&_svg]:shrink-0",
              active
                ? "bg-primary-soft text-primary"
                : "text-foreground hover:bg-surface-muted",
            )}
          >
            {item.icon}
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * Dashboard shell: persistent sidebar on desktop, shadcn Sheet drawer on
 * mobile, shared content header. Presentation only — each role dashboard
 * supplies its own nav items; the backend enforces authorization.
 */
function DashboardShell({
  navItems,
  title,
  description,
  actions,
  profileSlot,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] w-full">
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 flex-col border-r border-border bg-surface lg:flex">
        <div className="border-b border-border p-4">
          <Logo />
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          <NavList items={navItems} pathname={pathname} />
        </div>
        {profileSlot ? (
          <div className="border-t border-border p-4">{profileSlot}</div>
        ) : null}
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-20 left-4 z-30 lg:hidden"
            aria-label="Open dashboard menu"
          >
            <Menu aria-hidden="true" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="bg-surface p-0">
          <SheetHeader className="border-b border-border">
            <SheetTitle className="sr-only">Dashboard menu</SheetTitle>
            <Logo />
          </SheetHeader>
          <div className="flex-1 overflow-y-auto p-3">
            <NavList
              items={navItems}
              pathname={pathname}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
          {profileSlot ? (
            <div className="border-t border-border p-4">{profileSlot}</div>
          ) : null}
        </SheetContent>
      </Sheet>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-4 py-4 pl-16 sm:px-6 lg:px-8 lg:pl-8">
          <div>
            <Heading level={1} variant="section">
              {title}
            </Heading>
            {description ? (
              <Text variant="small" className="mt-0.5">
                {description}
              </Text>
            ) : null}
          </div>
          {actions ? (
            <div className="flex flex-wrap items-center gap-2">{actions}</div>
          ) : null}
        </div>
        <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}

export { DashboardShell };
