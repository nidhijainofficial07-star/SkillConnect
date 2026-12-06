
import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { AuthShell } from "@/components/auth/AuthShell";
import { useApp, useSession } from "@/context/app-store";
import { dashboardPath } from "@/hooks/use-mode-switch";
import { signOutFromSupabase } from "@/lib/supabase-auth";

export const Route = createFileRoute("/logout")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Log out — SkillConnect" },
      { name: "description", content: "Log out of SkillConnect." },
      { property: "og:title", content: "Log out — SkillConnect" },
      { property: "og:description", content: "Log out of SkillConnect." },
    ],
  }),
  component: LogoutPage,
});

function LogoutPage() {
  const { logout } = useApp();
  const { user, mode } = useSession();
  const navigate = useNavigate();

  const [busy, setBusy] = useState(false);

  const handleLogout = async () => {
    setBusy(true);

    try {
      await signOutFromSupabase();

      logout();

      await navigate({ to: "/" });
    } catch (error) {
      console.error("Logout failed:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to log out. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title={user ? "Log out of SkillConnect?" : "You're logged out"}
      subtitle={user ? `Signed in as ${user.email}` : "See you again soon."}
    >
      {user ? (
        <div className="flex gap-3">
          <Button asChild variant="outline" className="flex-1">
            <Link to={dashboardPath(mode)}>Stay signed in</Link>
          </Button>

          <Button
            variant="destructive"
            className="flex-1"
            onClick={() => void handleLogout()}
            disabled={busy}
          >
            <LogOut />
            {busy ? "Logging out..." : "Logout"}
          </Button>
        </div>
      ) : (
        <Button asChild variant="hero" className="w-full">
          <Link to="/login">Log in again</Link>
        </Button>
      )}
    </AuthShell>
  );
}
