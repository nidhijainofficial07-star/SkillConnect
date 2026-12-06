import { createFileRoute, Outlet, useLocation } from "@tanstack/react-router";
import { DashboardShell, RoleGate } from "@/components/layout/DashboardShell";
import { Logo } from "@/components/common/bits";

export const Route = createFileRoute("/provider")({
  head: () => ({ meta: [{ name: "robots", content: "noindex" }] }),
  component: ProviderLayout,
});

function ProviderLayout() {
  const { pathname } = useLocation();
  if (pathname.startsWith("/provider/onboarding")) {
    // Onboarding is available before Provider Mode is activated.
    return (
      <RoleGate role="provider" requireRole={false}>
        <div className="min-h-screen bg-gradient-soft">
          <header className="border-b bg-background/80 backdrop-blur">
            <div className="container-page flex h-16 items-center">
              <Logo />
            </div>
          </header>
          <main className="container-page py-8">
            <Outlet />
          </main>
        </div>
      </RoleGate>
    );
  }
  return (
    <RoleGate role="provider">
      <DashboardShell role="provider">
        <Outlet />
      </DashboardShell>
    </RoleGate>
  );
}
