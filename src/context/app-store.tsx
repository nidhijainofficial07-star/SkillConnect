import { required } from '@/lib/invariant';
// Central demo store (React Context). All marketplace data lives here and is
// persisted to localStorage so a customer action is visible to the provider in
// the same browser. Replace the bodies of these actions with calls from
// src/services/api.ts when the real backend exists.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { saveProviderProfile } from "@/lib/provider-api";
import { makeSeed, SEED_VERSION } from "@/data/seed";
import { getCategory } from "@/data/categories";
import { uid } from "@/lib/format";
import { invoiceFromBooking, quotationTotal, splitCommission } from "@/lib/pricing";
import type {
  Address,
  AppNotification,
  AppState,
  Attachment,
  Booking,
  Conversation,
  Invoice,
  Mode,
  PaymentMethod,
  ProgressPhoto,
  ProgressUpdate,
  Provider,
  Quotation,
  Review,
  Session,
  Transaction,
  User,
  VerificationDoc,
  VerificationStatus,
} from "@/lib/types";
import { supabase } from "@/lib/supabase";
import { restoreSupabaseUser } from "@/lib/supabase-auth";


const STORAGE_KEY = "skillconnect:data";
const SESSION_KEY = "skillconnect:session";

const nowIso = () => new Date().toISOString();

/** Push a notification inside a mutate() callback. */
export function notify(d: AppState, n: Omit<AppNotification, "id" | "read" | "createdAt"> & { createdAt?: string }) {
  d.notifications.unshift({ id: uid("n"), read: false, createdAt: n.createdAt ?? nowIso(), ...n });
}

/** Append a progress / timeline entry inside a mutate() callback. */
export function addTimeline(b: Booking, entry: Omit<ProgressUpdate, "id" | "createdAt" | "photos"> & { photos?: ProgressPhoto[] }) {
  const at = nowIso();
  b.progress.push({ id: uid("pg"), createdAt: at, photos: [], ...entry });
  b.updatedAt = at;
}

function providerUserId(d: AppState, providerId: string) {
  return d.providers.find((p) => p.id === providerId)?.userId ?? "";
}

export interface NewBookingInput {
  mode: Booking["mode"];
  customerId: string;
  providerId: string;
  categoryId: string;
  title: string;
  description: string;
  urgency?: Booking["urgency"];
  address: Address;
  date: string;
  time: string;
  budget?: { min: number; max: number };
  notes?: string;
  referenceImages?: string[];
}

export type QuotationInput = Pick<Quotation, "description" | "labour" | "materials" | "visiting" | "other" | "estimatedTime" | "terms">;

type Result<T = undefined> = { ok: true; value: T } | { ok: false; error: string };

function useStoreImpl() {
  const [state, setState] = useState<AppState>(() => makeSeed());
  const [hydrated, setHydrated] = useState(false);
  const [typing, setTyping] = useState<Record<string, boolean>>({});
  const stateRef = useRef(state);
  stateRef.current = state;

  // Load persisted demo data after hydration.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const sessionRaw = window.localStorage.getItem(SESSION_KEY) ?? window.sessionStorage.getItem(SESSION_KEY);
      let next = stateRef.current;
      if (raw) {
        const parsed = JSON.parse(raw) as AppState;
        if (parsed.version === SEED_VERSION) next = parsed;
      }
      const session = sessionRaw ? (JSON.parse(sessionRaw) as Session) : null;
      setState({ ...next, session: session && next.users.some((u) => u.id === session.userId) ? session : null });
    } catch {
      // corrupted storage — start from seed
    }
    setHydrated(true);
  }, []);

  // Persist on change.
  useEffect(() => {
    if (!hydrated) return;
    try {
      const { session, ...rest } = state;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...rest, session: null }));
      window.localStorage.removeItem(SESSION_KEY);
      window.sessionStorage.removeItem(SESSION_KEY);
      if (session) {
        (session.remember ? window.localStorage : window.sessionStorage).setItem(SESSION_KEY, JSON.stringify(session));
      }
    } catch {
      toast.error("Browser storage is full. Remove a few uploaded photos or reset the demo data in Settings.");
    }
  }, [state, hydrated]);

  /** Generic immutable update. Generate ids/timestamps OUTSIDE the callback when you need them returned. */
  const mutate = useCallback((fn: (draft: AppState) => void) => {
    setState((prev) => {
      const draft = structuredClone(prev);
      fn(draft);
      return draft;
    });
  }, []);

  const updateBooking = useCallback(
    (bookingId: string, fn: (b: Booking, d: AppState) => void) => {
      mutate((d) => {
        const b = d.bookings.find((x) => x.id === bookingId);
        if (b) fn(b, d);
      });
    },
    [mutate],
  );


  
