"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  ShoppingBag,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Container } from "@/components/layout/container";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { Logo } from "@/components/layout/logo";

export interface NavbarUser {
  name: string;
  /** Optional avatar URL; initials are shown when absent. */
  avatarUrl?: string;
  /** Shows "My Listings" (LAY-002 — sellers only). */
  isSeller?: boolean;
  /** Account role — drives which dashboard links are shown. */
  role?: string;
}

export interface NavbarLink {
  label: string;
  href: string;
}

const defaultLinks: NavbarLink[] = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/browse" },
  { label: "Categories", href: "/categories" },
  { label: "AI Assistant", href: "/assistant" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export interface NavbarProps {
  /** Authenticated user from the backend session — null/undefined for guests. */
  user?: NavbarUser | null;
  links?: NavbarLink[];
  /** Search submits as GET to this path with ?q= (wired to Browse page later). */
  searchAction?: string;
  loginHref?: string;
  registerHref?: string;
  /** Real sign-out supplied by the auth layer when integrated. */
  onLogout?: () => void;
  /** Role-based dashboard destination (admin/seller/user). Default "/dashboard". */
  dashboardHref?: string;
}

function SearchForm({
  action,
  className,
}: {
  action: string;
  className?: string;
}) {
  const inputId = React.useId();
  return (
    <form
      action={action}
      method="get"
      role="search"
      className={cn("relative", className)}
    >
      <label htmlFor={inputId} className="sr-only">
        Search listings
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        id={inputId}
        name="q"
        type="search"
        placeholder="Search products…"
        className="pl-9"
      />
    </form>
  );
}

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/**
 * Site navbar (LAY-001…003): logo, primary links, search, guest
 * Login/Register or the authenticated profile dropdown. Mobile navigation
 * is a shadcn Sheet (focus trap, Esc, overlay close, scroll lock built in).
 * Display only — authorization happens on the backend; `user` reflects the
 * server session and gates menu items cosmetically.
 */
function Navbar({
  user = null,
  links = defaultLinks,
  searchAction = "/browse",
  loginHref = "/login",
  registerHref = "/register",
  onLogout,
  dashboardHref = "/dashboard",
}: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  // Close the drawer whenever the route changes (link clicks, back/forward).
  // Render-phase adjustment (React-endorsed pattern) — no effect needed.
  const [prevPathname, setPrevPathname] = React.useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMobileOpen(false);
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur">
      <Container>
        <div className="flex h-16 items-center gap-3 sm:gap-6">
          <Logo />

          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive(link.href) ? "text-primary" : "text-foreground",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex flex-1 items-center justify-end gap-2 sm:gap-3">
            <SearchForm
              action={searchAction}
              className="hidden w-full max-w-xs lg:block xl:max-w-sm"
            />

            {user ? (
              <div className="flex items-center gap-1">
              <NotificationBell />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="gap-2 px-2"
                    aria-label={`Account menu for ${user.name}`}
                  >
                    {user.avatarUrl ? (
                      <span className="relative inline-flex size-8 shrink-0 overflow-hidden rounded-full">
                        <Image
                          src={user.avatarUrl}
                          alt=""
                          fill
                          sizes="32px"
                          className="object-cover"
                        />
                      </span>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
                      >
                        {initials(user.name)}
                      </span>
                    )}
                    <span className="hidden max-w-28 truncate sm:inline">
                      {user.name}
                    </span>
                    <ChevronDown
                      className="size-4 text-muted-foreground"
                      aria-hidden="true"
                    />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>{user.name}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href={dashboardHref}>
                      <LayoutDashboard aria-hidden="true" /> Dashboard
                    </Link>
                  </DropdownMenuItem>
                  {user.isSeller ? (
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard/seller/listings">
                        <ClipboardList aria-hidden="true" /> My Listings
                      </Link>
                    </DropdownMenuItem>
                  ) : null}
                  <DropdownMenuItem asChild>
                    <Link
                      href={
                        user.role === "admin"
                          ? "/dashboard/admin/orders"
                          : user.role === "seller"
                            ? "/dashboard/seller/purchases"
                            : "/dashboard/user/orders"
                      }
                    >
                      <ShoppingBag aria-hidden="true" />{" "}
                      {user.role === "admin" ? "Manage Orders" : "My Orders"}
                    </Link>
                  </DropdownMenuItem>
                  {user.role !== "admin" ? (
                    <DropdownMenuItem asChild>
                      <Link
                        href={
                          user.role === "seller"
                            ? "/dashboard/seller/profile"
                            : "/dashboard/user/profile"
                        }
                      >
                        <Settings aria-hidden="true" /> Profile Settings
                      </Link>
                    </DropdownMenuItem>
                  ) : null}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    destructive
                    disabled={!onLogout}
                    onSelect={onLogout}
                  >
                    <LogOut aria-hidden="true" /> Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Button asChild variant="ghost">
                  <Link href={loginHref}>Login</Link>
                </Button>
                <Button asChild>
                  <Link href={registerHref}>Register</Link>
                </Button>
              </div>
            )}

            {/* Mobile menu — shadcn Sheet */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Open menu"
                >
                  <Menu aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-surface p-0">
                <SheetHeader className="border-b border-border">
                  <SheetTitle className="sr-only">Menu</SheetTitle>
                  <Logo />
                </SheetHeader>

                <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-4">
                  <SearchForm action={searchAction} className="w-full" />
                  <nav aria-label="Mobile" className="flex flex-col">
                    {links.map((link) => (
                      <SheetClose key={link.href} asChild>
                        <Link
                          href={link.href}
                          aria-current={isActive(link.href) ? "page" : undefined}
                          className={cn(
                            "rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            isActive(link.href) && "text-primary",
                          )}
                        >
                          {link.label}
                        </Link>
                      </SheetClose>
                    ))}
                  </nav>
                </div>

                <div className="border-t border-border p-4">
                  {user ? (
                    <div className="space-y-3">
                      <p className="px-1 text-sm font-medium">{user.name}</p>
                      <Button
                        variant="outline"
                        className="w-full"
                        disabled={!onLogout}
                        onClick={() => {
                          onLogout?.();
                          setMobileOpen(false);
                        }}
                      >
                        <LogOut aria-hidden="true" /> Logout
                      </Button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <SheetClose asChild>
                        <Button asChild variant="outline" className="flex-1">
                          <Link href={loginHref}>Login</Link>
                        </Button>
                      </SheetClose>
                      <SheetClose asChild>
                        <Button asChild className="flex-1">
                          <Link href={registerHref}>Register</Link>
                        </Button>
                      </SheetClose>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </Container>
    </header>
  );
}

export { Navbar };
