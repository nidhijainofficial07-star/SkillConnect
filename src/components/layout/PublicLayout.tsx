import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Linkedin, Menu, Twitter, X, Youtube } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Logo } from "@/components/common/bits";
import { useSession } from "@/context/app-store";
import { dashboardPath } from "@/hooks/use-mode-switch";
import { cn } from "@/lib/utils";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/explore", label: "Explore Services" },
  { to: "/how-it-works", label: "How It Works" },
  { to: "/become-provider", label: "Become a Provider" },
  { to: "/about", label: "About Us" },
] as const;

export function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const { user, mode, hydrated } = useSession();
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: true }}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              activeProps={{ className: "text-primary" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          {hydrated && user ? (
            <Button asChild>
              <Link to={dashboardPath(mode)}>Go to dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost">
                <Link to="/login">Login</Link>
              </Button>
              <Button asChild variant="hero">
                <Link to="/signup">Sign Up</Link>
              </Button>
            </>
          )}
        </div>
        <button className="grid size-10 place-items-center rounded-lg border lg:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      <div className={cn("border-t bg-background lg:hidden", open ? "block" : "hidden")}>
        <nav className="container-page flex flex-col gap-1 py-3" aria-label="Mobile">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-secondary">
              {l.label}
            </Link>
          ))}
          <div className="mt-2 grid grid-cols-2 gap-2">
            {hydrated && user ? (
              <Button asChild className="col-span-2">
                <Link to={dashboardPath(mode)}>Go to dashboard</Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="outline">
                  <Link to="/login">Login</Link>
                </Button>
                <Button asChild variant="hero">
                  <Link to="/signup">Sign Up</Link>
                </Button>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

export function PublicFooter() {
  const cols = [
    { title: "SkillConnect", links: [{ to: "/about", label: "About SkillConnect" }, { to: "/how-it-works", label: "How It Works" }, { to: "/become-provider", label: "Become a Provider" }, { to: "/explore", label: "Explore Services" }] },
    { title: "Support", links: [{ to: "/help", label: "Help and Support" }, { to: "/contact", label: "Contact" }, { to: "/help", label: "Customer Support" }] },
    { title: "Legal", links: [{ to: "/terms", label: "Terms and Conditions" }, { to: "/privacy", label: "Privacy Policy" }, { to: "/refund-policy", label: "Cancellation and Refund Policy" }] },
  ] as const;
  return (
    <footer className="mt-20 bg-brand-deep text-on-brand-muted">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo tone="light" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">Connecting Skills. Creating Opportunities. Find trusted professionals for urgent repairs and planned services across India.</p>
          <div className="mt-5 flex gap-2">
            {[Instagram, Facebook, Twitter, Linkedin, Youtube].map((Icon, i) => (
              <a key={i} href="mailto:support@skillconnect.in" aria-label="Contact SkillConnect for social updates" className="grid size-9 place-items-center rounded-full border border-on-brand/20 transition-colors hover:bg-on-brand/10">
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <h3 className="font-display text-sm font-semibold text-on-brand">{c.title}</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {c.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="transition-colors hover:text-on-brand">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-on-brand/10">
        <div className="container-page flex flex-col gap-2 py-5 text-xs sm:flex-row sm:justify-between">
          <p>© 2026 SkillConnect. Frontend prototype — all people, reviews and transactions shown are sample data.</p>
          <p>support@skillconnect.in · Pune, India</p>
        </div>
      </div>
    </footer>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
