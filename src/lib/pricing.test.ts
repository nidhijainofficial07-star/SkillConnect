import { describe, expect, it } from "vitest";
import {
  canReview,
  computeBill,
  providerRating,
  splitCommission,
  summarizeEarnings,
} from "./pricing";
import type { Booking, Review, Transaction } from "./types";

function booking(partial: Partial<Booking> = {}): Booking {
  return {
    id: "SC-B-1",
    mode: "quick",
    customerId: "u-cust",
    providerId: "p-1",
    categoryId: "electrician",
    title: "Fix wiring",
    description: "",
    address: { id: "a", label: "Home", line: "", area: "Kothrud", city: "Pune", pincode: "411038", geo: { lat: 0, lng: 0 } },
    date: "2026-11-24",
    time: "10:00",
    referenceImages: [],
    status: "in_progress",
    createdAt: "2026-11-20T00:00:00Z",
    updatedAt: "2026-11-20T00:00:00Z",
    quotations: [
      { id: "q1", version: 1, createdAt: "", description: "", labour: 6000, materials: 3000, visiting: 500, other: 500, estimatedTime: "", terms: "", status: "accepted" },
    ],
    additionalCosts: [],
    progress: [],
    providerConfirmed: true,
    customerConfirmedCompletion: false,
    ...partial,
  };
}

describe("commission", () => {
  it("takes a 10% SkillConnect commission: ₹10,000 -> ₹1,000 commission, ₹9,000 to provider", () => {
    expect(splitCommission(10000)).toEqual({ amount: 10000, commission: 1000, providerEarning: 9000 });
  });

  it("counts only successful transactions in provider earnings", () => {
    const tx = (status: Transaction["status"], payoutStatus: Transaction["payoutStatus"]): Transaction => ({
      id: "t", bookingId: "b", invoiceId: "i", customerId: "c", providerId: "p", amount: 10000, commission: 1000,
      providerEarning: 9000, method: "upi", status, payoutStatus, createdAt: "", reference: "",
    });
    const s = summarizeEarnings([tx("success", "paid"), tx("success", "pending"), tx("failed", "not_applicable")]);
    expect(s.netEarnings).toBe(18000);
    expect(s.commission).toBe(2000);
    expect(s.pendingPayouts).toBe(9000);
    expect(s.completedPayouts).toBe(9000);
  });
});

describe("final bill", () => {
  it("never adds additional costs the customer has not approved", () => {
    const b = booking({
      additionalCosts: [
        { id: "x1", description: "Extra MCB", amount: 800, reason: "", status: "pending", createdAt: "" },
        { id: "x2", description: "Wire", amount: 400, reason: "", status: "rejected", createdAt: "" },
      ],
    });
    expect(computeBill(b).total).toBe(10000);
  });

  it("adds customer-approved additional costs to the bill", () => {
    const b = booking({
      additionalCosts: [{ id: "x1", description: "Extra MCB", amount: 800, reason: "", status: "approved", createdAt: "" }],
    });
    expect(computeBill(b).total).toBe(10800);
  });
});

describe("two-way reviews", () => {
  const review: Review = {
    id: "r1", bookingId: "SC-B-1", direction: "customer_to_provider", authorUserId: "u-cust", providerId: "p-1",
    customerId: "u-cust", ratings: {}, overall: 5, text: "", photos: [], createdAt: "",
  };

  it("blocks reviews before the booking is completed", () => {
    expect(canReview(booking(), [], "customer_to_provider", "u-cust", "u-prov")).toBe(false);
  });

  it("blocks a second review for the same booking", () => {
    expect(canReview(booking({ status: "completed" }), [review], "customer_to_provider", "u-cust", "u-prov")).toBe(false);
  });

  it("blocks people who were not part of the booking", () => {
    expect(canReview(booking({ status: "completed" }), [], "customer_to_provider", "u-stranger", "u-prov")).toBe(false);
  });

  it("lets the provider review the customer even after the customer reviewed them", () => {
    expect(canReview(booking({ status: "completed" }), [review], "provider_to_customer", "u-prov", "u-prov")).toBe(true);
  });

  it("shows no rating when a provider has no reviews", () => {
    expect(providerRating([], "p-1")).toEqual({ average: 0, count: 0 });
  });
});
