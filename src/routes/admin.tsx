import { createFileRoute, Outlet } from "@tanstack/react-router";
import { DashboardShell, RoleGate } from "@/components/layout/DashboardShell";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ name: "robots", content: "noindex" }] }),
  component: () => (
    <RoleGate role="admin">
      <DashboardShell role="admin">
        <Outlet />
      </DashboardShell>
    </RoleGate>
  ),
});
