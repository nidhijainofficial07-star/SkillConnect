// Core domain types for SkillConnect. Shapes mirror the future backend tables so
// mock data can later be swapped for API responses without touching UI code.

export type Mode = "customer" | "provider" | "admin";
export type ServiceMode = "quick" | "planned";

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface Address {
  id: string;
  label: string; // "Home", "Office"
  line: string; // flat / street
  area: string; // must match a LOCATIONS area name for distance
  city: string;
  pincode: string;
  geo: GeoPoint;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string; // private — never render on provider/customer-facing public views
  password: string; // demo only, simulated auth
  avatar?: string | undefined;
  city: string;
  createdAt: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  roles: { customer: boolean; provider: boolean; admin: boolean };
  preferredMode: "customer" | "provider"; // chosen at signup; decides the first dashboard only
  providerId?: string | undefined;
  addresses: Address[];
  status: "active" | "suspended" | "deactivated";
  notificationPrefs: Record<NotificationCategory, boolean>;
  privacy: { showLastName: boolean; shareActivity: boolean };
}

export type CategoryMode = "quick" | "planned" | "both";

export interface Category {
  id: string; // slug
  name: string;
  icon: string; // lucide icon key, see components/common/CategoryIcon
  mode: CategoryMode;
  description: string;
  startingFrom: number;
  subcategories: string[];
}

export type VerificationStatus = "not_submitted" | "pending" | "approved" | "rejected" | "needs_info";


export interface VerificationDoc {
  id: string;
  kind:
    | "identity"
    | "certificate"
    | "qualification"
    | "licence"
    | "work_evidence"
    | "reference";
  name: string;
  fileName: string;
  uploadedAt: string;
  status: VerificationStatus;
  storagePath?: string | undefined;
  adminNote?: string | undefined;
}


export interface ProviderVerification {
  identity: VerificationStatus; // "Identity Checked"
  documents: VerificationStatus; // "Documents Reviewed"
  skill: VerificationStatus; // "Skill Assessed"
  docs: VerificationDoc[];
  submittedAt?: string | undefined;
  adminNote?: string | undefined;
}

export interface ServicePackage {
  id: string;
  name: string;
  price: number;
  description: string;
  includes: string[];
}

export interface ProviderService {
  id: string;
  name: string;
  price: number;
  unit: string; // "per visit", "per hour", "per event"
  description: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  image: string;
  date: string;
}

export interface Provider {
  id: string;
  userId: string;
  name: string;
  title: string; // "Licensed Electrician"
  categoryId: string;
  subcategories: string[];
  skills: string[];
  avatar?: string | undefined;
  city: string;
  area: string;
  geo: GeoPoint;
  experienceYears: number;
  qualifications: string[];
  previousWork: string;
  about: string;
  languages: string[];
  startingPrice: number;
  priceRange: [number, number];
  visitingCharge: number;
  services: ProviderService[];
  packages: ServicePackage[];
  additionalCharges: string[];
  serviceAreas: string[];
  maxRadiusKm: number;
  workingDays: string[]; // "Mon".."Sun"
  workingHours: { start: string; end: string }; // "09:00"
  daysOff: string[]; // ISO dates
  offersQuickService: boolean;
  online: boolean; // quick-service online/offline toggle
  verification: ProviderVerification;
  portfolio: PortfolioItem[];
  joinedAt: string;
  responseTimeMins: number;
  status: "active" | "suspended" | "deactivated";
  onboardingComplete: boolean;
}

export type BookingStatus =
  | "request_sent"
  | "pending"
  | "provider_responded"
  | "quotation_received"
  | "accepted"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "rejected";

export type Urgency = "normal" | "urgent" | "emergency";

export interface Quotation {
  id: string;
  version: number;
  createdAt: string;
  description: string;
  labour: number;
  materials: number;
  visiting: number;
  other: number;
  estimatedTime: string;
  terms: string;
  status: "sent" | "accepted" | "rejected" | "revision_requested" | "superseded";
  customerNote?: string | undefined;
}

