import type { ReactNode } from "react";
import { PublicLayout } from "@/components/layout/PublicLayout";

export function InfoHero({ eyebrow, title, intro }: { eyebrow?: string; title: string; intro?: string }) {
  return (
    <section className="bg-gradient-soft">
      <div className="container-page py-14">
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-wider text-primary">{eyebrow}</p>}
        <h1 className="mt-2 max-w-3xl text-3xl font-semibold sm:text-4xl">{title}</h1>
        {intro && <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{intro}</p>}
      </div>
    </section>
  );
}

export function LegalPage({ title, updated, sections }: { title: string; updated: string; sections: { h: string; p: ReactNode }[] }) {
  return (
    <PublicLayout>
      <InfoHero eyebrow="Legal" title={title} intro={`Last updated ${updated}. This prototype text summarises intended policies and is not legal advice.`} />
      <div className="container-page max-w-3xl py-12">
        <div className="space-y-8">
          {sections.map((s, i) => (
            <section key={s.h}>
              <h2 className="text-lg font-semibold">{i + 1}. {s.h}</h2>
              <div className="mt-2 leading-relaxed text-muted-foreground">{s.p}</div>
            </section>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}
