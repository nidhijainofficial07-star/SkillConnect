
import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { z } from "zod";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell, FieldError } from "@/components/auth/AuthShell";
import { signUpWithEmail } from "@/lib/supabase-auth";

export const Route = createFileRoute("/signup")({
  validateSearch: z.object({ intent: z.enum(["provider", "customer"]).optional() }),
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Sign Up — SkillConnect" },
      {
        name: "description",
        content: "Create a free SkillConnect account to hire professionals or offer your services.",
      },
      { property: "og:title", content: "Sign Up — SkillConnect" },
      { property: "og:description", content: "Create a free SkillConnect account." },
    ],
  }),
  component: SignupPage,
});

function SignupPage() {
  const { intent } = Route.useSearch();
  const navigate = useNavigate();

  const [f, setF] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });

  const [terms, setTerms] = useState(false);
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const er: Record<string, string> = {};

    if (f.name.trim().length < 2) {
      er["name"] = "Enter your full name.";
    }

    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) {
      er["email"] = "Enter a valid email address.";
    }

    if (!/^(\+91[\s-]?)?[6-9]\d{4}\s?\d{5}$/.test(f.phone.trim())) {
      er["phone"] = "Enter a valid 10-digit Indian mobile number.";
    }

    if (f.password.length < 8) {
      er["password"] = "Use at least 8 characters.";
    } else if (!/\d/.test(f.password) || !/[a-zA-Z]/.test(f.password)) {
      er["password"] = "Include at least one letter and one number.";
    }

    if (f.confirm !== f.password) {
      er["confirm"] = "Passwords don't match.";
    }

    if (!terms) {
      er["terms"] = "Please accept the terms to continue.";
    }

    setErrors(er);
    setFormError("");

    if (Object.keys(er).length) return;

    setIsSubmitting(true);

    try {
      await signUpWithEmail({
        name: f.name,
        email: f.email,
        phone: f.phone,
        password: f.password,
      });

      await navigate({
        to: "/verify",
        search: { intent },
      });
    } catch (error) {
      console.error("Signup failed:", error);

      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to create your account. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const field = (
    k: keyof typeof f,
    label: string,
    type = "text",
    auto?: string,
  ) => (
    <div>
      <Label htmlFor={k}>{label}</Label>
      <Input
        id={k}
        type={type}
        autoComplete={auto}
        className="mt-1.5 h-11"
        value={f[k]}
        onChange={(e) => setF({ ...f, [k]: e.target.value })}
        aria-invalid={!!errors[k]}
      />
      <FieldError msg={errors[k]} />
    </div>
  );

  return (
    <AuthShell
      title="Create your account"
      subtitle={
        intent === "provider"
          ? "Start by creating your account — you'll set up your provider profile next."
          : "Join SkillConnect in less than a minute."
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {formError && (
          <Alert variant="destructive">
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}

        {field("name", "Full name", "text", "name")}
        {field("email", "Email", "email", "email")}
        {field("phone", "Mobile number", "tel", "tel")}

        <div>
          <Label htmlFor="password">Password</Label>
          <div className="relative mt-1.5">
            <Input
              id="password"
              type={show ? "text" : "password"}
              autoComplete="new-password"
              className="h-11 pr-10"
              value={f.password}
              onChange={(e) => setF({ ...f, password: e.target.value })}
              aria-invalid={!!errors["password"]}
            />

            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted-foreground"
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>

          <FieldError msg={errors["password"]} />
        </div>

        {field(
          "confirm",
          "Confirm password",
          show ? "text" : "password",
          "new-password",
        )}

        <div>
          <label className="flex items-start gap-2 text-sm">
            <Checkbox
              checked={terms}
              onCheckedChange={(v) => setTerms(v === true)}
              className="mt-0.5"
            />

            <span>
              I agree to the{" "}
              <Link to="/terms" className="text-primary underline">
                Terms and Conditions
              </Link>{" "}
              and{" "}
              <Link to="/privacy" className="text-primary underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          <FieldError msg={errors["terms"]} />
        </div>

        <Button
          type="submit"
          variant="hero"
          size="lg"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Creating account..." : "Create account"}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            Login
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
