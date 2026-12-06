import { required } from '@/lib/invariant';
import type { GeoPoint } from "@/lib/types";

export interface LocationArea {
  area: string;
  city: string;
  pincode: string;
  geo: GeoPoint;
}

// Mock service locations used for distance calculations (sample coordinates).
export const LOCATIONS: LocationArea[] = [
  { area: "Kothrud", city: "Pune", pincode: "411038", geo: { lat: 18.5074, lng: 73.8077 } },
  { area: "Baner", city: "Pune", pincode: "411045", geo: { lat: 18.559, lng: 73.7868 } },
  { area: "Aundh", city: "Pune", pincode: "411007", geo: { lat: 18.5579, lng: 73.8087 } },
  { area: "Wakad", city: "Pune", pincode: "411057", geo: { lat: 18.5987, lng: 73.7656 } },
  { area: "Hinjewadi", city: "Pune", pincode: "411057", geo: { lat: 18.5913, lng: 73.7389 } },
  { area: "Viman Nagar", city: "Pune", pincode: "411014", geo: { lat: 18.5679, lng: 73.9143 } },
  { area: "Koregaon Park", city: "Pune", pincode: "411001", geo: { lat: 18.5362, lng: 73.8939 } },
  { area: "Hadapsar", city: "Pune", pincode: "411028", geo: { lat: 18.5089, lng: 73.926 } },
  { area: "Shivaji Nagar", city: "Pune", pincode: "411005", geo: { lat: 18.5308, lng: 73.8475 } },
  { area: "Andheri West", city: "Mumbai", pincode: "400058", geo: { lat: 19.1364, lng: 72.8296 } },
  { area: "Bandra West", city: "Mumbai", pincode: "400050", geo: { lat: 19.0596, lng: 72.8295 } },
  { area: "Powai", city: "Mumbai", pincode: "400076", geo: { lat: 19.1176, lng: 72.906 } },
  { area: "Indiranagar", city: "Bengaluru", pincode: "560038", geo: { lat: 12.9719, lng: 77.6412 } },
  { area: "Koramangala", city: "Bengaluru", pincode: "560034", geo: { lat: 12.9352, lng: 77.6245 } },
  { area: "Whitefield", city: "Bengaluru", pincode: "560066", geo: { lat: 12.9698, lng: 77.75 } },
  { area: "Saket", city: "Delhi", pincode: "110017", geo: { lat: 28.5245, lng: 77.2066 } },
  { area: "Dwarka", city: "Delhi", pincode: "110075", geo: { lat: 28.5921, lng: 77.046 } },
  { area: "Connaught Place", city: "Delhi", pincode: "110001", geo: { lat: 28.6315, lng: 77.2167 } },
  { area: "Gachibowli", city: "Hyderabad", pincode: "500032", geo: { lat: 17.4401, lng: 78.3489 } },
  { area: "Banjara Hills", city: "Hyderabad", pincode: "500034", geo: { lat: 17.4156, lng: 78.4347 } },
];

export const CITIES = ["Pune", "Mumbai", "Bengaluru", "Delhi", "Hyderabad"] as const;

export function findArea(area: string): LocationArea | undefined {
  return LOCATIONS.find((l) => l.area.toLowerCase() === area.toLowerCase());
}

/** Simulated "use current location" result (no real GPS in the prototype). */
export const SIMULATED_CURRENT_LOCATION: LocationArea = required(LOCATIONS[0]);
