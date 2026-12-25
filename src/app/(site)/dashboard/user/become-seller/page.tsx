"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock3, Info, Store, XCircle } from "lucide-react";

import { apiFetch } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Application {
  _id: string;
  businessName: string;
  businessDescription: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
}

export default function BecomeSellerPage() {
  const router = useRouter();
  const { data } = authClient.useSession();
  const rawUser = data?.user;
  const user = rawUser as
    | (typeof rawUser & { role?: string; sellerStatus?: string })
    | undefined;

  const [businessName, setBusinessName] = React.useState("");
  const [businessDescription, setBusinessDescription] = React.useState("");
  const [documentKey, setDocumentKey] = React.useState("");
  const [applications, setApplications] = React.useState<Application[] | null>(null);
  const [notice, setNotice] = React.useState("");
  const [noticeKind, setNoticeKind] = React.useState<"info" | "error">("info");
  const [submitting, setSubmitting] = React.useState(false);

  const latest = applications?.[0];

  const load = React.useCallback(async () => {
    try {
      const rows = await apiFetch<Application[]>("/sellers/applications/me");
      setApplications(Array.isArray(rows) ? rows : []);
    } catch (e) {
      setNoticeKind("error");
      setNotice(e instanceof Error ? e.message : "Could not load your application status.");
    }
  }, []);

  React.useEffect(() => {
    if (!data?.session) return;
    let cancelled = false;
    (async () => {
      try {
        const rows = await apiFetch<Application[]>("/sellers/applications/me");
        if (!cancelled) setApplications(Array.isArray(rows) ? rows : []);
      } catch (e) {
        if (!cancelled) {
          setNoticeKind("error");
          setNotice(e instanceof Error ? e.message : "Could not load your application status.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [data?.session]);

  // Approved sellers belong on the seller dashboard.
  React.useEffect(() => {
    if (user?.role === "seller" && user?.sellerStatus === "approved") {
      router.replace("/dashboard/seller");
    }
  }, [user?.role, user?.sellerStatus, router]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    if (!documentKey.trim()) {
      setNoticeKind("error");
      setNotice("Please add a verification document (paste a link or stored key).");
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch("/sellers/applications", {
        method: "POST",
        body: JSON.stringify({
          businessName: businessName.trim(),
          businessDescription: businessDescription.trim(),
          nidOrDocument: documentKey.trim(),
        }),
      });
      setNoticeKind("info");
      setNotice("Application submitted — an admin will review it soon.");
      setBusinessName("");
      setBusinessDescription("");
      setDocumentKey("");
      await load();
    } catch (e) {
      setNoticeKind("error");
      setNotice(e instanceof Error ? e.message : "Could not submit your application.");
    } finally {
      setSubmitting(false);
    }
  }

  if (applications === null) {
    return null;
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="h-fit gap-0 py-0">
        <CardHeader className="pt-5">
          <CardTitle className="flex items-center gap-2">
            <Store className="size-5 text-primary" aria-hidden="true" />
            Apply to become a seller
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 pb-5">
          {latest?.status === "pending" ? (
            <p className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning-soft px-3 py-2.5 text-sm text-foreground">
              <Clock3 className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
              Your application is pending review. You can sell once an admin approves it.
            </p>
          ) : latest?.status === "rejected" ? (
            <p className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-soft px-3 py-2.5 text-sm text-foreground">
              <XCircle className="mt-0.5 size-4 shrink-0 text-danger" aria-hidden="true" />
              Your last application was rejected
              {latest.rejectionReason ? `: ${latest.rejectionReason}` : "."} You can apply again below.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="apply-business-name">Business name</Label>
                <Input
                  id="apply-business-name"
                  required
                  maxLength={100}
                  placeholder="e.g. Dhaka Gadget Traders"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="apply-business-desc">Business description</Label>
                <Textarea
                  id="apply-business-desc"
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={3}
                  placeholder="What do you sell and why should buyers trust you?"
                  value={businessDescription}
                  onChange={(e) => setBusinessDescription(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="apply-document">NID / verification document</Label>
                <Input
                  id="apply-document"
                  required
                  placeholder="Paste the uploaded document link"
                  value={documentKey}
                  onChange={(e) => setDocumentKey(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Document upload arrives with storage integration — paste a
                  link for now. Only admins can view it.
                </p>
              </div>
              <Button type="submit" loading={submitting}>
                Submit application
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      <Card className="h-fit gap-0 py-0">
        <CardHeader className="pt-5">
          <CardTitle>Application history</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 pb-5">
          {applications.length === 0 ? (
            <p className="text-sm text-muted-foreground">No applications yet.</p>
          ) : (
            applications.map((a) => (
              <div
                key={a._id}
                className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{a.businessName}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(a.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <Badge
                  variant={
                    a.status === "approved"
                      ? "success"
                      : a.status === "pending"
                        ? "warning"
                        : "danger"
                  }
                >
                  {a.status}
                </Badge>
              </div>
            ))
          )}
          {notice ? (
            <p
              role="status"
              className={
                noticeKind === "error"
                  ? "mt-2 flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-foreground"
                  : "mt-2 flex items-start gap-2 rounded-lg border border-info/30 bg-info-soft px-3 py-2 text-sm text-foreground"
              }
            >
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {notice}
            </p>
          ) : null}
          <p className="pt-1 text-xs text-muted-foreground">
            Not ready to sell? <Link href="/browse" className="font-semibold text-primary underline underline-offset-4">Keep browsing</Link> instead.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
