// API layer placeholder. The prototype runs entirely on the in-browser demo store
// (src/context/app-store.tsx). When the Express / database backend exists, implement
// these functions with fetch() and swap the store actions to call them.
const API_BASE = import.meta.env["VITE_API_BASE_URL"] ?? "/api";

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return (await res.json()) as T;
}

/** Endpoint map for future integration (not called in the demo build). */
export const endpoints = {
  login: "/auth/login",
  signup: "/auth/signup",
  providers: "/providers",
  provider: (id: string) => `/providers/${id}`,
  bookings: "/bookings",
  booking: (id: string) => `/bookings/${id}`,
  quotations: (bookingId: string) => `/bookings/${bookingId}/quotations`,
  invoices: "/invoices",
  payments: "/payments", // Cashfree Easy Split / Razorpay Route order creation
  conversations: "/conversations",
  notifications: "/notifications",
  reviews: "/reviews",
  admin: { verifications: "/admin/verifications", reports: "/admin/reports" },
} as const;
