import { required } from "@/lib/invariant";
import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeftRight, LogOut, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { PageHeader, SectionCard } from "@/components/common/bits";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useApp, useSession } from "@/context/app-store";
import { useModeSwitch } from "@/hooks/use-mode-switch";
import type { NotificationCategory } from "@/lib/types";
import { AddressBook } from "./AddressBook";

export function SettingsPanel({ role }: { role: "customer" | "provider" }) {
  const { updateUser, changePassword, deactivateAccount, logout, resetDemo } = useApp();
  const { user } = useSession();
  const navigate = useNavigate();
  const switchTo = useModeSwitch();
  const u = required(user);
  const [info, setInfo] = useState({ name: u.name, email: u.email, phone: u.phone });
  const [pw, setPw] = useState({ cur: "", next: "", confirm: "" });
  const [pwErr, setPwErr] = useState("");
  const [deact, setDeact] = useState(false);
  const [reset, setReset] = useState(false);
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Settings" />
      <SectionCard title="Personal information">
        <div className="grid gap-3 sm:grid-cols-3">
          {(["name", "email", "phone"] as const).map((k) => (
            <div key={k}>
              <Label htmlFor={`s-${k}`} className="capitalize">
                {k}
              </Label>
              <Input
                id={`s-${k}`}
                className="mt-1.5"
                value={info[k]}
                onChange={(e) => setInfo({ ...info, [k]: e.target.value })}
              />
            </div>
          ))}
        </div>
        <Button
          className="mt-4"
          onClick={() => {
            if (info.name.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(info.email)) {
              toast.error("Enter a valid name and email.");
              return;
            }
            updateUser(u.id, info);
            toast.success("Profile updated");
          }}
        >
          Save changes
        </Button>
      </SectionCard>
      <SectionCard title="Change password">
        <div className="grid gap-3 sm:grid-cols-3">
          {(["cur", "next", "confirm"] as const).map((k) => (
            <div key={k}>
              <Label htmlFor={`pw-${k}`}>
                {{ cur: "Current", next: "New", confirm: "Confirm new" }[k]}
              </Label>
              <Input
                id={`pw-${k}`}
                type="password"
                className="mt-1.5"
                value={pw[k]}
                onChange={(e) => setPw({ ...pw, [k]: e.target.value })}
              />
            </div>
          ))}
        </div>
        {pwErr && <p className="mt-2 text-sm text-destructive">{pwErr}</p>}
        <Button
          className="mt-4"
          variant="outline"
          onClick={() => {
            if (pw.next.length < 8) return setPwErr("New password must be at least 8 characters.");
            if (pw.next !== pw.confirm) return setPwErr("Passwords don't match.");
            const r = changePassword(u.id, pw.cur, pw.next);
            if (!r.ok) return setPwErr(r.error);
            setPwErr("");
            setPw({ cur: "", next: "", confirm: "" });
            toast.success("Password changed");
          }}
        >
          Update password
        </Button>
      </SectionCard>
      <SectionCard title="Notification preferences">
        <div className="space-y-3">
          {(Object.keys(u.notificationPrefs) as NotificationCategory[]).map((k) => (
            <div key={k} className="flex items-center justify-between">
              <Label htmlFor={`np-${k}`} className="capitalize">
                {k} updates
              </Label>
              <Switch
                id={`np-${k}`}
                checked={u.notificationPrefs[k]}
                onCheckedChange={(v) =>
                  updateUser(u.id, { notificationPrefs: { ...u.notificationPrefs, [k]: v } })
                }
              />
            </div>
          ))}
        </div>
      </SectionCard>
      <SectionCard title="Privacy & security">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="pv-1">Show my full last name to providers</Label>
            <Switch
              id="pv-1"
              checked={u.privacy.showLastName}
              onCheckedChange={(v) =>
                updateUser(u.id, { privacy: { ...u.privacy, showLastName: v } })
              }
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="pv-2">Share anonymised activity to improve recommendations</Label>
            <Switch
              id="pv-2"
              checked={u.privacy.shareActivity}
              onCheckedChange={(v) =>
                updateUser(u.id, { privacy: { ...u.privacy, shareActivity: v } })
              }
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Your phone number is never shown to other users. Email{" "}
            {u.emailVerified ? "verified" : "not verified"} · Mobile{" "}
            {u.phoneVerified ? "verified" : "not verified"}.
          </p>
        </div>
      </SectionCard>
      {role === "customer" && (
        <SectionCard title="Saved addresses">
          <AddressBook />
        </SectionCard>
      )}
      <SectionCard title="Account">
        <div className="flex flex-wrap gap-2">
          <Button
            variant="soft"
            onClick={() => switchTo(role === "customer" ? "provider" : "customer")}
          >
            <ArrowLeftRight /> Switch to {role === "customer" ? "Provider" : "Customer"} Mode
          </Button>
          <Button asChild variant="outline">
            <Link to="/help">Help & support</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link to="/terms">Terms</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link to="/privacy">Privacy policy</Link>
          </Button>
          <Button variant="outline" onClick={() => setReset(true)}>
            <RotateCcw /> Reset demo data
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              logout();
              void navigate({ to: "/" });
            }}
          >
            <LogOut /> Logout
          </Button>
          <Button variant="destructive" onClick={() => setDeact(true)}>
            Deactivate account
          </Button>
        </div>
      </SectionCard>
      <ConfirmDialog
        open={deact}
        onOpenChange={setDeact}
        title="Deactivate your account?"
        description="You'll be logged out and won't be able to sign in again in this demo."
        confirmLabel="Deactivate"
        destructive
        onConfirm={() => {
          deactivateAccount(u.id);
          void navigate({ to: "/" });
          toast("Account deactivated");
        }}
      />
      <ConfirmDialog
        open={reset}
        onOpenChange={setReset}
        title="Reset all demo data?"
        description="Bookings, messages and changes made in this browser will be restored to the original sample data."
        confirmLabel="Reset"
        onConfirm={() => {
          resetDemo();
          toast.success("Demo data reset");
        }}
      />
    </div>
  );
}
