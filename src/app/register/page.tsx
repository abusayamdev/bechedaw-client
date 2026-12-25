"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Apple,
  CheckCircle2,
  Circle,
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
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { AuthBrandPanel } from "@/components/auth/auth-brand-panel";
import { AuthMobileFoot } from "@/components/auth/auth-mobile-foot";
import { GoogleIcon } from "@/components/auth/social-icons";
import { authClient, dashboardPathForRole } from "@/lib/auth-client";
import { Logo } from "@/components/layout/logo";
import { cn } from "@/lib/utils";

/**
 * Register screen — same split layout as Login (brand panel + form card
 * on desktop; centered logo, card form and collage foot on mobile).
 * UI-only for now: validates locally (AUT-003 password rule + confirm
 * match) and explains backend auth arrives in Prompt 08. Role intent
 * (buy/sell) maps server-side later (BR-CORE-04).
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
  const [noticeKind, setNoticeKind] = React.useState<"info" | "error">("info");
  const [submitting, setSubmitting] = React.useState(false);
  const router = useRouter();
  const [capsLock, setCapsLock] = React.useState(false);

  const passwordChecks = [
    { label: "At least 6 characters", met: password.length >= 6 },
    { label: "One uppercase letter", met: /[A-Z]/.test(password) },
    { label: "One lowercase letter", met: /[a-z]/.test(password) },
  ];

  function clearError(field: string) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function trackCapsLock(event: React.KeyboardEvent<HTMLInputElement>) {
    setCapsLock(event.getModifierState?.("CapsLock") ?? false);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = "Enter your full name.";
    if (!/.+@.+\..+/.test(email.trim()))
      next.email = "Enter a valid email address.";
    if (
      password.length < 6 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password)
    ) {
      next.password =
        "Password must be at least 6 characters with uppercase and lowercase letters.";
    }
    if (confirmPassword !== password) {
      next.confirm = "Passwords do not match.";
    }
    setErrors(next);
    // Move focus to the first invalid field for keyboard/screen-reader users.
    const firstInvalid = ["name", "email", "password", "confirm"].find(
      (f) => next[f],
    );
    if (firstInvalid) {
      document.getElementById(`register-${firstInvalid}`)?.focus();
      setNotice("");
      return;
    }

    setNotice("");
    setSubmitting(true);
    try {
      const baseUrl =
        process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
      const res = await fetch(`${baseUrl}/api/v1/auth/register`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          intent,
        }),
      });
      const body = (await res.json().catch(() => null)) as {
        error?: { message?: string };
      } | null;
      if (!res.ok) {
        setNoticeKind("error");
        setNotice(body?.error?.message ?? "Could not create your account.");
        return;
      }
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
      });
      if (result.error) {
        setNoticeKind("info");
        setNotice("Account created — please log in.");
        router.push("/login");
        return;
      }
      const signedInUser = result.data?.user as
        | (typeof result.data.user & { role?: string })
        | undefined;
      router.push(dashboardPathForRole(signedInUser?.role));
    } catch {
      setNoticeKind("error");
      setNotice("Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function showSocialNotice() {
    setNoticeKind("info");
    setNotice(
      "Social sign-up is not configured yet — it will be enabled with Google OAuth credentials.",
    );
  }

  const fieldError = (id: string) =>
    errors[id] ? (
      <p
        id={`register-${id}-error`}
        className="text-sm font-medium text-danger"
      >
        {errors[id]}
      </p>
    ) : null;

  const passwordToggle = (
    show: boolean,
    setShow: (v: boolean) => void,
    label: string,
  ) => (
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
    <main id="main-content" className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel (shared with Login) */}
      <AuthBrandPanel headingId="register-brand-heading" />

      {/* Form panel */}
      <section className="flex flex-col items-center justify-center bg-background px-4 py-6 sm:px-8 lg:py-16">
        <div className="mb-6 flex justify-center lg:hidden">
          <Logo />
        </div>

        <Card className="w-full max-w-md gap-0 py-0 shadow-lg">
          <CardContent className="space-y-5 p-6 sm:p-8">
            <div className="space-y-1.5 text-center">
              <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Create Your Account
              </h2>
              <p className="text-sm text-muted-foreground sm:text-base">
                Join Bechedaw.com and start buying &amp; selling pre-owned items
                today.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
                    required
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      clearError("name");
                    }}
                    aria-invalid={!!errors.name}
                    aria-describedby={
                      errors.name ? "register-name-error" : undefined
                    }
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
                    required
                    autoComplete="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearError("email");
                    }}
                    aria-invalid={!!errors.email}
                    aria-describedby={
                      errors.email ? "register-email-error" : undefined
                    }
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
                    required
                    autoComplete="new-password"
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearError("password");
                    }}
                    onKeyDown={trackCapsLock}
                    onKeyUp={trackCapsLock}
                    onBlur={() => setCapsLock(false)}
                    aria-invalid={!!errors.password}
                    aria-describedby={
                      errors.password
                        ? "register-password-error"
                        : "register-password-hint"
                    }
                    className="h-11 pr-11 pl-10"
                  />
                  {passwordToggle(
                    showPassword,
                    setShowPassword,
                    "Show password",
                  )}
                </div>
                {capsLock ? (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-warning">
                    <AlertTriangle
                      className="size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    Caps Lock is on
                  </p>
                ) : null}
                {fieldError("password")}
                {password || errors.password ? (
                  <ul
                    id="register-password-hint"
                    aria-live="polite"
                    className="space-y-1"
                  >
                    {passwordChecks.map((check) => (
                      <li
                        key={check.label}
                        className={cn(
                          "flex items-center gap-1.5 text-xs",
                          check.met
                            ? "font-medium text-success"
                            : "text-muted-foreground",
                        )}
                      >
                        {check.met ? (
                          <CheckCircle2
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                        ) : (
                          <Circle
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        {check.label}
                      </li>
                    ))}
                  </ul>
                ) : null}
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
                    required
                    autoComplete="new-password"
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      clearError("confirm");
                    }}
                    onKeyDown={trackCapsLock}
                    onKeyUp={trackCapsLock}
                    onBlur={() => setCapsLock(false)}
                    aria-invalid={!!errors.confirm}
                    aria-describedby={
                      errors.confirm ? "register-confirm-error" : undefined
                    }
                    className="h-11 pr-11 pl-10"
                  />
                  {passwordToggle(
                    showConfirm,
                    setShowConfirm,
                    "Show confirm password",
                  )}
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
                      {
                        value: "buy",
                        label: "Buyer",
                        hint: "I want to buy",
                        Icon: ShoppingBag,
                      },
                      {
                        value: "sell",
                        label: "Seller",
                        hint: "I want to sell",
                        Icon: Store,
                      },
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
                      <RadioGroupItem
                        value={value}
                        id={`register-intent-${value}`}
                      />
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                          <Icon
                            className="size-4 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                          {label}
                        </span>
                        <span className="block text-xs leading-tight text-muted-foreground">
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
                  className={
                    noticeKind === "error"
                      ? "flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-soft px-3 py-2.5 text-sm text-foreground"
                      : "flex items-start gap-2 rounded-lg border border-info/30 bg-info-soft px-3 py-2.5 text-sm text-foreground"
                  }
                >
                  <Info
                    className="mt-0.5 size-4 shrink-0 text-info"
                    aria-hidden="true"
                  />
                  {notice}
                </p>
              ) : null}

              <Button
                type="submit"
                size="lg"
                className="h-12 w-full text-base"
                loading={submitting}
              >
                Sign Up
              </Button>
            </form>

            <div className="flex items-center gap-3" aria-hidden="true">
              <Separator className="flex-1" />
              <span className="text-sm text-muted-foreground">
                or continue with
              </span>
              <Separator className="flex-1" />
            </div>

            <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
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
                <Apple
                  className="size-4.5 shrink-0 fill-current"
                  aria-hidden="true"
                />
                Continue with Apple
              </Button>
            </div>

            <p className="text-center text-sm text-muted-foreground sm:text-base">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:rounded-sm"
              >
                Log In
              </Link>
            </p>
          </CardContent>
        </Card>

        <AuthMobileFoot />
      </section>
    </main>
  );
}
