
import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { MailCheck, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "@/components/auth/AuthShell";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/verify")({
  validateSearch: z.object({
    intent: z.enum(["provider", "customer"]).optional(),
  }),
  head: () => ({
    meta: [
      { title: "Verify your account — SkillConnect" },
      { name: "description", content: "Verify your email address." },
    ],
  }),
  component: VerifyPage,
});

function VerifyPage() {
  const { intent } = Route.useSearch();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [isChecking, setIsChecking] = useState(true);
  const [isVerified, setIsVerified] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const checkVerification = async () => {
      const { data, error } = await supabase.auth.getUser();

      if (!mounted) return;

      if (error) {
        console.error("Verification check failed:", error.message);
      }

      const authUser = data.user;

      if (authUser?.email) {
        setEmail(authUser.email);
      }

      if (authUser?.email_confirmed_at) {
        setIsVerified(true);
      }

      setIsChecking(false);
    };

    void checkVerification();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;

      if (session?.user.email) {
        setEmail(session.user.email);
      }

      if (session?.user.email_confirmed_at) {
        setIsVerified(true);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const resendEmail = async () => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }

    setError("");
    setIsResending(true);

    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: normalizedEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/verify`,
        },
      });

      if (error) throw error;

      toast.success("Verification email sent", {
        description: "Please check your inbox.",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to resend the verification email.",
      );
    } finally {
      setIsResending(false);
    }
  };

  return (
    <AuthShell
      title={isVerified ? "Email verified!" : "Verify your account"}
      subtitle={
        isVerified
          ? "Your email address has been successfully verified."
          : "Check your inbox for the verification link sent by SkillConnect."
      }
    >
      <div className="space-y-5">
        <div className="flex items-center gap-3 rounded-xl bg-secondary/60 p-4 text-sm">
          {isVerified ? (
            <CheckCircle2 className="size-6 shrink-0 text-primary" />
          ) : (
            <MailCheck className="size-6 shrink-0 text-primary" />
          )}

          <span>
            {isVerified
              ? "Your email verification is complete. Mobile verification will be handled separately."
              : "Open the verification email and click the link to confirm your email address."}
          </span>
        </div>

        {isChecking && (
          <p className="text-center text-sm text-muted-foreground">
            Checking verification status...
          </p>
        )}

        {!isVerified && (
          <>
            <div className="space-y-2">
              <Label htmlFor="verification-email">Email address</Label>
              <Input
                id="verification-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button
              variant="hero"
              size="lg"
              className="w-full"
              onClick={resendEmail}
              disabled={isResending || isChecking}
            >
              {isResending ? "Sending..." : "Resend verification email"}
            </Button>
          </>
        )}

        {isVerified && (
          <Button
            variant="hero"
            size="lg"
            className="w-full"
            onClick={() =>
              void navigate({
                to: "/get-started",
                search: { intent },
              })
            }
          >
            Continue
          </Button>
        )}
      </div>
    </AuthShell>
  );
}
