
import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell, FieldError } from "@/components/auth/AuthShell";
import { updateSupabasePassword } from "@/lib/supabase-auth";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/reset-password")({
  validateSearch: z.object({}),
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Reset password — SkillConnect" },
      {
        name: "description",
        content: "Choose a new password for your SkillConnect account.",
      },
      { property: "og:title", content: "Reset password — SkillConnect" },
      { property: "og:description", content: "Choose a new password." },
    ],
  }),
  component: Reset,
});

function Reset() {
  const navigate = useNavigate();

  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    const er: Record<string, string> = {};

    if (pw.length < 8) {
      er['pw'] = "Use at least 8 characters.";
    }

    if (confirm !== pw) {
      er['confirm'] = "Passwords don't match.";
    }

    setErrors(er);

    if (Object.keys(er).length) return;

    setBusy(true);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!session) {
        throw new Error(
          "Your password reset link is invalid or expired. Please request a new one.",
        );
      }

      await updateSupabasePassword(pw);

      await supabase.auth.signOut();

      toast.success("Password updated. Please log in with your new password.");

      await navigate({ to: "/login" });
    } catch (error) {
      console.error("Password update failed:", error);

      setErrors({
        pw:
          error instanceof Error
            ? error.message
            : "Unable to update your password. Please try again.",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Set a new password"
      subtitle="Choose a new password for your SkillConnect account."
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        <div>
          <Label htmlFor="npw">New password</Label>
          <Input
            id="npw"
            type="password"
            autoComplete="new-password"
            className="mt-1.5 h-11"
            value={pw}
            onChange={(e) => {
              setPw(e.target.value);
              setErrors((prev) => ({ ...prev, pw: "" }));
            }}
          />
          <FieldError msg={errors['pw']} />
        </div>

        <div>
          <Label htmlFor="cpw">Confirm new password</Label>
          <Input
            id="cpw"
            type="password"
            autoComplete="new-password"
            className="mt-1.5 h-11"
            value={confirm}
            onChange={(e) => {
              setConfirm(e.target.value);
              setErrors((prev) => ({ ...prev, confirm: "" }));
            }}
          />
          <FieldError msg={errors['confirm']} />
        </div>

        <Button
          type="submit"
          variant="hero"
          size="lg"
          className="w-full"
          disabled={busy}
        >
          {busy ? "Updating..." : "Update password"}
        </Button>

        <p className="text-center text-sm">
          <Link to="/login" className="text-primary hover:underline">
            Back to login
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
