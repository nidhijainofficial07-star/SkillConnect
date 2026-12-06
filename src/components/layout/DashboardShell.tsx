import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { ArrowLeftRight, Bell, ChevronDown, LogOut, Menu, Settings, ShieldAlert, User as UserIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { LoadingState, Logo, UserAvatar } from "@/components/common/bits";
import { useApp, useSession } from "@/context/app-store";
import { useModeSwitch, dashboardPath } from "@/hooks/use-mode-switch";
import { cn } from "@/lib/utils";
import type { Mode } from "@/lib/types";
import { ADMIN_NAV, CUSTOMER_NAV, PROVIDER_NAV, type NavItem } from "./nav-config";

const NAVS: Record<Mode, NavItem[]> = { customer: CUSTOMER_NAV, provider: PROVIDER_NAV, admin: ADMIN_NAV };
const MODE_LABEL: Record<Mode, string> = { customer: "Customer Mode", provider: "Provider Mode", admin: "Admin Panel" };

export function useLogout() {
  const { logout } = useApp();
  const navigate = useNavigate();
  return () => {
    logout();
    void navigate({ to: "/" });
  };
}

function SidebarNav({ role, onNavigate, onSwitch, onLogout }: { role: Mode; onNavigate?: () => void; onSwitch: () => void; onLogout: () => void }) {
  const { state } = useApp();
  const { user } = useSession();
  const unread = user ? state.notifications.filter((n) => n.userId === user.id && n.audience === role && !n.read).length : 0;
  return (
    <nav className="flex h-full flex-col" aria-label={`${MODE_LABEL[role]} navigation`}>
      <div className="px-5 py-5">
        <Logo />
        <span className={cn("mt-3 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider", role === "provider" ? "bg-brand-deep text-on-brand" : role === "admin" ? "bg-foreground text-background" : "bg-secondary text-primary")}>
          {MODE_LABEL[role]}
        </span>
      </div>
      <ul className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
        {NAVS[role].map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              onClick={onNavigate}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "!bg-secondary !text-primary" }}
            >
              <item.icon className="size-4.5 shrink-0" />
              <span className="flex-1">{item.label}</span>
              {item.label === "Notifications" && unread > 0 && (
                <span className="rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground">{unread}</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
      <div className="space-y-1 border-t px-3 py-3">
        {role !== "admin" && (
          <button onClick={onSwitch} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-primary transition-colors hover:bg-secondary">
            <ArrowLeftRight className="size-4.5" /> Switch to {role === "customer" ? (user?.roles.provider ? "Provider Mode" : "Provider Mode (set up)") : "Customer Mode"}
          </button>
        )}
        <button onClick={onLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive-soft hover:text-destructive">
          <LogOut className="size-4.5" /> Logout
        </button>
      </div>
    </nav>
  );
}

export function DashboardShell({ role, children }: { role: Mode; children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const { state } = useApp();
  const { user } = useSession();
  const switchTo = useModeSwitch();
  const doLogout = useLogout();
  const unread = user ? state.notifications.filter((n) => n.userId === user.id && n.audience === role && !n.read).length : 0;
  const onSwitch = () => {
    setMobileOpen(false);
    switchTo(role === "customer" ? "provider" : "customer");
  };
  const onLogout = () => {
    setMobileOpen(false);
    setLogoutOpen(true);
  };
  const base = role === "admin" ? "/admin" : `/${role}`;

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r bg-sidebar lg:block">
        <SidebarNav role={role} onSwitch={onSwitch} onLogout={onLogout} />
      </aside>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation</SheetTitle>
          </SheetHeader>
          <SidebarNav role={role} onNavigate={() => setMobileOpen(false)} onSwitch={onSwitch} onLogout={onLogout} />
        </SheetContent>
      </Sheet>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur-md">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button className="grid size-10 place-items-center rounded-lg border lg:hidden" aria-label="Open navigation" onClick={() => setMobileOpen(true)}>
              <Menu className="size-5" />
            </button>
            <div className="lg:hidden">
              <Logo className="[&>span:last-child]:hidden sm:[&>span:last-child]:inline" />
            </div>
            <div className="flex-1" />
            {role !== "admin" && (
              <div className="hidden items-center rounded-full border bg-card p-1 sm:flex" role="group" aria-label="Switch mode">
                {(["customer", "provider"] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => m !== role && switchTo(m)}
                    className={cn("rounded-full px-3 py-1.5 text-xs font-semibold transition-colors", m === role ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
                    aria-pressed={m === role}
                  >
                    {m === "customer" ? "Customer" : "Provider"}
                  </button>
                ))}
              </div>
            )}
            {role !== "admin" && (
              <Link to={role === "provider" ? "/provider/notifications" : "/customer/notifications"} className="relative grid size-10 place-items-center rounded-full border bg-card transition-colors hover:bg-secondary" aria-label={`Notifications${unread ? ` (${unread} unread)` : ""}`}>
                <Bell className="size-4.5" />
                {unread > 0 && <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">{unread}</span>}
              </Link>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-2 transition-colors hover:bg-secondary">
                <UserAvatar name={user?.name ?? "User"} src={user?.avatar} size="sm" />
                <span className="hidden max-w-32 truncate text-sm font-medium md:block">{user?.name.split(" ")[0]}</span>
                <ChevronDown className="size-4 text-muted-foreground" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <p className="truncate">{user?.name}</p>
                  <p className="truncate text-xs font-normal text-muted-foreground">{user?.email}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {role !== "admin" && (
                  <>
                    <DropdownMenuItem asChild>
                      <Link to={role === "provider" ? "/provider/profile" : "/customer/profile"}>
                        <UserIcon /> My Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={role === "provider" ? "/provider/settings" : "/customer/settings"}>
                        <Settings /> Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={onSwitch}>
                      <ArrowLeftRight /> Switch to {role === "customer" ? "Provider" : "Customer"} Mode
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </>
                )}
                <DropdownMenuItem onSelect={onLogout} className="text-destructive focus:text-destructive">
                  <LogOut /> Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="animate-fade-up px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>

      <ConfirmDialog
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        title="Log out of SkillConnect?"
        description="You'll need to sign in again to manage bookings, messages and payments."
        confirmLabel="Logout"
        destructive
        onConfirm={doLogout}
      />
    </div>
  );
}

/** Simulated route protection: requires a demo session and the right role. */
export function RoleGate({ role, children, requireRole = true }: { role: Mode; children: ReactNode; requireRole?: boolean }) {
  const { hydrated, user, session } = useSession();
  const { switchMode } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (hydrated && !user) void navigate({ to: "/login", search: { redirect: location.pathname } });
  }, [hydrated, user, navigate, location.pathname]);

  const allowed = !!user && (role === "admin" ? user.roles.admin : role === "provider" ? user.roles.provider : user.roles.customer);

  useEffect(() => {
    if (user && allowed && session && session.mode !== role) switchMode(role);
  }, [user, allowed, session, role, switchMode]);

  if (!hydrated || !user) return <LoadingState label="Loading your account…" className="min-h-screen" />;

  if (requireRole && !allowed) {
    return (
      <div className="grid min-h-screen place-items-center bg-gradient-soft px-4">
        <div className="surface max-w-md p-8 text-center">
          <span className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
            <ShieldAlert className="size-6" />
          </span>
          {role === "provider" ? (
            <>
              <h1 className="text-xl font-semibold">Provider Mode isn't active yet</h1>
              <p className="mt-2 text-sm text-muted-foreground">Set up your professional profile to receive bookings. Your customer account stays exactly as it is.</p>
              <div className="mt-6 flex justify-center gap-2">
                <Button asChild variant="outline">
                  <Link to={dashboardPath(user.roles.admin ? "admin" : "customer")}>Back to dashboard</Link>
                </Button>
                <Button asChild variant="hero">
                  <Link to="/provider/onboarding">Become a provider</Link>
                </Button>
              </div>
            </>
          ) : (
            <>
              <h1 className="text-xl font-semibold">You don't have access to this area</h1>
              <p className="mt-2 text-sm text-muted-foreground">This section is for {role === "admin" ? "administrators" : "customers"}. You're signed in as {user.name}.</p>
              <Button asChild className="mt-6">
                <Link to={dashboardPath(user.roles.admin ? "admin" : user.roles.provider ? "provider" : "customer")}>Go to my dashboard</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
