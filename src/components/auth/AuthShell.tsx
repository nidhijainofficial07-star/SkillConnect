import type { ReactNode } from "react";
import { BadgeCheck, CreditCard, MessageSquare } from "lucide-react";
import { Logo } from "@/components/common/bits";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-brand p-10 text-on-brand lg:flex">
        <Logo tone="light" />
        <div>
          <h2 className="max-w-md text-3xl font-semibold leading-tight">Connecting Skills. Creating Opportunities.</h2>
          <ul className="mt-8 space-y-4 text-on-brand-muted">
            {[
              { icon: BadgeCheck, t: "Separate identity, document and skill checks" },
              { icon: MessageSquare, t: "Chat and call in-app — numbers stay private" },
              { icon: CreditCard, t: "Transparent quotations and in-app payments" },
            ].map((x) => (
              <li key={x.t} className="flex items-center gap-3"><x.icon className="size-5 text-brand-lavender" /> {x.t}</li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-on-brand-muted">Frontend prototype — sign-in is simulated in your browser.</p>
        <div className="absolute -right-24 -top-24 size-80 rounded-full bg-brand-lavender/20 blur-3xl" aria-hidden />
      </aside>
      <main className="flex items-center justify-center bg-background px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-2 text-muted-foreground">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}

export function FieldError({ msg }: { msg?: string | undefined }) {
  return msg ? <p className="mt-1 text-xs text-destructive" role="alert">{msg}</p> : null;
}
