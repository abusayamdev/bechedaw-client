"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Apple,
  Eye,
  EyeOff,
  Info,
  Lock,
  Mail,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { AuthBrandPanel } from "@/components/auth/auth-brand-panel";
import { AuthMobileFoot } from "@/components/auth/auth-mobile-foot";
import { GoogleIcon } from "@/components/auth/social-icons";
import { authClient, dashboardPathForRole } from "@/lib/auth-client";
import { Logo } from "@/components/layout/logo";

/**
 * Login screen (reference-matched split layout).
 * Validates locally, then signs in through Better Auth and
 * sends the user to the home page.
 */
export default function LoginPage() {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [remember, setRemember] = React.useState(false);
  const [emailError, setEmailError] = React.useState("");
  const [passwordError, setPasswordError] = React.useState("");
  const [notice, setNotice] = React.useState("");
  const [noticeKind, setNoticeKind] = React.useState<"info" | "error">("info");
  const [submitting, setSubmitting] = React.useState(false);
  const router = useRouter();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextEmailError = /.+@.+\..+/.test(email.trim())
      ? ""
      : "Enter a valid email address.";
    const nextPasswordError = password ? "" : "Enter your password.";
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    if (nextEmailError || nextPasswordError) {
      setNotice("");
      return;
    }
    setNotice("");
    setSubmitting(true);
    try {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
        rememberMe: remember,
      });
      if (result.error) {
        setNoticeKind("error");
        setNotice(result.error.message ?? "Invalid email or password.");
        return;
      }
      // Land on the role's own dashboard after login.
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
      "Social sign-in is not configured yet — it will be enabled with Google OAuth credentials.",
    );
  }

  return (
    <main id="main-content" className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <AuthBrandPanel headingId="login-brand-heading" />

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
                  className={
                    noticeKind === "error"
                      ? "flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-soft px-3 py-2.5 text-sm text-foreground"
                      : "flex items-start gap-2 rounded-lg border border-info/30 bg-info-soft px-3 py-2.5 text-sm text-foreground"
                  }
                >
                  <Info className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
                  {notice}
                </p>
              ) : null}

              <Button type="submit" size="lg" className="w-full" loading={submitting}>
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
        <AuthMobileFoot />
      </section>
    </main>
  );
}
