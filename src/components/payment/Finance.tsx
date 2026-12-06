import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDate, formatINR } from "@/lib/format";
import { Pill } from "@/components/common/bits";
import type { Transaction } from "@/lib/types";

export function FinanceChart({
  transactions,
  metric = "amount",
}: {
  transactions: Transaction[];
  metric?: "amount" | "providerEarning" | "commission";
}) {
  const data = useMemo(() => {
    const sums = new Map<string, number>();
    for (const t of transactions) {
      if (t.status !== "success") continue;
      const k = t.createdAt.slice(0, 7);
      sums.set(k, (sums.get(k) ?? 0) + t[metric]);
    }
    return [...sums.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, value]) => ({ month, value }));
  }, [transactions, metric]);
  return (
    <div className="h-64 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ left: 5, right: 20, top: 10, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
          <XAxis dataKey="month" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
          <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} width={55} />
          <Tooltip
            formatter={(v) => formatINR(Number(v))}
            contentStyle={{
              background: "var(--card)",
              borderColor: "var(--border)",
              borderRadius: 8,
            }}
          />
          <Area
              isAnimationActive={false}
            type="monotone"
            dataKey="value"
            stroke="var(--primary)"
            fill="var(--brand-light)"
            strokeWidth={3}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
export function TransactionsTable({
  transactions,
  providerView = false,
}: {
  transactions: Transaction[];
  providerView?: boolean;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px] text-left text-sm">
        <thead>
          <tr className="border-b text-muted-foreground">
            {[
              "Transaction / Booking",
              "Date",
              "Gross",
              ...(providerView ? ["Commission", "Net earnings", "Payout"] : ["Method"]),
              "Status",
            ].map((k) => (
              <th key={k} className="px-2 py-3 font-medium">
                {k}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {transactions.map((t) => (
            <tr key={t.id} className="border-b">
              <td className="px-2 py-3">
                <p className="font-mono text-xs">{t.id}</p>
                <p className="text-xs text-muted-foreground">{t.bookingId}</p>
              </td>
              <td className="px-2 py-3">{formatDate(t.createdAt)}</td>
              <td className="px-2 py-3 font-semibold">{formatINR(t.amount)}</td>
              {providerView ? (
                <>
                  <td className="px-2 py-3">{formatINR(t.commission)}</td>
                  <td className="px-2 py-3">{formatINR(t.providerEarning)}</td>
                  <td className="px-2 py-3">{t.payoutStatus.replace("_", " ")}</td>
                </>
              ) : (
                <td className="px-2 py-3 uppercase">{t.method}</td>
              )}
              <td className="px-2 py-3">
                <Pill
                  tone={
                    t.status === "success" ? "success" : t.status === "failed" ? "danger" : "info"
                  }
                >
                  {t.status}
                </Pill>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!transactions.length && (
        <p className="py-6 text-center text-muted-foreground">No transactions yet.</p>
      )}
    </div>
  );
}
