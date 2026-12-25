"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Apple,
  Eye,
  EyeOff,
  Info,
  Lock,
  Mail,
  ShoppingBag,
  Store,
  UserRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { GoogleIcon } from "@/components/auth/social-icons";
import { Logo } from "@/components/layout/logo";
import { cn } from "@/lib/utils";

/**
 * Register screen (mobile-first reference design).
 * UI-only for now: validates locally (AUT-003 password rule + confirm
 * match) and explains backend auth arrives in Prompt 08 — no account
 * is created. Role intent (buy/sell) maps server-side later (BR-CORE-04).
 */
export default function RegisterPage() {
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [intent, setIntent] = React.useState<"buy" | "sell">("buy");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [notice, setNotice] = React.useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Enter your full name.";
    if (!/.+@.+\..+/.test(email.trim())) next.email = "Enter a valid email address.";
    if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      next.password =
        "Password must be at least 6 characters with uppercase and lowercase letters.";
    }
    if (confirmPassword !== password) {
      next.confirm = "Passwords do not match.";
    }
    setErrors(next);
    setNotice(
      Object.keys(next).length === 0
        ? "Registration is not connected yet — backend authentication arrives in the next step."
        : "",
    );
  }

  function showSocialNotice() {
    setNotice(
      "Social sign-up is not connected yet — backend authentication arrives in the next step.",
    );
  }

  const fieldError = (id: string) =>
    errors[id] ? (
      <p id={`register-${id}-error`} className="text-sm font-medium text-danger">
        {errors[id]}
      </p>
    ) : null;

  const passwordToggle = (show: boolean, setShow: (v: boolean) => void, label: string) => (
    <button
      type="button"
      onClick={() => setShow(!show)}
      aria-label={label}
      aria-pressed={show}
      className="absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {show ? (
        <EyeOff className="size-4.5" aria-hidden="true" />
      ) : (
        <Eye className="size-4.5" aria-hidden="true" />
      )}
    </button>
  );

  return (
    <main
      id="main-content"
      className="relative overflow-hidden bg-gradient-to-b from-white via-background to-primary-soft/70"
    >
      <div className="mx-auto w-full max-w-md px-4 pt-6 pb-0 sm:px-6 sm:pt-8">
        <div className="flex justify-center">
          <Logo />
        </div>

        <h1 className="mt-6 text-center text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          Create Your Account
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-center text-base text-muted-foreground">
          Join Bechedaw.com and start buying &amp; selling pre-owned items
          today.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="register-name">Full Name</Label>
            <div className="relative">
              <UserRound
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="register-name"
                type="text"
                autoComplete="name"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "register-name-error" : undefined}
                className="h-11 pl-10"
              />
            </div>
            {fieldError("name")}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="register-email">Email Address</Label>
            <div className="relative">
              <Mail
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "register-email-error" : undefined}
                className="h-11 pl-10"
              />
            </div>
            {fieldError("email")}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="register-password">Password</Label>
            <div className="relative">
              <Lock
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="register-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? "register-password-error" : undefined}
                className="h-11 pr-11 pl-10"
              />
              {passwordToggle(showPassword, setShowPassword, "Show password")}
            </div>
            {errors.password ? (
              fieldError("password")
            ) : (
              <p className="text-xs text-muted-foreground">
                At least 6 characters, with uppercase and lowercase letters.
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="register-confirm">Confirm Password</Label>
            <div className="relative">
              <Lock
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                id="register-confirm"
                type={showConfirm ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                aria-invalid={!!errors.confirm}
                aria-describedby={errors.confirm ? "register-confirm-error" : undefined}
                className="h-11 pr-11 pl-10"
              />
              {passwordToggle(showConfirm, setShowConfirm, "Show confirm password")}
            </div>
            {fieldError("confirm")}
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-foreground">
              I want to join as
            </legend>
            <RadioGroup
              value={intent}
              onValueChange={(v) => setIntent(v as "buy" | "sell")}
              className="grid-cols-2"
              aria-label="Account type"
            >
              {(
                [
                  { value: "buy", label: "Buyer", hint: "I want to buy", Icon: ShoppingBag },
                  { value: "sell", label: "Seller", hint: "I want to sell", Icon: Store },
                ] as const
              ).map(({ value, label, hint, Icon }) => (
                <label
                  key={value}
                  htmlFor={`register-intent-${value}`}
                  className={cn(
                    "flex cursor-pointer items-center gap-2.5 rounded-lg border border-input bg-white px-3 py-3 shadow-sm transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring",
                    intent === value && "border-primary bg-primary-soft",
                  )}
                >
                  <RadioGroupItem value={value} id={`register-intent-${value}`} />
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                      <Icon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                      {label}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {hint}
                    </span>
                  </span>
                </label>
              ))}
            </RadioGroup>
          </fieldset>

          {notice ? (
            <p
              role="status"
              className="flex items-start gap-2 rounded-lg border border-info/30 bg-info-soft px-3 py-2.5 text-sm text-foreground"
            >
              <Info className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
              {notice}
            </p>
          ) : null}

          <Button type="submit" size="lg" className="h-12 w-full text-base">
            Sign Up
          </Button>
        </form>

        <div className="mt-6 flex items-center gap-3" aria-hidden="true">
          <Separator className="flex-1" />
          <span className="text-sm text-muted-foreground">or continue with</span>
          <Separator className="flex-1" />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full px-2 text-sm"
            onClick={showSocialNotice}
          >
            <GoogleIcon className="size-4.5 shrink-0" />
            Continue with Google
          </Button>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full px-2 text-sm"
            onClick={showSocialNotice}
          >
            <Apple className="size-4.5 shrink-0 fill-current" aria-hidden="true" />
            Continue with Apple
          </Button>
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground sm:text-base">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:rounded-sm"
          >
            Log In
          </Link>
        </p>
      </div>

      <div aria-hidden="true" className="relative mx-auto h-44 w-full max-w-xl sm:h-56">
        <Image
          src="/images/auth_screen.png"
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, 576px"
          className="object-contain object-bottom drop-shadow-xl"
        />
      </div>
    </main>
  );
}
