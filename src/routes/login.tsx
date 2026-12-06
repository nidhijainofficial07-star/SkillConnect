
import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, LogIn, ShieldCheck, UserRound, BriefcaseBusiness } from "lucide-react";
import { z } from "zod";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell, FieldError } from "@/components/auth/AuthShell";
import { useApp } from "@/context/app-store";
import { signInAndLoadProfile } from "@/lib/supabase-auth";
import { dashboardPath } from "@/hooks/use-mode-switch";

type LoginMode = "customer" | "provider" | "admin";

export const Route = createFileRoute("/login")({
  validateSearch: z.object({ redirect: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Login — SkillConnect" },
      {
        name: "description",
        content: "Log in to manage bookings, messages and payments on SkillConnect.",
      },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { redirect } = Route.useSearch();
  const { syncSupabaseUser } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState<LoginMode>("customer");
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ id?: string; pw?: string }>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const doLogin = async (email: string, password: string) => {
    setFormError("");
    setBusy(true);

    try {
      const profile = await signInAndLoadProfile(email, password, remember);

      // Verify the selected login mode against actual Supabase roles.
      if (!profile.roles[mode]) {
        throw new Error(
          mode === "admin"
            ? "This account does not have Admin access."
            : `This account does not have ${mode} access.`,
        );
      }

      syncSupabaseUser(profile);

      navigate({
        to:
          mode === "admin"
            ? "/admin/dashboard"
            : redirect && redirect.startsWith("/")
              ? redirect
              : dashboardPath(mode),
      });
    } catch (error) {
      console.error("Login failed:", error);

      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to log in. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();

    const er: typeof errors = {};

    if (!id.trim()) er.id = "Enter your email address.";
    if (pw.length < 6) er.pw = "Password must be at least 6 characters.";

    setErrors(er);

    if (Object.keys(er).length) return;

    void doLogin(id, pw);
  };

  const modes: {
    id: LoginMode;
    label: string;
    icon: typeof UserRound;
  }[] = [
    { id: "customer", label: "Customer", icon: UserRound },
    { id: "provider", label: "Provider", icon: BriefcaseBusiness },
    { id: "admin", label: "Admin", icon: ShieldCheck },
  ];

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Choose your account type to continue to SkillConnect."
    >
      <div className="mb-5 grid grid-cols-3 gap-2">
        {modes.map((item) => {
          const Icon = item.icon;
          const selected = mode === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setMode(item.id);
                setFormError("");
              }}
              className={`flex flex-col items-center justify-center gap-2 rounded-xl border p-3 text-sm font-medium transition ${
                selected
                  ? "border-primary bg-primary/10 text-primary ring-1 ring-primary"
                  : "border-border text-muted-foreground hover:bg-muted"
              }`}
              aria-pressed={selected}
            >
              <Icon className="size-5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {mode === "admin" && (
        <div className="mb-4 rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm">
          <div className="flex items-center gap-2 font-semibold text-primary">
            <ShieldCheck className="size-4" />
            Administrator Login
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Restricted access. Only authorized Admin accounts can continue.
          </p>
        </div>
      )}

      <form onSubmit={submit} noValidate className="space-y-4">
        {formError && (
          <Alert variant="destructive">
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}

        <div>
          <Label htmlFor="id">Email address</Label>
          <Input
            id="id"
            type="email"
            className="mt-1.5 h-11"
            autoComplete="username"
            value={id}
            onChange={(e) => setId(e.target.value)}
            aria-invalid={!!errors.id}
            placeholder="you@example.com"
          />
          <FieldError msg={errors.id} />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <Label htmlFor="pw">Password</Label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <div className="relative mt-1.5">
            <Input
              id="pw"
              type={show ? "text" : "password"}
              className="h-11 pr-10"
              autoComplete="current-password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              aria-invalid={!!errors.pw}
            />

            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:text-foreground"
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>

          <FieldError msg={errors.pw} />
        </div>

        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={remember}
            onCheckedChange={(v) => setRemember(v === true)}
          />
          Remember me
        </label>

        <Button
          type="submit"
          variant="hero"
          size="lg"
          className="w-full"
          disabled={busy}
        >
          <LogIn />
          {busy ? "Logging in…" : `Login as ${mode === "admin" ? "Admin" : mode === "provider" ? "Provider" : "Customer"}`}
        </Button>

        {mode !== "admin" && (
          <p className="text-center text-sm text-muted-foreground">
            New to SkillConnect?{" "}
            <Link to="/signup" className="font-semibold text-primary hover:underline">
              Sign up
            </Link>
          </p>
        )}
      </form>
    </AuthShell>
  );
}
