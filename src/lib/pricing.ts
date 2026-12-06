// Pricing, commission and trust rules. Pure functions — the single source of truth
// for every amount shown in the UI so totals stay consistent across pages.
import type { Booking, Invoice, Quotation, Review, Transaction } from "./types";

export const DEFAULT_COMMISSION_RATE = 0.1; // demonstration rate: 10%

export function quotationTotal(q: Pick<Quotation, "labour" | "materials" | "visiting" | "other">): number {
  return q.labour + q.materials + q.visiting + q.other;
}

/** Latest quotation by version, or undefined. */
export function latestQuotation(booking: Booking): Quotation | undefined {
  return [...booking.quotations].sort((a, b) => b.version - a.version)[0];
}

export function acceptedQuotation(booking: Booking): Quotation | undefined {
  return booking.quotations.find((q) => q.status === "accepted");
}

/** Agreed price = accepted quotation total. Never includes unapproved extras. */
export function agreedPrice(booking: Booking): number {
  const q = acceptedQuotation(booking);
  return q ? quotationTotal(q) : 0;
}

/** Only customer-approved additional costs ever reach the bill. */
export function approvedAdditionalTotal(booking: Booking): number {
  return booking.additionalCosts.filter((c) => c.status === "approved").reduce((s, c) => s + c.amount, 0);
}

export function pendingAdditionalTotal(booking: Booking): number {
  return booking.additionalCosts.filter((c) => c.status === "pending").reduce((s, c) => s + c.amount, 0);
}

export interface BillBreakdown {
  labour: number;
  materials: number;
  visiting: number;
  other: number;
  additional: number;
  total: number;
}

/** Final bill = accepted quotation + approved additional costs. */
export function computeBill(booking: Booking): BillBreakdown {
  const q = acceptedQuotation(booking);
  const labour = q?.labour ?? 0;
  const materials = q?.materials ?? 0;
  const visiting = q?.visiting ?? 0;
  const other = q?.other ?? 0;
  const additional = approvedAdditionalTotal(booking);
  return { labour, materials, visiting, other, additional, total: labour + materials + visiting + other + additional };
}

export interface CommissionSplit {
  amount: number;
  commission: number;
  providerEarning: number;
}

/** ₹10,000 at 10% -> commission ₹1,000, provider receives ₹9,000. */
export function splitCommission(amount: number, rate: number = DEFAULT_COMMISSION_RATE): CommissionSplit {
  const commission = Math.round(amount * rate);
  return { amount, commission, providerEarning: amount - commission };
}

export interface EarningsSummary {
  grossValue: number;
  commission: number;
  netEarnings: number;
  pendingPayouts: number;
  completedPayouts: number;
  paidJobs: number;
}

/** Provider earnings from successful transactions only (failed/refunded excluded). */
export function summarizeEarnings(transactions: Transaction[]): EarningsSummary {
  const ok = transactions.filter((t) => t.status === "success");
  const sum = (arr: Transaction[], key: "amount" | "commission" | "providerEarning") =>
    arr.reduce((s, t) => s + t[key], 0);
  return {
    grossValue: sum(ok, "amount"),
    commission: sum(ok, "commission"),
    netEarnings: sum(ok, "providerEarning"),
    pendingPayouts: sum(
      ok.filter((t) => t.payoutStatus === "pending" || t.payoutStatus === "processing"),
      "providerEarning",
    ),
    completedPayouts: sum(
      ok.filter((t) => t.payoutStatus === "paid"),
      "providerEarning",
    ),
    paidJobs: ok.length,
  };
}

export function invoiceFromBooking(booking: Booking, id: string, createdAt: string): Invoice {
  const bill = computeBill(booking);
  return {
    id,
    bookingId: booking.id,
    createdAt,
    description: booking.title,
    labour: bill.labour,
    materials: bill.materials,
    visiting: bill.visiting,
    other: bill.other,
    additional: bill.additional,
    total: bill.total,
    status: "issued",
  };
}

/** Reviews: only participants of a completed booking, once per direction. */
export function canReview(
  booking: Booking,
  reviews: Review[],
  direction: Review["direction"],
  actorUserId: string,
  providerUserId: string,
): boolean {
  if (booking.status !== "completed") return false;
  const involved =
    direction === "customer_to_provider" ? booking.customerId === actorUserId : providerUserId === actorUserId;
  if (!involved) return false;
  return !reviews.some((r) => r.bookingId === booking.id && r.direction === direction);
}

export interface RatingSummary {
  average: number; // 0 when no reviews
  count: number;
}

/** Public provider rating from visible customer reviews only. */
export function providerRating(reviews: Review[], providerId: string): RatingSummary {
  const list = reviews.filter(
    (r) => r.providerId === providerId && r.direction === "customer_to_provider" && !r.hidden,
  );
  if (list.length === 0) return { average: 0, count: 0 };
  const avg = list.reduce((s, r) => s + r.overall, 0) / list.length;
  return { average: Math.round(avg * 10) / 10, count: list.length };
}