const syncSupabaseUser = useCallback(
  (input: {
    id: string;
    name: string;
    email: string;
    phone: string;
    city: string;
    emailVerified: boolean;
    preferredMode: "customer" | "provider";
    roles: { customer: boolean; provider: boolean; admin: boolean };
    remember?: boolean;
  }) => {
    mutate((d) => {
      let user = d.users.find((u) => u.id === input.id);

      if (!user) {
        user = {
          id: input.id,
          name: input.name,
          email: input.email,
          phone: input.phone,
          password: "",
          city: input.city || "Pune",
          createdAt: nowIso(),
          emailVerified: input.emailVerified,
          phoneVerified: false,
          roles: input.roles,
          preferredMode: input.preferredMode,
          addresses: [],
          status: "active",
          notificationPrefs: {
            booking: true,
            quotation: true,
            payment: true,
            message: true,
            review: true,
            system: true,
          },
          privacy: {
            showLastName: true,
            shareActivity: false,
          },
        };

        d.users.push(user);

        notify(d, {
          userId: user.id,
          audience: "customer",
          category: "system",
          title: "Welcome to SkillConnect",
          body: "Your account is ready.",
        });
      } else {
        user.name = input.name;
        user.email = input.email;
        user.phone = input.phone;
        user.city = input.city || user.city;
        user.emailVerified = input.emailVerified;
        user.roles = input.roles;
        user.preferredMode = input.preferredMode;
      }

      const mode: Mode = input.roles.admin
        ? "admin"
        : input.preferredMode === "provider" && input.roles.provider
          ? "provider"
          : "customer";

      d.session = {
        userId: input.id,
        mode,
        remember: input.remember ?? true,
      };
    });

    // Restore the provider profile if it is missing from local state.
    const providerAlreadyLoaded = stateRef.current.providers.some(
      (p) => p.userId === input.id,
    );

    if (input.roles.provider && !providerAlreadyLoaded) {
      void (async () => {
        const { data, error } = await supabase
          .from("providers")
          .select("id, user_id, profile_data")
          .eq("user_id", input.id)
          .maybeSingle();

        if (error) throw error;
        if (!data?.profile_data) return;

        const savedProvider = data.profile_data as Provider;

        const restoredProvider: Provider = {
          ...savedProvider,
          id: data.id,
          userId: data.user_id,
          verification: {
            ...savedProvider.verification,
            docs: [],
          },
        };

        mutate((d) => {
          const existingIndex = d.providers.findIndex(
            (p) => p.userId === input.id,
          );

          if (existingIndex >= 0) {
            d.providers[existingIndex] = restoredProvider;
          } else {
            d.providers.push(restoredProvider);
          }
        });
      })().catch((error) => {
        console.error("Provider profile restoration failed:", error);
      });
    }
  },
  [mutate],
);


  // ---------------- auth ----------------
  const login = useCallback(
    (identifier: string, password: string, remember: boolean): Result<User> => {
      const id = identifier.trim().toLowerCase();
      const digits = id.replace(/\D/g, "");
      const u = stateRef.current.users.find(
        (x) => x.email.toLowerCase() === id || (digits.length >= 10 && x.phone.replace(/\D/g, "").endsWith(digits.slice(-10))),
      );
      if (!u) return { ok: false, error: "No account found with that email or mobile number." };
      if (u.password !== password) return { ok: false, error: "Incorrect password. Please try again." };
      if (u.status === "suspended") return { ok: false, error: "This account is suspended. Contact SkillConnect support." };
      if (u.status === "deactivated") return { ok: false, error: "This account was deactivated." };
      const mode: Mode = u.roles.admin ? "admin" : u.preferredMode === "provider" && u.roles.provider ? "provider" : "customer";
      mutate((d) => {
        d.session = { userId: u.id, mode, remember };
      });
      return { ok: true, value: u };
    },
    [mutate],
  );

  const signup = useCallback(
    (input: { name: string; email: string; phone: string; password: string }): Result<User> => {
      const email = input.email.trim().toLowerCase();
      if (stateRef.current.users.some((u) => u.email.toLowerCase() === email))
        return { ok: false, error: "An account with this email already exists." };
      const u: User = {
        id: uid("u"),
        name: input.name.trim(),
        email,
        phone: input.phone.trim(),
        password: input.password,
        city: "Pune",
        createdAt: nowIso(),
        emailVerified: false,
        phoneVerified: false,
        roles: { customer: true, provider: false, admin: false },
        preferredMode: "customer",
        addresses: [],
        status: "active",
        notificationPrefs: { booking: true, quotation: true, payment: true, message: true, review: true, system: true },
        privacy: { showLastName: true, shareActivity: false },
      };
      mutate((d) => {
        d.users.push(u);
        d.session = { userId: u.id, mode: "customer", remember: true };
        notify(d, { userId: u.id, audience: "customer", category: "system", title: "Welcome to SkillConnect", body: "Your account is ready. Find a professional or set up your provider profile." });
      });
      return { ok: true, value: u };
    },
    [mutate],
  );

  const verifyContact = useCallback(() => {
    mutate((d) => {
      const u = d.users.find((x) => x.id === d.session?.userId);
      if (u) {
        u.emailVerified = true;
        u.phoneVerified = true;
      }
    });
  }, [mutate]);

  /** Sets the initial mode chosen after signup. Provider mode still requires onboarding. */
  const chooseInitialMode = useCallback(
  async (mode: "customer" | "provider") => {
    // Confirm the currently logged-in Supabase user.
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) throw authError;

    if (!user) {
      throw new Error("Please log in again.");
    }

    // Add the selected role securely.
    const { error: roleError } = await supabase.rpc(
      "add_my_skillconnect_role",
      {
        requested_role: mode,
      },
    );

    if (roleError) throw roleError;

    // Save the preferred mode in the profiles table.
    const { error: profileError } = await supabase
      .from("profiles")
      .update({ preferred_mode: mode })
      .eq("id", user.id);

    if (profileError) throw profileError;

    // Update the existing local application state.
    mutate((d) => {
      const u = d.users.find((x) => x.id === user.id);

      if (!u || !d.session) return;

      u.preferredMode = mode;

      if (mode === "customer") {
        u.roles.customer = true;
      } else {
        u.roles.provider = true;
      }

      d.session.mode = mode;
    });
  },
  [mutate],
);

  const accountExists = useCallback((identifier: string) => {
    const id = identifier.trim().toLowerCase();
    const digits = id.replace(/\D/g, "");
    return stateRef.current.users.some(
      (x) => x.email.toLowerCase() === id || (digits.length >= 10 && x.phone.replace(/\D/g, "").endsWith(digits.slice(-10))),
    );
  }, []);

  const resetPassword = useCallback(
    (identifier: string, password: string): Result => {
      const id = identifier.trim().toLowerCase();
      const digits = id.replace(/\D/g, "");
      const u = stateRef.current.users.find(
        (x) => x.email.toLowerCase() === id || (digits.length >= 10 && x.phone.replace(/\D/g, "").endsWith(digits.slice(-10))),
      );
      if (!u) return { ok: false, error: "No account found." };
      mutate((d) => {
        const t = d.users.find((x) => x.id === u.id);
        if (t) t.password = password;
      });
      return { ok: true, value: undefined };
    },
    [mutate],
  );

  const logout = useCallback(() => {
    mutate((d) => {
      d.session = null;
    });
  }, [mutate]);

  const switchMode = useCallback(
    (mode: Mode) => {
      mutate((d) => {
        if (d.session) d.session.mode = mode;
      });
    },
    [mutate],
  );

  // ---------------- profile ----------------
  const updateUser = useCallback(
    (userId: string, patch: Partial<User>) => {
      mutate((d) => {
        const u = d.users.find((x) => x.id === userId);
        if (u) Object.assign(u, patch);
      });
    },
    [mutate],
  );

  const changePassword = useCallback(
    (userId: string, current: string, next: string): Result => {
      const u = stateRef.current.users.find((x) => x.id === userId);
      if (!u || u.password !== current) return { ok: false, error: "Current password is incorrect." };
      updateUser(userId, { password: next });
      return { ok: true, value: undefined };
    },
    [updateUser],
  );

  const saveAddress = useCallback(
    (userId: string, address: Omit<Address, "id"> & { id?: string }) => {
      const id = address.id ?? uid("a");
      mutate((d) => {
        const u = d.users.find((x) => x.id === userId);
        if (!u) return;
        const existing = u.addresses.findIndex((a) => a.id === id);
        const full = { ...address, id } as Address;
        if (existing >= 0) u.addresses[existing] = full;
        else u.addresses.push(full);
      });
      return id;
    },
    [mutate],
  );

  const deleteAddress = useCallback(
    (userId: string, addressId: string) => {
      mutate((d) => {
        const u = d.users.find((x) => x.id === userId);
        if (u) u.addresses = u.addresses.filter((a) => a.id !== addressId);
      });
    },
    [mutate],
  );

  const deactivateAccount = useCallback(
    (userId: string) => {
      mutate((d) => {
        const u = d.users.find((x) => x.id === userId);
        if (u) u.status = "deactivated";
        d.session = null;
      });
    },
    [mutate],
  );

  const toggleSaved = useCallback(
    (userId: string, providerId: string) => {
      const was = (stateRef.current.saved[userId] ?? []).includes(providerId);
      mutate((d) => {
        const list = d.saved[userId] ?? [];
        d.saved[userId] = was ? list.filter((x) => x !== providerId) : [providerId, ...list];
      });
      return !was;
    },
    [mutate],
  );

  const markViewed = useCallback(
    (userId: string, providerId: string) => {
      if ((stateRef.current.recentlyViewed[userId] ?? [])[0] === providerId) return;
      mutate((d) => {
        const list = (d.recentlyViewed[userId] ?? []).filter((x) => x !== providerId);
        d.recentlyViewed[userId] = [providerId, ...list].slice(0, 8);
      });
    },
    [mutate],
  );

  // ---------------- provider ----------------
  /** Creates (or completes) the provider profile for a user and activates Provider Mode. */
  
