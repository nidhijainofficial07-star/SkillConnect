import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { useApp, useSession } from "@/context/app-store";

/** One account, two modes: switch between Customer and Provider dashboards. */
export function useModeSwitch() {
  const { switchMode } = useApp();
  const { user } = useSession();
  const navigate = useNavigate();
  return (target: "customer" | "provider") => {
    if (!user) {
      void navigate({ to: "/login" });
      return;
    }
    if (target === "provider" && !user.roles.provider) {
      toast("Set up your provider profile", { description: "A few steps and you can start receiving bookings." });
      void navigate({ to: "/provider/onboarding" });
      return;
    }
    switchMode(target);
    toast.success(target === "provider" ? "Switched to Provider Mode" : "Switched to Customer Mode");
    void navigate({ to: target === "provider" ? "/provider/dashboard" : "/customer/dashboard" });
  };
}

export function dashboardPath(mode: string | undefined): "/customer/dashboard" | "/provider/dashboard" | "/admin/dashboard" {
  return mode === "provider" ? "/provider/dashboard" : mode === "admin" ? "/admin/dashboard" : "/customer/dashboard";
}
