import { createFileRoute, Link } from "@tanstack/react-router";
import { Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader, SectionCard, StatCard, SampleDataNote } from "@/components/common/bits";
import { useApp, useSession } from "@/context/app-store";
import { formatINR } from "@/lib/format";
import { TransactionsTable } from "@/components/payment/Finance";
export const Route = createFileRoute("/customer/payments")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Payments & Transactions — SkillConnect" },
      { name: "description", content: "Your payment history and invoices." },
      { property: "og:title", content: "Payments & Transactions — SkillConnect" },
      { property: "og:description", content: "Your payment history and invoices." },
    ],
  }),
  component: Payments,
});
function Payments() {
  const { state } = useApp();
  const { user } = useSession();
  const tx = state.transactions.filter((t) => t.customerId === user?.id);
  const unpaid = state.invoices.filter(
    (i) =>
      i.status !== "paid" &&
      state.bookings.some((b) => b.id === i.bookingId && b.customerId === user?.id),
  );
  return (
    <div className="space-y-6">
      <PageHeader title="Payments & transactions" />
      <SampleDataNote>Simulated payments — no real money moves</SampleDataNote>
      <StatCard
        label="Total paid"
        value={formatINR(
          tx.filter((t) => t.status === "success").reduce((s, t) => s + t.amount, 0),
        )}
        icon={Wallet}
      />
      <SectionCard title="Unpaid invoices">
        {unpaid.length ? (
          unpaid.map((i) => (
            <div key={i.id} className="flex justify-between border-b py-3">
              <span>
                {i.id} · {formatINR(i.total)}
              </span>
              <Button asChild size="sm">
                <Link to="/customer/bookings/$bookingId" params={{ bookingId: i.bookingId }}>
                  Review & pay
                </Link>
              </Button>
            </div>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">No unpaid invoices.</p>
        )}
      </SectionCard>
      <SectionCard title="Transaction history">
        <TransactionsTable transactions={tx} />
      </SectionCard>
    </div>
  );
}