const activateProvider = useCallback(
  async (
    userId: string,
    data: Partial<Provider> &
      Pick<Provider, "name" | "title" | "categoryId" | "area" | "city" | "geo">,
    address: string,
  ) => {
    const existing = stateRef.current.providers.find(
  (p) => p.userId === userId,
);

// Get the provider ID already saved in Supabase.
const { data: dbProvider, error: dbProviderError } = await supabase
  .from("providers")
  .select("id")
  .eq("user_id", userId)
  .maybeSingle();

if (dbProviderError) {
  throw dbProviderError;
}

// Prefer the database ID over any stale local ID.
const id = dbProvider?.id ?? existing?.id ?? uid("p");

    const user = stateRef.current.users.find((u) => u.id === userId);

    if (!user) {
      throw new Error("User account not found. Please log in again.");
    }

    const defaults: Provider = {
      id,
      userId,
      name: data.name,
      title: data.title,
      categoryId: data.categoryId,
      subcategories: [],
      skills: [],
      avatar: user.avatar,
      city: data.city,
      area: data.area,
      geo: data.geo,
      experienceYears: 0,
      qualifications: [],
      previousWork: "",
      about: "",
      languages: ["English", "Hindi"],
      startingPrice: 0,
      priceRange: [0, 0],
      visitingCharge: 0,
      services: [],
      packages: [],
      additionalCharges: [],
      serviceAreas: [data.area],
      maxRadiusKm: 10,
      workingDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      workingHours: { start: "09:00", end: "19:00" },
      daysOff: [],
      offersQuickService: false,
      online: false,
      verification: {
        identity: "not_submitted",
        documents: "not_submitted",
        skill: "not_submitted",
        docs: [],
      },
      portfolio: [],
      joinedAt: nowIso(),
      responseTimeMins: 30,
      status: "active",
      onboardingComplete: true,
    };

    const merged: Provider = {
      ...(existing ? required(existing) : defaults),
      ...data,
      id,
      userId,
      onboardingComplete: true,
    };

    // Save to Supabase first.
    await saveProviderProfile(userId, address, merged);

    // Update local state only after Supabase succeeds.
    mutate((d) => {
      const u = d.users.find((x) => x.id === userId);
      if (!u) return;

      const idx = d.providers.findIndex((p) => p.userId === userId);

      if (idx >= 0) {
        d.providers[idx] = merged;
      } else {
        d.providers.push(merged);
      }

      u.roles.provider = true;
      u.providerId = id;
      u.preferredMode = "provider";

      if (d.session?.userId === userId) {
        d.session.mode = "provider";
      }

      notify(d, {
        userId,
        audience: "provider",
        category: "system",
        title: "Provider profile created",
        body: "Submit verification documents so customers can see your verification indicators.",
        link: "/provider/verification",
      });
    });

    return id;
  },
  [mutate],
);


  const updateProvider = useCallback(
    (providerId: string, patch: Partial<Provider>) => {
      mutate((d) => {
        const p = d.providers.find((x) => x.id === providerId);
        if (p) Object.assign(p, patch);
      });
    },
    [mutate],
  );

  const setOnline = useCallback(
    (providerId: string, online: boolean) => updateProvider(providerId, { online }),
    [updateProvider],
  );

  /** Provider submits documents — each moves to "pending" review (simulated). */
  const submitVerificationDocs = useCallback(
    (providerId: string, docs: Omit<VerificationDoc, "id" | "uploadedAt" | "status">[]) => {
      mutate((d) => {
        const p = d.providers.find((x) => x.id === providerId);
        if (!p) return;
        const at = nowIso();
        for (const doc of docs) p.verification.docs.push({ ...doc, id: uid("doc"), uploadedAt: at, status: "pending" });
        const kinds = new Set(p.verification.docs.map((x) => x.kind));
        if (kinds.has("identity") && p.verification.identity !== "approved") p.verification.identity = "pending";
        if ((kinds.has("certificate") || kinds.has("qualification") || kinds.has("licence")) && p.verification.documents !== "approved")
          p.verification.documents = "pending";
        if ((kinds.has("work_evidence") || kinds.has("reference")) && p.verification.skill !== "approved") p.verification.skill = "pending";
        p.verification.submittedAt = at;
      });
    },
    [mutate],
  );

  // ---------------- bookings ----------------
  const createBooking = useCallback(
    (input: NewBookingInput) => {
      const id = `SC-B-${1100 + stateRef.current.bookings.length + Math.floor(Math.random() * 50)}`;
      const at = nowIso();
      mutate((d) => {
        const cust = d.users.find((u) => u.id === input.customerId);
        const b: Booking = {
          id,
          ...input,
          referenceImages: input.referenceImages ?? [],
          status: "request_sent",
          createdAt: at,
          updatedAt: at,
          quotations: [],
          additionalCosts: [],
          progress: [{ id: uid("pg"), type: "created", by: "customer", note: "Request sent to provider", photos: [], createdAt: at }],
          providerConfirmed: false,
          customerConfirmedCompletion: false,
        };
        d.bookings.unshift(b);
        const cat = getCategory(input.categoryId)?.name ?? "service";
        notify(d, {
          userId: providerUserId(d, input.providerId),
          audience: "provider",
          category: "booking",
          title: input.mode === "quick" ? "New quick service request" : "New planned service inquiry",
          body: `${cust?.name.split(" ")[0] ?? "A customer"} requested ${cat.toLowerCase()} — “${input.title}”.`,
          link: `/provider/bookings/${id}`,
        });
      });
      return id;
    },
    [mutate],
  );

  const providerRespond = useCallback(
    (bookingId: string, action: "accept" | "reject" | "ask_details", message?: string) => {
      updateBooking(bookingId, (b, d) => {
        const prov = d.providers.find((p) => p.id === b.providerId);
        const name = prov?.name ?? "Provider";
        if (action === "accept") {
          b.status = "accepted";
          addTimeline(b, { type: "accepted", by: "provider", note: `${name} accepted the request${message ? `: ${message}` : ""}` });
          notify(d, { userId: b.customerId, audience: "customer", category: "booking", title: "Provider accepted request", body: `${name} accepted “${b.title}”. A quotation will follow.`, link: `/customer/bookings/${b.id}` });
        } else if (action === "reject") {
          b.status = "rejected";
          addTimeline(b, { type: "status", by: "provider", note: `${name} declined the request${message ? `: ${message}` : ""}` });
          notify(d, { userId: b.customerId, audience: "customer", category: "booking", title: "Provider rejected request", body: `${name} can't take “${b.title}”. Try another professional nearby.`, link: `/customer/bookings/${b.id}` });
        } else {
          b.status = "provider_responded";
          b.infoRequest = message ?? "Could you share a few more details?";
          addTimeline(b, { type: "question", by: "provider", note: `${name} asked: ${b.infoRequest}` });
          notify(d, { userId: b.customerId, audience: "customer", category: "booking", title: "Provider asked for more details", body: b.infoRequest, link: `/customer/bookings/${b.id}` });
        }
      });
    },
    [updateBooking],
  );

  const customerProvideDetails = useCallback(
    (bookingId: string, text: string) => {
      updateBooking(bookingId, (b, d) => {
        b.description = `${b.description}\n\nAdditional details: ${text}`;
        b.infoRequest = undefined;
        b.status = "pending";
        addTimeline(b, { type: "update", by: "customer", note: `Customer added details: ${text}` });
        notify(d, { userId: providerUserId(d, b.providerId), audience: "provider", category: "booking", title: "Customer shared more details", body: `“${b.title}”: ${text}`, link: `/provider/bookings/${b.id}` });
      });
    },
    [updateBooking],
  );

  const sendQuotation = useCallback(
    (bookingId: string, input: QuotationInput) => {
      updateBooking(bookingId, (b, d) => {
        const version = b.quotations.reduce((m, q) => Math.max(m, q.version), 0) + 1;
        for (const q of b.quotations) if (q.status === "sent" || q.status === "revision_requested") q.status = "superseded";
        const q: Quotation = { id: uid("q"), version, createdAt: nowIso(), status: "sent", ...input };
        b.quotations.push(q);
        b.status = "quotation_received";
        const total = quotationTotal(q);
        addTimeline(b, { type: "status", by: "provider", note: version === 1 ? `Quotation sent — ₹${total.toLocaleString("en-IN")}` : `Revised quotation v${version} sent — ₹${total.toLocaleString("en-IN")}` });
        notify(d, { userId: b.customerId, audience: "customer", category: "quotation", title: version === 1 ? "New quotation received" : "Quotation revised", body: `₹${total.toLocaleString("en-IN")} for “${b.title}”.`, link: `/customer/bookings/${b.id}` });
      });
    },
    [updateBooking],
  );

  const acceptQuotation = useCallback(
    (bookingId: string, quotationId: string) => {
      updateBooking(bookingId, (b, d) => {
        for (const q of b.quotations) {
          if (q.id === quotationId) q.status = "accepted";
          else if (q.status === "sent") q.status = "superseded";
        }
        b.status = "accepted";
        b.providerConfirmed = false;
        addTimeline(b, { type: "accepted", by: "customer", note: "Customer accepted the quotation — awaiting provider confirmation" });
        notify(d, { userId: providerUserId(d, b.providerId), audience: "provider", category: "quotation", title: "Customer accepted quotation", body: `Confirm the booking for “${b.title}”.`, link: `/provider/bookings/${b.id}` });
      });
    },
    [updateBooking],
  );

  const rejectQuotation = useCallback(
    (bookingId: string, quotationId: string, note?: string) => {
      updateBooking(bookingId, (b, d) => {
        const q = b.quotations.find((x) => x.id === quotationId);
        if (q) {
          q.status = "rejected";
          q.customerNote = note;
        }
        b.status = "rejected";
        addTimeline(b, { type: "status", by: "customer", note: `Customer rejected the quotation${note ? `: ${note}` : ""}` });
        notify(d, { userId: providerUserId(d, b.providerId), audience: "provider", category: "quotation", title: "Quotation rejected", body: `“${b.title}”${note ? ` — ${note}` : ""}`, link: `/provider/bookings/${b.id}` });
      });
    },
    [updateBooking],
  );

  const requestRevision = useCallback(
    (bookingId: string, quotationId: string, note: string) => {
      updateBooking(bookingId, (b, d) => {
        const q = b.quotations.find((x) => x.id === quotationId);
        if (q) {
          q.status = "revision_requested";
          q.customerNote = note;
        }
        b.status = "pending";
        addTimeline(b, { type: "status", by: "customer", note: `Revision requested: ${note}` });
        notify(d, { userId: providerUserId(d, b.providerId), audience: "provider", category: "quotation", title: "Customer requested revision", body: note, link: `/provider/bookings/${b.id}` });
      });
    },
    [updateBooking],
  );

  const confirmBooking = useCallback(
    (bookingId: string) => {
      updateBooking(bookingId, (b, d) => {
        b.status = "confirmed";
        b.providerConfirmed = true;
        addTimeline(b, { type: "status", by: "provider", note: "Provider confirmed the booking" });
        notify(d, { userId: b.customerId, audience: "customer", category: "booking", title: "Booking confirmed", body: `“${b.title}” is confirmed.`, link: `/customer/bookings/${b.id}` });
      });
    },
    [updateBooking],
  );

  const cancelBooking = useCallback(
    (bookingId: string, reason: string, by: "customer" | "provider") => {
      updateBooking(bookingId, (b, d) => {
        b.status = "cancelled";
        b.cancelReason = reason;
        addTimeline(b, { type: "status", by, note: `Cancelled by ${by}: ${reason}` });
        const targetUser = by === "customer" ? providerUserId(d, b.providerId) : b.customerId;
        notify(d, { userId: targetUser, audience: by === "customer" ? "provider" : "customer", category: "booking", title: "Booking cancelled", body: `“${b.title}” — ${reason}`, link: `/${by === "customer" ? "provider" : "customer"}/bookings/${b.id}` });
      });
    },
    [updateBooking],
  );

  const startService = useCallback(
    (bookingId: string, note: string, photos: ProgressPhoto[] = []) => {
      updateBooking(bookingId, (b, d) => {
        b.status = "in_progress";
        addTimeline(b, { type: "started", by: "provider", note: note || "Work started", photos });
        notify(d, { userId: b.customerId, audience: "customer", category: "booking", title: "Provider started service", body: `Work on “${b.title}” has started.`, link: `/customer/bookings/${b.id}` });
      });
    },
    [updateBooking],
  );

  const addProgress = useCallback(
    (bookingId: string, entry: { type: ProgressUpdate["type"]; by: ProgressUpdate["by"]; note: string; photos?: ProgressPhoto[] }) => {
      updateBooking(bookingId, (b, d) => {
        addTimeline(b, entry);
        if (entry.by === "provider")
          notify(d, { userId: b.customerId, audience: "customer", category: "booking", title: "Progress update received", body: entry.note, link: `/customer/bookings/${b.id}` });
        else
          notify(d, { userId: providerUserId(d, b.providerId), audience: "provider", category: "booking", title: entry.type === "issue" ? "Customer reported an issue" : "Customer question", body: entry.note, link: `/provider/bookings/${b.id}` });
      });
    },
    [updateBooking],
  );

  const requestAdditionalCost = useCallback(
    (bookingId: string, input: { description: string; amount: number; reason: string }) => {
      updateBooking(bookingId, (b, d) => {
        b.additionalCosts.push({ id: uid("ac"), status: "pending", createdAt: nowIso(), ...input });
        addTimeline(b, { type: "update", by: "provider", note: `Additional cost requested: ${input.description} (₹${input.amount.toLocaleString("en-IN")}) — awaiting customer approval` });
        notify(d, { userId: b.customerId, audience: "customer", category: "booking", title: "Additional cost needs your approval", body: `${input.description}: ₹${input.amount.toLocaleString("en-IN")}`, link: `/customer/bookings/${b.id}` });
      });
    },
    [updateBooking],
  );

  const respondAdditionalCost = useCallback(
    (bookingId: string, costId: string, approve: boolean) => {
      updateBooking(bookingId, (b, d) => {
        const c = b.additionalCosts.find((x) => x.id === costId);
        if (!c) return;
        c.status = approve ? "approved" : "rejected";
        addTimeline(b, { type: "status", by: "customer", note: `${approve ? "Approved" : "Declined"} additional cost: ${c.description} (₹${c.amount.toLocaleString("en-IN")})` });
        notify(d, { userId: providerUserId(d, b.providerId), audience: "provider", category: "booking", title: approve ? "Additional cost approved" : "Additional cost declined", body: `${c.description}: ₹${c.amount.toLocaleString("en-IN")}`, link: `/provider/bookings/${b.id}` });
      });
    },
    [updateBooking],
  );

  const markCompleted = useCallback(
    (bookingId: string, note: string, photos: ProgressPhoto[] = []) => {
      updateBooking(bookingId, (b, d) => {
        b.status = "completed";
        addTimeline(b, { type: "completed", by: "provider", note: note || "Service marked as completed", photos });
        notify(d, { userId: b.customerId, audience: "customer", category: "booking", title: "Booking completed", body: `Please confirm completion of “${b.title}” and review the invoice.`, link: `/customer/bookings/${b.id}` });
      });
    },
    [updateBooking],
  );

  const confirmCompletion = useCallback(
    (bookingId: string) => {
      updateBooking(bookingId, (b, d) => {
        b.customerConfirmedCompletion = true;
        addTimeline(b, { type: "confirmed", by: "customer", note: "Customer confirmed completion" });
        notify(d, { userId: providerUserId(d, b.providerId), audience: "provider", category: "booking", title: "Customer confirmed completion", body: `“${b.title}”`, link: `/provider/bookings/${b.id}` });
      });
    },
    [updateBooking],
  );

  const reportIssue = useCallback(
    (bookingId: string, reason: string, details: string, reporterUserId: string) => {
      mutate((d) => {
        d.reports.unshift({ id: uid("rep"), type: "booking_issue", refId: bookingId, reason, details, reporterUserId, status: "open", createdAt: nowIso() });
        const b = d.bookings.find((x) => x.id === bookingId);
        if (b) {
          addTimeline(b, { type: "issue", by: "customer", note: `Issue reported: ${reason}` });
          notify(d, { userId: providerUserId(d, b.providerId), audience: "provider", category: "booking", title: "Customer reported an issue", body: `${reason} — ${details}`, link: `/provider/bookings/${b.id}` });
        }
      });
    },
    [mutate],
  );

  // ---------------- invoices & payments ----------------
  const generateInvoice = useCallback(
    (bookingId: string) => {
      const b = stateRef.current.bookings.find((x) => x.id === bookingId);
      if (!b) return undefined;
      if (b.invoiceId) return b.invoiceId;
      const seq = stateRef.current.invoices.length + 1;
      const id = `INV-2026-${String(seq + 100).padStart(4, "0")}`;
      const inv = invoiceFromBooking(b, id, nowIso());
      mutate((d) => {
        d.invoices.unshift(inv);
        const bb = d.bookings.find((x) => x.id === bookingId);
        if (bb) {
          bb.invoiceId = id;
          addTimeline(bb, { type: "status", by: "provider", note: `Invoice ${id} generated — ₹${inv.total.toLocaleString("en-IN")}` });
          notify(d, { userId: bb.customerId, audience: "customer", category: "payment", title: "Invoice generated", body: `${id} for “${bb.title}”: ₹${inv.total.toLocaleString("en-IN")}`, link: `/customer/bookings/${bb.id}` });
        }
      });
      return id;
    },
    [mutate],
  );

  const approveInvoice = useCallback(
    (invoiceId: string) => {
      mutate((d) => {
        const inv = d.invoices.find((x) => x.id === invoiceId);
        if (!inv) return;
        inv.status = "approved";
        const b = d.bookings.find((x) => x.id === inv.bookingId);
        if (b) {
          addTimeline(b, { type: "status", by: "customer", note: "Customer approved the final bill" });
          notify(d, { userId: providerUserId(d, b.providerId), audience: "provider", category: "payment", title: "Invoice approved", body: `${inv.id} was approved by the customer.`, link: `/provider/bookings/${b.id}` });
        }
      });
    },
    [mutate],
  );

  /** Simulated payment — no real gateway. outcome lets the UI demo success and failure. */
  const payInvoice = useCallback(
    (invoiceId: string, method: PaymentMethod, outcome: "success" | "failed"): Transaction | undefined => {
      const s = stateRef.current;
      const inv = s.invoices.find((x) => x.id === invoiceId);
      const b = inv && s.bookings.find((x) => x.id === inv.bookingId);
      if (!inv || !b) return undefined;
      const split = splitCommission(inv.total, s.commissionRate);
      const tx: Transaction = {
        id: `TXN-${String(s.transactions.length + 1).padStart(5, "0")}${Math.floor(Math.random() * 90 + 10)}`,
        bookingId: b.id,
        invoiceId: inv.id,
        customerId: b.customerId,
        providerId: b.providerId,
        amount: split.amount,
        commission: outcome === "success" ? split.commission : 0,
        providerEarning: outcome === "success" ? split.providerEarning : 0,
        method,
        status: outcome,
        payoutStatus: outcome === "success" ? "pending" : "not_applicable",
        createdAt: nowIso(),
        reference: `DEMO-${Date.now().toString(36).toUpperCase()}`,
      };
      mutate((d) => {
        d.transactions.unshift(tx);
        if (outcome !== "success") return;
        const i = d.invoices.find((x) => x.id === invoiceId);
        if (i) {
          i.status = "paid";
          i.paidAt = tx.createdAt;
        }
        const bb = d.bookings.find((x) => x.id === b.id);
        if (bb) {
          bb.customerConfirmedCompletion = true;
          addTimeline(bb, { type: "status", by: "customer", note: `Payment of ₹${tx.amount.toLocaleString("en-IN")} completed (simulated)` });
        }
        notify(d, { userId: b.customerId, audience: "customer", category: "payment", title: "Payment successful", body: `₹${tx.amount.toLocaleString("en-IN")} paid for ${b.id} (demo transaction).`, link: `/customer/payments` });
        notify(d, { userId: providerUserId(d, b.providerId), audience: "provider", category: "payment", title: "Payment processed", body: `₹${tx.providerEarning.toLocaleString("en-IN")} (after 10% commission) added to pending payouts.`, link: `/provider/earnings` });
      });
      return tx;
    },
    [mutate],
  );

  // ---------------- reviews ----------------
  const submitReview = useCallback(
    (input: Omit<Review, "id" | "createdAt">) => {
      mutate((d) => {
        if (d.reviews.some((r) => r.bookingId === input.bookingId && r.direction === input.direction)) return;
        d.reviews.unshift({ ...input, id: uid("r"), createdAt: nowIso() });
        if (input.direction === "customer_to_provider")
          notify(d, { userId: providerUserId(d, input.providerId), audience: "provider", category: "review", title: "New review received", body: `${input.overall}★ for booking ${input.bookingId}.`, link: "/provider/reviews" });
        else notify(d, { userId: input.customerId, audience: "customer", category: "review", title: "New feedback received", body: `Your provider left feedback for booking ${input.bookingId}.`, link: "/customer/reviews" });
      });
    },
    [mutate],
  );

  const respondToReview = useCallback(
    (reviewId: string, text: string) => {
      mutate((d) => {
        const r = d.reviews.find((x) => x.id === reviewId);
        if (r) r.response = { text, createdAt: nowIso() };
      });
    },
    [mutate],
  );

  const reportReview = useCallback(
    (reviewId: string, reason: string, reporterUserId: string) => {
      mutate((d) => {
        const r = d.reviews.find((x) => x.id === reviewId);
        if (!r) return;
        r.reported = { reason, at: nowIso(), status: "open" };
        d.reports.unshift({ id: uid("rep"), type: "review", refId: reviewId, reason, details: r.text, reporterUserId, status: "open", createdAt: nowIso() });
      });
    },
    [mutate],
  );

  // ---------------- messaging ----------------
  const getOrCreateConversation = useCallback(
    (customerId: string, providerId: string, bookingId?: string) => {
      const existing = stateRef.current.conversations.find((c) => c.customerId === customerId && c.providerId === providerId);
      if (existing) return existing.id;
      const id = uid("c");
      mutate((d) => {
        d.conversations.unshift({ id, customerId, providerId, bookingId, messages: [] });
      });
      return id;
    },
    [mutate],
  );

  const sendMessage = useCallback(
    (conversationId: string, senderUserId: string, text: string, attachments: Attachment[] = [], extra: Partial<Conversation["messages"][number]> = {}) => {
      const msgId = uid("m");
      mutate((d) => {
        const c = d.conversations.find((x) => x.id === conversationId);
        if (!c) return;
        c.messages.push({ id: msgId, senderUserId, text, attachments, createdAt: nowIso(), status: "sent", ...extra });
      });
      // simulated delivery + counterpart reply (demo only)
      window.setTimeout(() => {
        mutate((d) => {
          const m = d.conversations.find((x) => x.id === conversationId)?.messages.find((x) => x.id === msgId);
          if (m && m.status === "sent") m.status = "delivered";
        });
      }, 700);
      if (extra.kind === "call") return;
      const conv = stateRef.current.conversations.find((x) => x.id === conversationId);
      if (!conv) return;
      const provUser = providerUserId(stateRef.current, conv.providerId);
      const counterpart = senderUserId === conv.customerId ? provUser : conv.customerId;
      window.setTimeout(() => setTyping((t) => ({ ...t, [conversationId]: true })), 1200);
      window.setTimeout(() => {
        setTyping((t) => ({ ...t, [conversationId]: false }));
        const replies =
          counterpart === provUser
            ? ["Thanks for the details! I'll check and get back shortly.", "Noted. I can be there at the scheduled time.", "Sure — I'll include that in the quotation.", "Got it 👍 Let me know if anything changes."]
            : ["Thank you! That works for me.", "Okay, noted. See you then.", "Great, please go ahead.", "Thanks for the update!"];
        mutate((d) => {
          const c = d.conversations.find((x) => x.id === conversationId);
          if (!c) return;
          for (const m of c.messages) if (m.senderUserId === senderUserId) m.status = "read";
          c.messages.push({ id: uid("m"), senderUserId: counterpart, text: required(replies[c.messages.length % replies.length]), attachments: [], createdAt: nowIso(), status: "delivered" });
        });
      }, 3200);
    },
    [mutate],
  );

  const markConversationRead = useCallback(
    (conversationId: string, readerUserId: string) => {
      const c = stateRef.current.conversations.find((x) => x.id === conversationId);
      if (!c || !c.messages.some((m) => m.senderUserId !== readerUserId && m.status !== "read")) return;
      mutate((d) => {
        const cc = d.conversations.find((x) => x.id === conversationId);
        if (cc) for (const m of cc.messages) if (m.senderUserId !== readerUserId) m.status = "read";
      });
    },
    [mutate],
  );

  // ---------------- notifications ----------------
  const markNotificationRead = useCallback(
    (id: string) => {
      mutate((d) => {
        const n = d.notifications.find((x) => x.id === id);
        if (n) n.read = true;
      });
    },
    [mutate],
  );

  const markAllNotificationsRead = useCallback(
    (userId: string, audience: Mode) => {
      mutate((d) => {
        for (const n of d.notifications) if (n.userId === userId && n.audience === audience) n.read = true;
      });
    },
    [mutate],
  );

  // ---------------- admin (simulated) ----------------
  const setVerificationStatus = useCallback(
    (providerId: string, field: "identity" | "documents" | "skill" | "all", status: VerificationStatus, note?: string) => {
      mutate((d) => {
        const p = d.providers.find((x) => x.id === providerId);
        if (!p) return;
        const fields = field === "all" ? (["identity", "documents", "skill"] as const) : ([field] as const);
        for (const f of fields) {
          if (field === "all" && p.verification[f] === "not_submitted") continue;
          p.verification[f] = status;
        }
        const kindMap: Record<string, string[]> = { identity: ["identity"], documents: ["certificate", "qualification", "licence"], skill: ["work_evidence", "reference"] };
        for (const doc of p.verification.docs) {
          if (fields.some((f) => kindMap[f]?.includes(doc.kind))) {
            doc.status = status;
            if (note) doc.adminNote = note;
          }
        }
        p.verification.adminNote = note;
        const label = { approved: "approved", rejected: "rejected", needs_info: "needs more information", pending: "pending", not_submitted: "reset" }[status];
        notify(d, { userId: p.userId, audience: "provider", category: "system", title: "Verification status updated", body: `${field === "all" ? "Verification" : required(field[0]).toUpperCase() + field.slice(1)} ${label}.${note ? ` Note: ${note}` : ""}`, link: "/provider/verification" });
      });
    },
    [mutate],
  );

  const setProviderStatus = useCallback(
    (providerId: string, status: Provider["status"]) => {
      mutate((d) => {
        const p = d.providers.find((x) => x.id === providerId);
        if (!p) return;
        p.status = status;
        if (status !== "active") p.online = false;
      });
    },
    [mutate],
  );

  const setUserStatus = useCallback(
    (userId: string, status: User["status"]) => {
      mutate((d) => {
        const u = d.users.find((x) => x.id === userId);
        if (u) u.status = status;
      });
    },
    [mutate],
  );

  const resolveReport = useCallback(
    (reportId: string, status: "resolved" | "dismissed", resolution: string, hideReview = false) => {
      mutate((d) => {
        const r = d.reports.find((x) => x.id === reportId);
        if (!r) return;
        r.status = status;
        r.resolution = resolution;
        if (r.type === "review") {
          const rv = d.reviews.find((x) => x.id === r.refId);
          if (rv) {
            if (rv.reported) rv.reported.status = status;
            if (hideReview) rv.hidden = true;
          }
        }
      });
    },
    [mutate],
  );

  
