import { describe, expect, it } from "vitest";
import { makeSeed } from "@/data/seed";
import { searchProviders, isAvailableOn } from "./marketplace";
import { required } from "./invariant";
import { findArea } from "@/data/locations";
describe("service discovery rules", () => {
  it("measures distance from the selected service address", () => {
    const s = makeSeed();
    const from = required(findArea("Kothrud")).geo;
    const m = required(
      searchProviders(s.providers, s.reviews, { category: "electrician", radiusKm: 5 }, from)[0],
    );
    expect(m.provider.id).toBe("p-rahul");
    expect(m.distance).toBe(0);
    const other = required(
      searchProviders(
        s.providers,
        s.reviews,
        { category: "electrician" },
        required(findArea("Baner")).geo,
      ).find((x) => x.provider.id === "p-rahul"),
    );
    expect(other.distance).toBeGreaterThan(5);
  });
  it("excludes offline providers from immediate availability but keeps planned inquiries discoverable", () => {
    const s = makeSeed();
    expect(
      searchProviders(s.providers, s.reviews, { availableOnly: true }).some(
        (m) => m.provider.id === "p-kavita",
      ),
    ).toBe(false);
    expect(
      searchProviders(s.providers, s.reviews, { category: "cleaning" }).some(
        (m) => m.provider.id === "p-kavita",
      ),
    ).toBe(true);
  });
  it("honours provider days off on planned dates", () => {
    const p = required(makeSeed().providers.find((p) => p.id === "p-priya"));
    expect(isAvailableOn(p, "2026-12-25")).toBe(false);
    expect(isAvailableOn(p, "2026-12-26")).toBe(true);
  });
  it("does not invent a rating for a newly registered professional", () => {
    const s = makeSeed();
    const m = required(
      searchProviders(s.providers, s.reviews, {}).find((m) => m.provider.id === "p-deepak"),
    );
    expect(m.rating).toEqual({ average: 0, count: 0 });
  });
});
