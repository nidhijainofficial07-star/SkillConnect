import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo, Pill, SampleDataNote } from "@/components/common/bits";
import { useLookup } from "@/context/app-store";
import { formatDate, formatINR } from "@/lib/format";
import type { Booking, Invoice } from "@/lib/types";

export function InvoiceView({ invoice, booking, showCommission = false, commissionRate = 0.1 }: { invoice: Invoice; booking: Booking; showCommission?: boolean; commissionRate?: number }) {
  const lookup = useLookup();
  const customer = lookup.user(booking.customerId);
  const provider = lookup.provider(booking.providerId);
  const rows = [
    ["Labour charges", invoice.labour],
    ["Material charges", invoice.materials],
    ["Visiting charges", invoice.visiting],
    ["Other charges", invoice.other],
    ["Additional approved charges", invoice.additional],
  ] as const;
  const commission = Math.round(invoice.total * commissionRate);
  const printInvoice = () => {
    document.body.classList.add("print-invoice");
    window.print();
    window.setTimeout(() => document.body.classList.remove("print-invoice"), 500);
  };
  return (
    <div>
      <div id="invoice-print" className="rounded-2xl border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-4">
          <div><Logo /><p className="mt-2 text-xs text-muted-foreground">SkillConnect Marketplace · Pune, India</p></div>
          <div className="text-right">
            <p className="font-display text-lg font-semibold">Invoice</p>
            <p className="font-mono text-sm">{invoice.id}</p>
            <p className="text-xs text-muted-foreground">Date: {formatDate(invoice.createdAt)}</p>
            <p className="text-xs text-muted-foreground">Booking: {booking.id}</p>
          </div>
        </div>
        <div className="grid gap-4 border-b py-4 text-sm sm:grid-cols-2">
          <div><p className="text-xs font-semibold uppercase text-muted-foreground">Billed to</p><p className="font-medium">{customer?.name}</p><p className="text-muted-foreground">{booking.address.line}, {booking.address.area}, {booking.address.city} {booking.address.pincode}</p></div>
          <div><p className="text-xs font-semibold uppercase text-muted-foreground">Service provider</p><p className="font-medium">{provider?.name}</p><p className="text-muted-foreground">{provider?.title} · {provider?.city}</p></div>
        </div>
        <p className="py-3 text-sm"><span className="text-muted-foreground">Service:</span> {invoice.description}</p>
        <table className="w-full text-sm">
          <tbody className="divide-y">
            {rows.map(([k, v]) => <tr key={k}><td className="py-2 text-muted-foreground">{k}</td><td className="py-2 text-right">{formatINR(v)}</td></tr>)}
            <tr className="font-semibold"><td className="py-3">Total amount</td><td className="py-3 text-right font-display text-xl">{formatINR(invoice.total)}</td></tr>
            {showCommission && (
              <>
                <tr><td className="py-2 text-muted-foreground">SkillConnect commission ({Math.round(commissionRate * 100)}%)</td><td className="py-2 text-right text-destructive">− {formatINR(commission)}</td></tr>
                <tr className="font-semibold text-success"><td className="py-2">Provider receives</td><td className="py-2 text-right">{formatINR(invoice.total - commission)}</td></tr>
              </>
            )}
          </tbody>
        </table>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <Pill tone={invoice.status === "paid" ? "success" : invoice.status === "approved" ? "info" : "warning"}>Payment status: {invoice.status === "paid" ? `Paid${invoice.paidAt ? ` on ${formatDate(invoice.paidAt)}` : ""}` : invoice.status === "approved" ? "Approved · awaiting payment" : "Awaiting approval"}</Pill>
          <SampleDataNote>Demo invoice — not a tax document</SampleDataNote>
        </div>
      </div>
      <Button variant="outline" size="sm" className="mt-3" onClick={printInvoice}><Printer /> Print / Download PDF</Button>
    </div>
  );
}