const resetDemo = useCallback(() => {
  const currentState = stateRef.current;
  const session = currentState.session;

  // Restore original demo data.
  const fresh = makeSeed();

  // Preserve real Supabase users and their local profile details.
  const supabaseUsers = currentState.users.filter(
    (user) => !fresh.users.some((demoUser) => demoUser.id === user.id),
  );

  // Preserve real Supabase provider profiles.
  const supabaseProviders = currentState.providers.filter(
    (provider) => !fresh.providers.some(
      (demoProvider) => demoProvider.id === provider.id,
    ),
  );

  setState({
    ...fresh,
    users: [...fresh.users, ...supabaseUsers],
    providers: [...fresh.providers, ...supabaseProviders],
    session,
  });

  toast.success("Demo data reset successfully.");
}, []);


  return {
    state,
    hydrated,
    typing,
    mutate,
    updateBooking,
    // auth
    login,
    signup,
    syncSupabaseUser,
    verifyContact,
    chooseInitialMode,
    accountExists,
    resetPassword,
    logout,
    switchMode,
    // profile
    updateUser,
    changePassword,
    saveAddress,
    deleteAddress,
    deactivateAccount,
    toggleSaved,
    markViewed,
    // provider
    activateProvider,
    updateProvider,
    setOnline,
    submitVerificationDocs,
    // bookings
    createBooking,
    providerRespond,
    customerProvideDetails,
    sendQuotation,
    acceptQuotation,
    rejectQuotation,
    requestRevision,
    confirmBooking,
    cancelBooking,
    startService,
    addProgress,
    requestAdditionalCost,
    respondAdditionalCost,
    markCompleted,
    confirmCompletion,
    reportIssue,
    // invoices & payments
    generateInvoice,
    approveInvoice,
    payInvoice,
    // reviews
    submitReview,
    respondToReview,
    reportReview,
    // messaging
    getOrCreateConversation,
    sendMessage,
    markConversationRead,
    // notifications
    markNotificationRead,
    markAllNotificationsRead,
    // admin
    setVerificationStatus,
    setProviderStatus,
    setUserStatus,
    resolveReport,
    resetDemo,
  };
}

