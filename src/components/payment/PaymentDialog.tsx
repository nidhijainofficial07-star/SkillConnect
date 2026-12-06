import { useState } from "react";
import { Building2, CheckCircle2, CreditCard, Loader2, ShieldCheck, Smartphone, Wallet, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useApp } from "@/context/app-store";
import { formatDateTime, formatINR } from "@/lib/format";
import type { Invoice, PaymentMethod, Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";

const METHODS: { id: PaymentMethod; label: string; icon: typeof Smartphone; hint: string }[] = [
  { id: "upi", label: "UPI", icon: Smartphone, hint: "GPay, PhonePe, Paytm, BHIM" },
  { id: "card", label: "Credit / Debit card", icon: CreditCard, hint: "Visa, Mastercard, RuPay" },
  { id: "netbanking", label: "Net banking", icon: Building2, hint: "All major banks" },
  { id: "wallet", label: "Wallets", icon: Wallet, hint: "Other supported methods" },
];

type Stage = "confirm" | "processing" | "success" | "failed";

/** Simulated checkout. No gateway is connected — the UI says so at every stage. */
export function PaymentDialog({ invoice, open, onOpenChange }: { invoice: Invoice; open: boolean; onOpenChange: (o: boolean) => void }) {
  const { payInvoice } = useApp();
  const [method, setMethod] = useState<PaymentMethod>("upi");
  const [upi, setUpi] = useState("");
  const [simulateFail, setSimulateFail] = useState(false);
  const [stage, setStage] = useState<Stage>("confirm");
  const [tx, setTx] = useState<Transaction | null>(null);
  const [err, setErr] = useState("");

  const pay = () => {
    if (method === "upi" && !/^[\w.-]+@[\w]+$/.test(upi)) return setErr("Enter a valid UPI ID, e.g. name@okaxis");
    setErr("");
    setStage("processing");
    window.setTimeout(() => {
      const t = payInvoice(invoice.id, method, simulateFail ? "failed" : "success");
      setTx(t ?? null);
      setStage(simulateFail ? "failed" : "success");
    }, 1600);
  };
  const close = (o: boolean) => {
    onOpenChange(o);
    if (!o) window.setTimeout(() => { setStage("confirm"); setSimulateFail(false); }, 200);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => stage !== "processing" && close(o)}>
      <DialogContent className="sm:max-w-md">
        {stage === "confirm" && (
          <>
            <DialogHeader>
              <DialogTitle>Pay {formatINR(invoice.total)}</DialogTitle>
              <DialogDescription>Invoice {invoice.id}. No platform fee is added to your bill.</DialogDescription>
            </DialogHeader>
            <div className="space-y-2" role="radiogroup" aria-label="Payment method">
              {METHODS.map((m) => (
                <button key={m.id} type="button" role="radio" aria-checked={method === m.id} onClick={() => setMethod(m.id)} className={cn("flex w-full items-center gap-3 rounded-xl border-2 p-3 text-left transition-colors", method === m.id ? "border-primary bg-secondary/50" : "border-border hover:border-primary/40")}>
                  <m.icon className="size-5 text-primary" />
                  <span className="flex-1"><span className="block text-sm font-semibold">{m.label}</span><span className="text-xs text-muted-foreground">{m.hint}</span></span>
                </button>
              ))}
            </div>
            {method === "upi" && (
              <div><Label htmlFor="upi">UPI ID</Label><Input id="upi" className="mt-1.5" value={upi} onChange={(e) => setUpi(e.target.value)} placeholder="aarav@okaxis" />{err && <p className="mt-1 text-xs text-destructive">{err}</p>}</div>
            )}
            <div className="flex items-center justify-between rounded-xl bg-warning-soft p-3 text-xs text-warning-foreground">
              <span>Demo: simulate a failed payment</span>
              <Switch checked={simulateFail} onCheckedChange={setSimulateFail} aria-label="Simulate failure" />
            </div>
            <Button variant="hero" size="lg" onClick={pay}><ShieldCheck /> Pay {formatINR(invoice.total)}</Button>
            <p className="text-center text-xs text-muted-foreground">Simulated checkout — no real payment gateway is connected and no money moves.</p>
          </>
        )}
        {stage === "processing" && (
          <div className="flex flex-col items-center py-10 text-center">
            <Loader2 className="size-10 animate-spin text-primary" />
            <DialogTitle className="mt-4">Processing payment…</DialogTitle>
            <DialogDescription>Please don't close this window.</DialogDescription>
          </div>
        )}
        {stage === "success" && tx && (
          <div className="py-2 text-center">
            <CheckCircle2 className="mx-auto size-14 text-success" />
            <DialogTitle className="mt-3">Payment successful</DialogTitle>
            <DialogDescription>Simulated transaction — receipt below.</DialogDescription>
            <dl className="mt-5 space-y-1.5 rounded-xl bg-muted p-4 text-left text-sm">
              {[["Receipt no.", tx.id], ["Reference", tx.reference], ["Invoice", tx.invoiceId], ["Booking", tx.bookingId], ["Method", tx.method.toUpperCase()], ["Date", formatDateTime(tx.createdAt)], ["Amount paid", formatINR(tx.amount)]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4"><dt className="text-muted-foreground">{k}</dt><dd className="font-medium">{v}</dd></div>
              ))}
            </dl>
            <Button className="mt-5 w-full" onClick={() => close(false)}>Done</Button>
          </div>
        )}
        {stage === "failed" && (
          <div className="py-2 text-center">
            <XCircle className="mx-auto size-14 text-destructive" />
            <DialogTitle className="mt-3">Payment failed</DialogTitle>
            <DialogDescription>The simulated payment was declined. You have not been charged.</DialogDescription>
            <div className="mt-5 flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => close(false)}>Close</Button>
              <Button className="flex-1" onClick={() => { setSimulateFail(false); setStage("confirm"); }}>Try again</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
