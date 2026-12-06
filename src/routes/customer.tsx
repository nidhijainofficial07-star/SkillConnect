import { createFileRoute, Outlet } from "@tanstack/react-router";
import { DashboardShell, RoleGate } from "@/components/layout/DashboardShell";

export const Route = createFileRoute("/customer")({
  head: () => ({ meta: [{ name: "robots", content: "noindex" }] }),
  component: () => (
    <RoleGate role="customer">
      <DashboardShell role="customer">
        <Outlet />
      </DashboardShell>
    </RoleGate>
  ),
});
