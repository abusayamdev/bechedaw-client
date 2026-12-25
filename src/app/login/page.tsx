"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Apple,
  CreditCard,
  Eye,
  EyeOff,
  Info,
  Lock,
  Mail,
  Recycle,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { GoogleIcon } from "@/components/auth/social-icons";
import { Logo } from "@/components/layout/logo";

/**
 * Login screen (reference-matched split layout).
 * UI-only for now: validates locally and explains that sign-in connects
 * with the backend in Prompt 08 — no fake authentication is simulated.
 */
export default function LoginPage() {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [remember, setRemember] = React.useState(false);
  const [emailError, setEmailError] = React.useState("");
  const [passwordError, setPasswordError] = React.useState("");
  const [notice, setNotice] = React.useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextEmailError = /.+@.+\..+/.test(email.trim())
      ? ""
      : "Enter a valid email address.";
    const nextPasswordError = password ? "" : "Enter your password.";
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setNotice(
      nextEmailError || nextPasswordError
        ? ""
        : "Sign-in is not connected yet — backend authentication arrives in the next step.",
    );
  }

  function showSocialNotice() {
    setNotice(
      "Social sign-in is not connected yet — backend authentication arrives in the next step.",
    );
  }

  return (
    <main id="main-content" className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <section
        aria-labelledby="login-brand-heading"
        className="hidden flex-col bg-primary-soft/50 px-5 pt-6 pb-0 sm:px-10 lg:flex lg:px-14 lg:pt-10"
      >
        <Logo />

        <div className="mt-8 max-w-md lg:mt-auto">
          <h1
            id="login-brand-heading"
            className="text-3xl font-extrabold tracking-tight text-foreground text-balance sm:text-4xl xl:text-5xl"
          >
            Buy &amp; Sell Pre-Owned Items with{" "}
            <span className="relative inline-block whitespace-nowrap text-primary">
              Confidence
              <svg
                aria-hidden="true"
                viewBox="0 0 220 12"
                preserveAspectRatio="none"
                className="absolute -bottom-2 left-0 h-2.5 w-full text-highlight"
              >
                <path
                  d="M3 9C60 3 160 3 217 8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            A trusted community marketplace to find great deals and give items
            a second life.
          </p>
        </div>

        <div
          aria-hidden="true"
          className="relative mt-6 h-44 overflow-hidden sm:h-52 lg:mt-8 lg:h-60"
        >
          <Image
            src="/images/auth_screen.png"
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-contain drop-shadow-xl"
          />
        </div>

        <ul className="flex flex-wrap items-center gap-x-3 gap-y-2 py-4 text-sm font-medium whitespace-nowrap text-foreground xl:gap-x-5">
          <li className="flex items-center gap-1.5">
            <ShieldCheck className="size-4.5 shrink-0 text-primary" aria-hidden="true" />
            Verified Users
          </li>
          <li className="flex items-center gap-1.5">
            <CreditCard className="size-4.5 shrink-0 text-primary" aria-hidden="true" />
            Secure Payments
          </li>
          <li className="flex items-center gap-1.5">
            <Recycle className="size-4.5 shrink-0 text-primary" aria-hidden="true" />
            Sustainable Choice
          </li>
        </ul>
      </section>

      {/* Form panel */}
      <section className="flex flex-col items-center justify-center bg-background px-4 py-6 sm:px-8 lg:py-16">
        <div className="mb-6 flex justify-center lg:hidden">
          <Logo />
        </div>
        <Card className="w-full max-w-md gap-0 py-0 shadow-lg">
          <CardContent className="space-y-5 p-6 sm:p-8">
            <div className="space-y-1.5 text-center">
              <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Welcome Back
              </h2>
              <p className="text-sm text-muted-foreground sm:text-base">
                Login to your Bechedaw.com account
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="login-email">Email Address</Label>
                <div className="relative">
                  <Mail
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={!!emailError}
                    aria-describedby={emailError ? "login-email-error" : undefined}
                    className="h-11 pl-10"
                  />
                </div>
                {emailError ? (
                  <p id="login-email-error" className="text-sm font-medium text-danger">
                    {emailError}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="login-password">Password</Label>
                <div className="relative">
                  <Lock
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 size-4.5 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-invalid={!!passwordError}
                    aria-describedby={passwordError ? "login-password-error" : undefined}
                    className="h-11 pr-11 pl-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4.5" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {passwordError ? (
                  <p id="login-password-error" className="text-sm font-medium text-danger">
                    {passwordError}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <Checkbox
                    id="login-remember"
                    checked={remember}
                    onCheckedChange={(v) => setRemember(v === true)}
                  />
                  <Label htmlFor="login-remember" className="font-normal">
                    Remember me
                  </Label>
                </span>
                <Link
                  href="/forgot-password"
                  className="text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:rounded-sm"
                >
                  Forgot password?
                </Link>
              </div>

              {notice ? (
                <p
                  role="status"
                  className="flex items-start gap-2 rounded-lg border border-info/30 bg-info-soft px-3 py-2.5 text-sm text-foreground"
                >
                  <Info className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
                  {notice}
                </p>
              ) : null}

              <Button type="submit" size="lg" className="w-full">
                Log In
              </Button>
            </form>

            <div className="flex items-center gap-3" aria-hidden="true">
              <Separator className="flex-1" />
              <span className="text-sm text-muted-foreground">or continue with</span>
              <Separator className="flex-1" />
            </div>

            <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-full px-3 text-sm"
                onClick={showSocialNotice}
              >
                <GoogleIcon className="size-4.5 shrink-0" />
                Continue with Google
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="w-full px-3 text-sm"
                onClick={showSocialNotice}
              >
                <Apple className="size-4.5 shrink-0 fill-current" aria-hidden="true" />
                Continue with Apple
              </Button>
            </div>

            <p className="text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:rounded-sm"
              >
                Register
              </Link>
            </p>
          </CardContent>
        </Card>

        {/* Mobile-only brand foot (desktop brand panel is hidden below lg) */}
        <div className="mt-8 w-full max-w-md lg:hidden">
          <div aria-hidden="true" className="relative h-44">
            <Image
              src="/images/auth_screen.png"
              alt=""
              fill
              sizes="100vw"
              className="object-contain drop-shadow-xl"
            />
          </div>
          <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm font-medium text-foreground">
            <li className="flex items-center gap-1.5 whitespace-nowrap">
              <ShieldCheck className="size-4.5 shrink-0 text-primary" aria-hidden="true" />
              Verified Users
            </li>
            <li className="flex items-center gap-1.5 whitespace-nowrap">
              <CreditCard className="size-4.5 shrink-0 text-primary" aria-hidden="true" />
              Secure Payments
            </li>
            <li className="flex items-center gap-1.5 whitespace-nowrap">
              <Recycle className="size-4.5 shrink-0 text-primary" aria-hidden="true" />
              Sustainable Choice
            </li>
          </ul>
        </div>
      </section>
    </main>
  );
}
