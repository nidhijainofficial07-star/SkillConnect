
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell, FieldError } from "@/components/auth/AuthShell";
import { sendPasswordResetEmail } from "@/lib/supabase-auth";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Forgot password — SkillConnect" },
      { name: "description", content: "Reset your SkillConnect password." },
      { property: "og:title", content: "Forgot password — SkillConnect" },
      { property: "og:description", content: "Reset your SkillConnect password." },
    ],
  }),
  component: Forgot,
});

function Forgot() {
  const [email, setEmail] = useState("");
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setErr("Enter your email address.");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      setErr("Enter a valid email address.");
      return;
    }

    setErr("");
    setBusy(true);

    try {
      await sendPasswordResetEmail(normalizedEmail);

      setSent(true);
    } catch (error) {
      console.error("Password reset request failed:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to send the reset email. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="Enter your registered email address and we'll send you a reset link."
    >
      {sent ? (
        <div className="space-y-4">
          <div className="flex gap-3 rounded-xl bg-success-soft p-4 text-sm text-success">
            <MailCheck className="size-5 shrink-0" />
            If an account exists for this email, you'll receive a password reset link. Please check your inbox and spam folder.
          </div>

          <Button asChild variant="hero" size="lg" className="w-full">
            <Link to="/login">Back to login</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <div>
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="mt-1.5 h-11"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErr("");
              }}
              aria-invalid={!!err}
            />
            <FieldError msg={err} />
          </div>

          <Button
            type="submit"
            variant="hero"
            size="lg"
            className="w-full"
            disabled={busy}
          >
            {busy ? "Sending..." : "Send reset link"}
          </Button>

          <p className="text-center text-sm">
            <Link to="/login" className="text-primary hover:underline">
              Back to login
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}