export type AppStore = ReturnType<typeof useStoreImpl>;

const AppContext = createContext<AppStore | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const store = useStoreImpl();

  useEffect(() => {
    if (!store.hydrated) return;

    let active = true;

    const restoreSession = async () => {
      try {
        const profile = await restoreSupabaseUser();

        if (active && profile) {
          store.syncSupabaseUser(profile);
        }
      } catch (error) {
        console.error("Session restoration failed:", error);
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        if (active) store.logout();
        return;
      }

      if (
        event === "SIGNED_IN" ||
        event === "TOKEN_REFRESHED" ||
        event === "USER_UPDATED"
      ) {
        queueMicrotask(() => {
          if (active) void restoreSession();
        });
      }
    });

    void restoreSession();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [store.hydrated, store.syncSupabaseUser, store.logout]);

  return <AppContext.Provider value={store}>{children}</AppContext.Provider>;
}


export function useApp(): AppStore {
  const ctx = useContext(AppContext);

  if (!ctx) {
    throw new Error("useApp must be used inside <AppProvider>");
  }

  return ctx;
}


/** Current signed-in user, their mode and (if any) their provider profile. */
export function useSession() {
  const { state, hydrated } = useApp();
  return useMemo(() => {
    const user = state.session ? state.users.find((u) => u.id === required(state.session).userId) : undefined;
    const provider = user ? state.providers.find((p) => p.userId === user.id) : undefined;
    return { hydrated, session: state.session, user, provider, mode: state.session?.mode };
  }, [state.session, state.users, state.providers, hydrated]);
}

/** Lookup helpers bound to current state. */
export function useLookup() {
  const { state } = useApp();
  return useMemo(
    () => ({
      user: (id: string) => state.users.find((u) => u.id === id),
      provider: (id: string) => state.providers.find((p) => p.id === id),
      providerByUser: (userId: string) => state.providers.find((p) => p.userId === userId),
      booking: (id: string) => state.bookings.find((b) => b.id === id),
      invoice: (id: string) => state.invoices.find((i) => i.id === id),
      invoiceForBooking: (bookingId: string): Invoice | undefined => state.invoices.find((i) => i.bookingId === bookingId),
    }),
    [state],
  );
}