export interface AdditionalCost {
  id: string;
  description: string;
  amount: number;
  reason: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface ProgressPhoto {
  url: string;
  stage: "before" | "during" | "after";
}

export interface ProgressUpdate {
  id: string;
  type: "created" | "accepted" | "started" | "update" | "completed" | "issue" | "question" | "confirmed" | "status";
  by: "customer" | "provider" | "system";
  note: string;
  photos: ProgressPhoto[];
  createdAt: string;
}

export interface Booking {
  id: string; // "SC-B-1001"
  mode: ServiceMode;
  customerId: string; // user id
  providerId: string; // provider id
  categoryId: string;
  title: string;
  description: string;
  urgency?: Urgency | undefined;
  address: Address;
  date: string; // ISO date "2026-11-24"
  time: string; // "10:30"
  budget?: { min: number; max: number } | undefined;
  notes?: string | undefined;
  referenceImages: string[];
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
  quotations: Quotation[];
  additionalCosts: AdditionalCost[];
  progress: ProgressUpdate[];
  providerConfirmed: boolean; // provider confirmed after customer accepted quotation
  customerConfirmedCompletion: boolean;
  invoiceId?: string | undefined;
  cancelReason?: string | undefined;
  infoRequest?: string | undefined; // provider asked for more details
}

export interface Invoice {
  id: string; // "INV-2026-0012"
  bookingId: string;
  createdAt: string;
  description: string;
  labour: number;
  materials: number;
  visiting: number;
  other: number;
  additional: number; // approved additional costs only
  total: number;
  status: "issued" | "approved" | "paid";
  paidAt?: string | undefined;
}

export type PaymentMethod = "upi" | "card" | "netbanking" | "wallet";

export interface Transaction {
  id: string; // "TXN-..."
  bookingId: string;
  invoiceId: string;
  customerId: string;
  providerId: string;
  amount: number;
  commission: number;
  providerEarning: number;
  method: PaymentMethod;
  status: "success" | "failed" | "refunded";
  payoutStatus: "pending" | "processing" | "paid" | "not_applicable";
  createdAt: string;
  reference: string; // simulated gateway reference, labelled demo in UI
}

export interface Attachment {
  type: "image" | "file";
  url: string;
  name: string;
}

export interface Message {
  id: string;
  senderUserId: string;
  text: string;
  attachments: Attachment[];
  createdAt: string;
  status: "sent" | "delivered" | "read";
  bookingRef?: string | undefined;
  kind?: "text" | "call" | undefined;
}

export interface Conversation {
  id: string;
  customerId: string; // user id
  providerId: string; // provider id
  bookingId?: string | undefined;
  messages: Message[];
}

export interface Review {
  id: string;
  bookingId: string;
  direction: "customer_to_provider" | "provider_to_customer";
  authorUserId: string;
  providerId: string;
  customerId: string;
  ratings: Record<string, number>; // criterion -> 1..5
  overall: number;
  text: string;
  photos: string[];
  createdAt: string;
  response?: { text: string; createdAt: string } | undefined;
  reported?: { reason: string; at: string; status: "open" | "resolved" | "dismissed" } | undefined;
  hidden?: boolean | undefined;
}

export type NotificationCategory = "booking" | "quotation" | "payment" | "message" | "review" | "system";

export interface AppNotification {
  id: string;
  userId: string;
  audience: Mode;
  category: NotificationCategory;
  title: string;
  body: string;
  link?: string | undefined;
  read: boolean;
  createdAt: string;
}

export interface Report {
  id: string;
  type: "review" | "booking_issue" | "complaint";
  refId: string; // review id or booking id
  reason: string;
  details: string;
  reporterUserId: string;
  status: "open" | "resolved" | "dismissed";
  createdAt: string;
  resolution?: string | undefined;
}

export interface Session {
  userId: string;
  mode: Mode;
  remember: boolean;
}

export interface AppState {
  version: number;
  users: User[];
  providers: Provider[];
  bookings: Booking[];
  invoices: Invoice[];
  transactions: Transaction[];
  conversations: Conversation[];
  reviews: Review[];
  notifications: AppNotification[];
  reports: Report[];
  saved: Record<string, string[]>; // userId -> providerIds
  recentlyViewed: Record<string, string[]>; // userId -> providerIds
  session: Session | null;
  commissionRate: number; // demo 10%
}
