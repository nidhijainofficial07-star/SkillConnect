import { getCategory } from "@/data/categories";
import { distanceKm } from "./geo";
import { providerRating } from "./pricing";
import type { GeoPoint, Provider, Review } from "./types";

export interface ProviderFilters {
  q?: string | undefined;
  category?: string | undefined;
  city?: string | undefined;
  radiusKm?: number | undefined; // undefined = any
  minPrice?: number | undefined;
  maxPrice?: number | undefined;
  minExperience?: number | undefined;
  availableOnly?: boolean | undefined; // online now
  quickOnly?: boolean | undefined;
  date?: string | undefined; // yyyy-mm-dd available on
  minRating?: number | undefined;
  sort?: "relevance" | "distance" | "price" | "experience" | "rating" | undefined;
}

export interface ProviderMatch {
  provider: Provider;
  distance: number | null;
  rating: { average: number; count: number };
}

const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function isAvailableOn(p: Provider, isoDate: string): boolean {
  if (p.daysOff.includes(isoDate)) return false;
  const day = DAY[new Date(`${isoDate}T12:00:00`).getDay()] ?? "";
  return p.workingDays.includes(day);
}

/** Search + filter + sort. Distance is measured from `from` (the selected service address). */
export function searchProviders(providers: Provider[], reviews: Review[], f: ProviderFilters, from?: GeoPoint): ProviderMatch[] {
  const q = f.q?.trim().toLowerCase();
  let list: ProviderMatch[] = providers
    .filter((p) => p.status === "active" && p.onboardingComplete)
    .map((p) => ({ provider: p, distance: from ? distanceKm(from, p.geo) : null, rating: providerRating(reviews, p.id) }));

  if (q) {
    list = list.filter(({ provider: p }) => {
      const cat = getCategory(p.categoryId)?.name ?? "";
      return [p.name, p.title, cat, p.area, p.city, ...p.skills, ...p.subcategories].join(" ").toLowerCase().includes(q);
    });
  }
  if (f.category) list = list.filter((m) => m.provider.categoryId === f.category);
  if (f.city) list = list.filter((m) => m.provider.city === f.city);
  if (f.radiusKm && from) list = list.filter((m) => (m.distance ?? 0) <= (f.radiusKm ?? 0));
  if (f.minPrice !== undefined) list = list.filter((m) => m.provider.priceRange[1] >= (f.minPrice ?? 0));
  if (f.maxPrice !== undefined) list = list.filter((m) => m.provider.startingPrice <= (f.maxPrice ?? 0));
  if (f.minExperience) list = list.filter((m) => m.provider.experienceYears >= (f.minExperience ?? 0));
  if (f.availableOnly) list = list.filter((m) => m.provider.online);
  if (f.quickOnly) list = list.filter((m) => m.provider.offersQuickService);
  if (f.date) list = list.filter((m) => isAvailableOn(m.provider, (f.date ?? "")));
  if (f.minRating) list = list.filter((m) => m.rating.count > 0 && m.rating.average >= (f.minRating ?? 0));

  const sort = f.sort ?? "relevance";
  list.sort((a, b) => {
    switch (sort) {
      case "distance":
        return (a.distance ?? 9999) - (b.distance ?? 9999);
      case "price":
        return a.provider.startingPrice - b.provider.startingPrice;
      case "experience":
        return b.provider.experienceYears - a.provider.experienceYears;
      case "rating":
        return b.rating.average - a.rating.average || b.rating.count - a.rating.count;
      default: {
        const score = (m: ProviderMatch) =>
          m.rating.average * Math.log2(m.rating.count + 2) + (m.provider.online ? 1 : 0) - (m.distance ?? 0) / 20;
        return score(b) - score(a);
      }
    }
  });
  return list;
}
