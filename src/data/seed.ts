import { required } from '@/lib/invariant';
// Sample (demonstration) data. Everything here is fictional: names, reviews and
// transactions are illustrative only. Built inside makeSeed() — never at module
// scope — so the edge runtime never evaluates it globally.
import avatarRahul from "@/assets/avatar-rahul.jpg";
import avatarPriya from "@/assets/avatar-priya.jpg";
import avatarSuresh from "@/assets/avatar-suresh.jpg";
import avatarAnanya from "@/assets/avatar-ananya.jpg";
import avatarArjun from "@/assets/avatar-arjun.jpg";
import avatarMeera from "@/assets/avatar-meera.jpg";
import imgInterior from "@/assets/portfolio-interior.jpg";
import imgEvent from "@/assets/portfolio-event.jpg";
import imgElectrical from "@/assets/portfolio-electrical.jpg";
import imgPhoto from "@/assets/portfolio-photo.jpg";

import { DEFAULT_COMMISSION_RATE, computeBill, splitCommission } from "@/lib/pricing";
import type {
  Address,
  AppNotification,
  AppState,
  Booking,
  Conversation,
  Invoice,
  Provider,
  ProviderVerification,
  Quotation,
  Report,
  Review,
  Transaction,
  User,
  VerificationStatus,
} from "@/lib/types";
import { findArea } from "./locations";

export const SEED_VERSION = 3;

export const DEMO_PASSWORD = "demo1234";

export const DEMO_ACCOUNTS = [
  { label: "Customer", email: "aarav@demo.skillconnect.in", description: "Aarav Sharma · books services in Pune" },
  { label: "Provider", email: "rahul@demo.skillconnect.in", description: "Rahul Patil · electrician, also uses customer mode" },
  { label: "Provider", email: "priya@demo.skillconnect.in", description: "Priya Nair · photographer (planned services)" },
  { label: "Admin", email: "admin@demo.skillconnect.in", description: "Platform administrator" },
] as const;

const PREFS = { booking: true, quotation: true, payment: true, message: true, review: true, system: true };

function addr(id: string, label: string, line: string, area: string): Address {
  const a = findArea(area);
  if (!a) throw new Error(`Unknown area ${area}`);
  return { id, label, line, area: a.area, city: a.city, pincode: a.pincode, geo: a.geo };
}

function user(
  id: string,
  name: string,
  email: string,
  phone: string,
  city: string,
  createdAt: string,
  opts: Partial<User> = {},
): User {
  return {
    id,
    name,
    email,
    phone,
    password: DEMO_PASSWORD,
    city,
    createdAt,
    emailVerified: true,
    phoneVerified: true,
    roles: { customer: true, provider: false, admin: false },
    preferredMode: "customer",
    addresses: [],
    status: "active",
    notificationPrefs: { ...PREFS },
    privacy: { showLastName: true, shareActivity: false },
    ...opts,
  };
}

function verification(
  identity: VerificationStatus,
  documents: VerificationStatus,
  skill: VerificationStatus,
  submittedAt = "2026-09-02T10:00:00Z",
  adminNote?: string,
): ProviderVerification {
  const docs: ProviderVerification["docs"] = [];
  if (identity !== "not_submitted")
    docs.push({ id: "d-id", kind: "identity", name: "Aadhaar card (masked)", fileName: "aadhaar_masked.pdf", uploadedAt: submittedAt, status: identity });
  if (documents !== "not_submitted")
    docs.push({ id: "d-cert", kind: "certificate", name: "Skill certificate", fileName: "certificate.pdf", uploadedAt: submittedAt, status: documents });
  if (skill !== "not_submitted")
    docs.push({ id: "d-work", kind: "work_evidence", name: "Previous work evidence", fileName: "work_samples.zip", uploadedAt: submittedAt, status: skill });
  return { identity, documents, skill, docs, submittedAt: docs.length ? submittedAt : undefined, adminNote };
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const ALL_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function provider(p: Partial<Provider> & Pick<Provider, "id" | "userId" | "name" | "title" | "categoryId" | "area">): Provider {
  const a = required(findArea(p.area));
  return {
    subcategories: [],
    skills: [],
    city: a.city,
    geo: a.geo,
    experienceYears: 5,
    qualifications: [],
    previousWork: "",
    about: "",
    languages: ["English", "Hindi"],
    startingPrice: 299,
    priceRange: [299, 3000],
    visitingCharge: 149,
    services: [],
    packages: [],
    additionalCharges: [],
    serviceAreas: [a.area],
    maxRadiusKm: 10,
    workingDays: WEEKDAYS,
    workingHours: { start: "09:00", end: "19:00" },
    daysOff: [],
    offersQuickService: false,
    online: false,
    verification: verification("not_submitted", "not_submitted", "not_submitted"),
    portfolio: [],
    joinedAt: "2026-03-01T10:00:00Z",
    responseTimeMins: 30,
    status: "active",
    onboardingComplete: true,
    ...p,
  };
}

function quote(id: string, version: number, createdAt: string, q: Partial<Quotation>): Quotation {
  return {
    id,
    version,
    createdAt,
    description: "",
    labour: 0,
    materials: 0,
    visiting: 0,
    other: 0,
    estimatedTime: "2 hours",
    terms: "Payment through SkillConnect after completion. 30-day workmanship warranty.",
    status: "sent",
    ...q,
  };
}

export function makeSeed(): AppState {
  const users: User[] = [
    user("u-aarav", "Aarav Sharma", "aarav@demo.skillconnect.in", "+91 98220 11234", "Pune", "2026-02-14T09:00:00Z", {
      addresses: [
        addr("a-aarav-home", "Home", "Flat 402, Shree Residency, Karve Road", "Kothrud"),
        addr("a-aarav-office", "Office", "Tower B, Quadron Business Park, Phase 2", "Hinjewadi"),
      ],
    }),
    user("u-isha", "Isha Verma", "isha@demo.skillconnect.in", "+91 98901 22345", "Pune", "2026-04-02T09:00:00Z", {
      addresses: [addr("a-isha-home", "Home", "B-12, Pancard Club Road", "Baner")],
    }),
    user("u-sana", "Sana Qureshi", "sana@demo.skillconnect.in", "+91 97654 33456", "Pune", "2026-05-11T09:00:00Z", {
      addresses: [addr("a-sana-home", "Home", "7th floor, Phoenix Towers", "Viman Nagar")],
    }),
    user("u-karan", "Karan Malhotra", "karan@demo.skillconnect.in", "+91 99300 44567", "Pune", "2026-06-20T09:00:00Z", {
      addresses: [addr("a-karan-home", "Home", "22, Lane 5, North Main Road", "Koregaon Park")],
    }),
    user("u-admin", "SkillConnect Admin", "admin@demo.skillconnect.in", "+91 20 4000 0000", "Pune", "2026-01-01T09:00:00Z", {
      roles: { customer: false, provider: false, admin: true },
    }),
  ];

  const P = (id: string, name: string, email: string, phone: string, city: string, avatar?: string, extra: Partial<User> = {}) =>
    user(`u-${id}`, name, email, phone, city, "2026-03-01T09:00:00Z", {
      avatar,
      roles: { customer: true, provider: true, admin: false },
      preferredMode: "provider",
      providerId: `p-${id}`,
      ...extra,
    });

  users.push(
    P("rahul", "Rahul Patil", "rahul@demo.skillconnect.in", "+91 98500 10001", "Pune", avatarRahul, {
      addresses: [addr("a-rahul-home", "Home", "Plot 18, Ideal Colony", "Kothrud")],
    }),
    P("priya", "Priya Nair", "priya@demo.skillconnect.in", "+91 98500 10002", "Pune", avatarPriya),
    P("suresh", "Suresh Kumar", "suresh@demo.skillconnect.in", "+91 98500 10003", "Pune", avatarSuresh),
    P("ananya", "Ananya Deshpande", "ananya@demo.skillconnect.in", "+91 98500 10004", "Pune", avatarAnanya),
    P("arjun", "Arjun Mehta", "arjun@demo.skillconnect.in", "+91 98500 10005", "Bengaluru", avatarArjun),
    P("meera", "Meera Iyer", "meera@demo.skillconnect.in", "+91 98500 10006", "Mumbai", avatarMeera),
    P("imran", "Imran Shaikh", "imran@demo.skillconnect.in", "+91 98500 10007", "Pune"),
    P("kavita", "Kavita Joshi", "kavita@demo.skillconnect.in", "+91 98500 10008", "Pune"),
    P("rohan", "Rohan Reddy", "rohan@demo.skillconnect.in", "+91 98500 10009", "Hyderabad"),
    P("deepak", "Deepak Yadav", "deepak@demo.skillconnect.in", "+91 98500 10010", "Mumbai"),
    P("sneha", "Sneha Kulkarni", "sneha@demo.skillconnect.in", "+91 98500 10011", "Pune"),
    P("fatima", "Fatima Khan", "fatima@demo.skillconnect.in", "+91 98500 10012", "Hyderabad"),
    P("neha", "Neha Gupta", "neha@demo.skillconnect.in", "+91 98500 10013", "Delhi"),
    P("vikram", "Vikram Singh", "vikram@demo.skillconnect.in", "+91 98500 10014", "Delhi"),
    P("manoj", "Manoj Pillai", "manoj@demo.skillconnect.in", "+91 98500 10015", "Bengaluru"),
    P("ritu", "Ritu Malhotra", "ritu@demo.skillconnect.in", "+91 98500 10016", "Pune"),
    P("kunal", "Kunal Shah", "kunal@demo.skillconnect.in", "+91 98500 10017", "Pune"),
  );

  const providers: Provider[] = [
    provider({
      id: "p-rahul", userId: "u-rahul", name: "Rahul Patil", title: "Licensed Electrician", categoryId: "electrician", area: "Kothrud",
      avatar: avatarRahul, experienceYears: 9, startingPrice: 299, priceRange: [299, 6000], visitingCharge: 149,
      subcategories: ["Wiring", "MCB / DB repair", "Fan installation", "Inverter setup"],
      skills: ["Fault diagnosis", "Concealed wiring", "DB upgrades", "Smart switches", "Inverter wiring"],
      qualifications: ["ITI Electrician (2015)", "Wireman licence — Maharashtra"],
      previousWork: "5 years with a Pune builder handling residential wiring; independent since 2021.",
      about: "I handle everything from a tripping MCB to complete flat rewiring. I explain the problem before starting, quote upfront and clean up after the job. Most quick-service calls in Kothrud and Karve Nagar are attended within 45 minutes.",
      languages: ["Marathi", "Hindi", "English"],
      services: [
        { id: "s1", name: "Fault diagnosis & repair", price: 299, unit: "per visit", description: "Find and fix tripping, sparking or dead points." },
        { id: "s2", name: "Ceiling fan installation", price: 349, unit: "per fan", description: "Includes mounting and regulator connection." },
        { id: "s3", name: "MCB / DB replacement", price: 1499, unit: "per board", description: "Labour only, materials quoted separately." },
        { id: "s4", name: "Full flat rewiring (2BHK)", price: 18000, unit: "per flat", description: "Concealed rewiring with ISI-marked wires." },
      ],
      packages: [
        { id: "pk1", name: "Home Safety Check", price: 799, description: "Complete electrical safety inspection", includes: ["DB inspection", "Earthing test", "Socket load check", "Written report"] },
        { id: "pk2", name: "Festive Lighting", price: 2499, description: "Decorative lighting setup for festivals", includes: ["Up to 10 points", "Timer switch", "Removal after festival"] },
      ],
      additionalCharges: ["Materials billed at MRP with receipt", "Night visits (after 9 pm): +₹200"],
      serviceAreas: ["Kothrud", "Karve Nagar", "Warje", "Erandwane", "Aundh", "Baner"],
      maxRadiusKm: 12, workingDays: ALL_DAYS, workingHours: { start: "08:00", end: "21:00" },
      offersQuickService: true, online: true, verification: verification("approved", "approved", "approved", "2026-03-04T10:00:00Z"),
      portfolio: [
        { id: "pf1", title: "Distribution board upgrade", description: "Replaced an old fuse box with an 8-way DB, RCCB and labelled circuits for a 3BHK in Kothrud.", image: imgElectrical, date: "2026-08-12" },
      ],
      joinedAt: "2026-03-01T10:00:00Z", responseTimeMins: 12,
    }),
    provider({
      id: "p-suresh", userId: "u-suresh", name: "Suresh Kumar", title: "Senior Plumber", categoryId: "plumbing", area: "Aundh",
      avatar: avatarSuresh, experienceYears: 12, startingPrice: 249, priceRange: [249, 8000], visitingCharge: 99,
      subcategories: ["Leak repair", "Tap & mixer", "Drain blockage", "Bathroom fittings"],
      skills: ["Leak detection", "CPVC piping", "Bathroom fitting", "Drain cleaning"],
      qualifications: ["ITI Plumber"], previousWork: "Maintenance plumber for a housing society in Aundh for 6 years.",
      about: "Twelve years fixing leaks, blockages and bathroom fittings. I carry common spares so most jobs are finished in one visit.",
      languages: ["Hindi", "Marathi"],
      services: [
        { id: "s1", name: "Leak repair", price: 249, unit: "per point", description: "Tap, pipe or joint leakage." },
        { id: "s2", name: "Drain unclogging", price: 399, unit: "per drain", description: "Kitchen or bathroom drain." },
      ],
      serviceAreas: ["Aundh", "Baner", "Pashan", "Kothrud", "Shivaji Nagar"], maxRadiusKm: 10,
      offersQuickService: true, online: true, verification: verification("approved", "approved", "pending", "2026-10-28T10:00:00Z"),
      responseTimeMins: 20,
    }),
    provider({
      id: "p-imran", userId: "u-imran", name: "Imran Shaikh", title: "AC & Refrigeration Technician", categoryId: "ac-repair", area: "Viman Nagar",
      experienceYears: 7, startingPrice: 449, priceRange: [449, 4500], visitingCharge: 199,
      subcategories: ["AC service", "Gas refill", "Installation"], skills: ["Split & window AC", "Inverter AC", "Gas charging"],
      about: "Split and window AC servicing, gas refill and installation across east Pune.",
      services: [{ id: "s1", name: "AC jet service", price: 549, unit: "per unit", description: "Foam + jet wash of indoor and outdoor units." }],
      serviceAreas: ["Viman Nagar", "Kalyani Nagar", "Koregaon Park", "Kharadi", "Hadapsar"], maxRadiusKm: 15,
      offersQuickService: true, online: true, verification: verification("approved", "pending", "not_submitted", "2026-11-15T10:00:00Z"),
    }),
    provider({
      id: "p-kavita", userId: "u-kavita", name: "Kavita Joshi", title: "Home Cleaning Specialist", categoryId: "cleaning", area: "Baner",
      experienceYears: 5, startingPrice: 699, priceRange: [699, 6500], visitingCharge: 0,
      subcategories: ["Deep cleaning", "Kitchen", "Sofa & carpet"], skills: ["Deep cleaning", "Eco-friendly products", "Team of 3"],
      about: "I lead a three-person team for deep cleaning of homes and kitchens using eco-friendly products.",
      packages: [{ id: "pk1", name: "2BHK Deep Clean", price: 3999, description: "Whole-home deep clean", includes: ["Kitchen degreasing", "Bathrooms", "Windows", "Balcony"] }],
      serviceAreas: ["Baner", "Aundh", "Wakad", "Balewadi"], maxRadiusKm: 12,
      offersQuickService: true, online: false, verification: verification("approved", "approved", "approved"),
    }),
    provider({
      id: "p-rohan", userId: "u-rohan", name: "Rohan Reddy", title: "Appliance Repair Expert", categoryId: "appliance-repair", area: "Gachibowli",
      experienceYears: 6, startingPrice: 299, priceRange: [299, 5000], visitingCharge: 149,
      subcategories: ["Washing machine", "Refrigerator", "Microwave"], skills: ["Front-load washers", "Inverter fridges", "PCB repair"],
      about: "Repairs for all major washing machine and refrigerator brands in west Hyderabad.",
      serviceAreas: ["Gachibowli", "Madhapur", "Kondapur"], offersQuickService: true, online: true,
      verification: verification("approved", "approved", "not_submitted"),
    }),
    provider({
      id: "p-deepak", userId: "u-deepak", name: "Deepak Yadav", title: "Electrician", categoryId: "electrician", area: "Andheri West",
      experienceYears: 4, startingPrice: 249, priceRange: [249, 4000], visitingCharge: 149,
      subcategories: ["Wiring", "Switch & socket"], skills: ["Switchboards", "Lighting"],
      about: "Residential electrical work in Andheri and Juhu. Recently joined SkillConnect.",
      serviceAreas: ["Andheri West", "Juhu", "Versova"], offersQuickService: true, online: true,
      verification: verification("pending", "pending", "not_submitted", "2026-11-18T10:00:00Z"), joinedAt: "2026-11-10T10:00:00Z",
    }),
    provider({
      id: "p-manoj", userId: "u-manoj", name: "Manoj Pillai", title: "Plumber", categoryId: "plumbing", area: "Koramangala",
      experienceYears: 8, startingPrice: 299, priceRange: [299, 6000], visitingCharge: 99,
      subcategories: ["Leak repair", "Water tank"], skills: ["Pipe fitting", "Motor & tank"],
      about: "Plumbing and water tank work around Koramangala and HSR.", serviceAreas: ["Koramangala", "HSR Layout", "BTM"],
      offersQuickService: true, online: false, verification: verification("approved", "not_submitted", "not_submitted"),
    }),
    provider({
      id: "p-priya", userId: "u-priya", name: "Priya Nair", title: "Wedding & Portrait Photographer", categoryId: "photography", area: "Koregaon Park",
      avatar: avatarPriya, experienceYears: 8, startingPrice: 6999, priceRange: [6999, 120000], visitingCharge: 0,
      subcategories: ["Wedding", "Pre-wedding", "Portraits", "Events"],
      skills: ["Candid photography", "Cinematic films", "Natural light portraits", "Album design"],
      qualifications: ["Diploma in Photography — Symbiosis (2017)"], previousWork: "Associate photographer at a Mumbai wedding studio (2017–2020).",
      about: "I photograph weddings, family milestones and portraits with a candid, natural-light style. Every booking starts with a short call so I understand the people and moments that matter to you.",
      languages: ["English", "Hindi", "Malayalam"],
      services: [
        { id: "s1", name: "Portrait session", price: 6999, unit: "per session", description: "2 hours, 40 edited photos." },
        { id: "s2", name: "Event coverage", price: 14999, unit: "per event", description: "Up to 5 hours, 150+ edited photos." },
      ],
      packages: [
        { id: "pk1", name: "Celebration", price: 14999, description: "Birthdays & anniversaries", includes: ["5 hours coverage", "150+ edited photos", "Online gallery"] },
        { id: "pk2", name: "Pre-wedding", price: 24999, description: "Two-location couple shoot", includes: ["6 hours", "2 outfits", "60 edited photos", "1-min teaser film"] },
        { id: "pk3", name: "Wedding Day", price: 79999, description: "Full-day wedding coverage", includes: ["2 photographers", "Candid + traditional", "Premium album", "Highlights film"] },
      ],
      additionalCharges: ["Travel outside Pune billed at actuals", "Extra hour: ₹2,500"],
      serviceAreas: ["Pune", "Lonavala", "Mumbai (travel extra)"], maxRadiusKm: 50,
      workingDays: ALL_DAYS, workingHours: { start: "07:00", end: "22:00" }, daysOff: ["2026-12-25"],
      offersQuickService: false, online: false, verification: verification("approved", "approved", "approved"),
      portfolio: [
        { id: "pf1", title: "Golden-hour pre-wedding", description: "Heritage garden shoot for Sana & Ameen, Pune.", image: imgPhoto, date: "2026-09-21" },
        { id: "pf2", title: "Reception stage", description: "Evening reception coverage with warm floral decor.", image: imgEvent, date: "2026-02-14" },
      ],
      responseTimeMins: 45,
    }),
    provider({
      id: "p-sneha", userId: "u-sneha", name: "Sneha Kulkarni", title: "Event & Product Photographer", categoryId: "photography", area: "Baner",
      experienceYears: 3, startingPrice: 4999, priceRange: [4999, 40000], visitingCharge: 0,
      subcategories: ["Events", "Product"], skills: ["Product styling", "Corporate events"],
      about: "Clean, bright photography for small businesses, product catalogues and corporate events.",
      packages: [{ id: "pk1", name: "Product Starter", price: 4999, description: "Up to 15 products", includes: ["White background", "30 edited images", "2-day delivery"] }],
      serviceAreas: ["Pune"], maxRadiusKm: 30, verification: verification("approved", "pending", "not_submitted", "2026-11-12T10:00:00Z"),
      joinedAt: "2026-10-01T10:00:00Z",
    }),
    provider({
      id: "p-ananya", userId: "u-ananya", name: "Ananya Deshpande", title: "Event Planner & Decor Designer", categoryId: "event-planning", area: "Shivaji Nagar",
      avatar: avatarAnanya, experienceYears: 10, startingPrice: 14999, priceRange: [14999, 300000], visitingCharge: 0,
      subcategories: ["Birthday", "Corporate", "Anniversary", "Festive"],
      skills: ["Theme decor", "Vendor management", "Kids' parties", "Corporate offsites"],
      about: "From intimate birthdays to 300-guest corporate evenings, I plan the theme, decor, vendors and day-of coordination so you can enjoy the event.",
      languages: ["Marathi", "Hindi", "English"],
      packages: [
        { id: "pk1", name: "Kids' Birthday", price: 24999, description: "Up to 40 guests", includes: ["Theme decor", "Cake table", "Games host", "Return gifts sourcing"] },
        { id: "pk2", name: "Corporate Evening", price: 89999, description: "Up to 150 guests", includes: ["Venue sourcing", "Stage & AV", "Catering coordination"] },
      ],
      serviceAreas: ["Pune", "Pimpri-Chinchwad"], maxRadiusKm: 40,
      verification: verification("approved", "approved", "approved"),
      portfolio: [{ id: "pf1", title: "Marigold reception stage", description: "Floral stage and lighting for a 200-guest reception.", image: imgEvent, date: "2026-03-08" }],
    }),
    provider({
      id: "p-kunal", userId: "u-kunal", name: "Kunal Shah", title: "Event Planner", categoryId: "event-planning", area: "Wakad",
      experienceYears: 4, startingPrice: 9999, priceRange: [9999, 150000], visitingCharge: 0,
      subcategories: ["Birthday", "Baby shower"], skills: ["Balloon decor", "Budget events"],
      about: "Budget-friendly birthday and baby-shower planning in west Pune.",
      packages: [{ id: "pk1", name: "Birthday Basic", price: 14999, description: "Up to 30 guests", includes: ["Balloon decor", "Cake table", "Photo booth"] }],
      serviceAreas: ["Wakad", "Hinjewadi", "Baner"], maxRadiusKm: 20,
      verification: verification("approved", "needs_info", "not_submitted", "2026-11-05T10:00:00Z", "Please upload a clearer copy of your GST certificate."),
      joinedAt: "2026-10-20T10:00:00Z",
    }),
    provider({
      id: "p-ritu", userId: "u-ritu", name: "Ritu Malhotra", title: "Interior Designer", categoryId: "interior-design", area: "Baner",
      experienceYears: 6, startingPrice: 9999, priceRange: [9999, 900000], visitingCharge: 999,
      subcategories: ["Living room", "Modular kitchen", "Consultation"], skills: ["Space planning", "3D renders", "Modular kitchens"],
      about: "Practical, warm interiors for Pune apartments — from one-room makeovers to full turnkey projects.",
      packages: [{ id: "pk1", name: "Design Consultation", price: 2999, description: "90-minute site visit", includes: ["Layout suggestions", "Mood board", "Budget estimate"] }],
      serviceAreas: ["Pune"], maxRadiusKm: 30, verification: verification("approved", "approved", "approved"),
      portfolio: [{ id: "pf1", title: "Baner 3BHK living room", description: "Warm wood, cream upholstery and lavender accents.", image: imgInterior, date: "2026-07-30" }],
    }),
    provider({
      id: "p-arjun", userId: "u-arjun", name: "Arjun Mehta", title: "Interior Architect", categoryId: "interior-design", area: "Indiranagar",
      avatar: avatarArjun, experienceYears: 9, startingPrice: 14999, priceRange: [14999, 1500000], visitingCharge: 1499,
      subcategories: ["Living room", "Bedroom", "Office"], skills: ["Turnkey projects", "Space planning", "Lighting design"],
      qualifications: ["B.Arch — RV College of Architecture"],
      about: "Interior architect delivering turnkey homes and studios across Bengaluru.",
      packages: [{ id: "pk1", name: "Room Makeover", price: 49999, description: "Design + execution for one room", includes: ["3D design", "Furniture sourcing", "Site supervision"] }],
      serviceAreas: ["Bengaluru"], maxRadiusKm: 35, verification: verification("approved", "approved", "approved"),
      portfolio: [{ id: "pf1", title: "Indiranagar living room", description: "Living room redesign with custom joinery.", image: imgInterior, date: "2026-05-18" }],
    }),
    provider({
      id: "p-meera", userId: "u-meera", name: "Meera Iyer", title: "Bridal & Party Makeup Artist", categoryId: "beauty-makeup", area: "Bandra West",
      avatar: avatarMeera, experienceYears: 6, startingPrice: 2999, priceRange: [2999, 45000], visitingCharge: 0,
      subcategories: ["Bridal", "Party", "HD makeup"], skills: ["Airbrush", "HD makeup", "Hairstyling"],
      about: "Soft, skin-first bridal and party makeup. I travel to your venue across Mumbai.",
      packages: [{ id: "pk1", name: "Bridal HD", price: 24999, description: "Wedding day look", includes: ["HD makeup", "Hairstyling", "Draping", "Trial session"] }],
      serviceAreas: ["Mumbai"], maxRadiusKm: 30, verification: verification("approved", "approved", "pending"),
    }),
    provider({
      id: "p-fatima", userId: "u-fatima", name: "Fatima Khan", title: "Caterer — Hyderabadi Cuisine", categoryId: "catering", area: "Banjara Hills",
      experienceYears: 11, startingPrice: 449, priceRange: [449, 250000], visitingCharge: 0,
      subcategories: ["Wedding", "Live counters"], skills: ["Hyderabadi biryani", "Live counters", "Large events"],
      about: "Authentic Hyderabadi catering for 20 to 1,000 guests. Price is per plate.",
      serviceAreas: ["Hyderabad", "Secunderabad"], maxRadiusKm: 40, verification: verification("approved", "approved", "approved"),
    }),
    provider({
      id: "p-neha", userId: "u-neha", name: "Neha Gupta", title: "Maths & Science Tutor", categoryId: "tutoring", area: "Saket",
      experienceYears: 5, startingPrice: 599, priceRange: [599, 12000], visitingCharge: 0,
      subcategories: ["Maths", "Science", "Exam prep"], skills: ["CBSE", "ICSE", "JEE foundation"],
      qualifications: ["M.Sc. Mathematics — Delhi University"],
      about: "Patient, concept-first tutoring for classes 6–12. Home and online sessions.",
      serviceAreas: ["South Delhi"], maxRadiusKm: 10, verification: verification("approved", "approved", "not_submitted"),
    }),
    provider({
      id: "p-vikram", userId: "u-vikram", name: "Vikram Singh", title: "Certified Personal Trainer", categoryId: "fitness-training", area: "Dwarka",
      experienceYears: 7, startingPrice: 899, priceRange: [899, 18000], visitingCharge: 0,
      subcategories: ["Personal training", "Weight loss"], skills: ["Strength training", "Fat loss", "Senior fitness"],
      qualifications: ["ACE Certified Personal Trainer"],
      about: "Home and park sessions focused on sustainable strength and fat loss.",
      serviceAreas: ["Dwarka", "Janakpuri"], maxRadiusKm: 8, verification: verification("approved", "approved", "approved"),
    }),
  ];

  // ---------- bookings, invoices, transactions, reviews ----------
  const bookings: Booking[] = [];
  const invoices: Invoice[] = [];
  const transactions: Transaction[] = [];
  const reviews: Review[] = [];
  const userById = (id: string) => required(users.find((u) => u.id === id));
  const provById = (id: string) => required(providers.find((p) => p.id === id));
  let invoiceSeq = 1;
  let txSeq = 1;

  function base(b: Partial<Booking> & Pick<Booking, "id" | "customerId" | "providerId" | "title" | "date" | "status" | "createdAt">): Booking {
    const prov = provById(b.providerId);
    const cust = userById(b.customerId);
    return {
      mode: prov.offersQuickService ? "quick" : "planned",
      categoryId: prov.categoryId,
      description: "",
      address: required(cust.addresses[0]),
      time: "10:00",
      referenceImages: [],
      updatedAt: b.createdAt,
      quotations: [],
      additionalCosts: [],
      progress: [{ id: `${b.id}-p0`, type: "created", by: "customer", note: "Request sent to provider", photos: [], createdAt: b.createdAt }],
      providerConfirmed: false,
      customerConfirmedCompletion: false,
      ...b,
    };
  }

  /** Completed + paid job with invoice, transaction and (optional) reviews. */
  function completed(opts: {
    id: string;
    customerId: string;
    providerId: string;
    title: string;
    date: string;
    labour: number;
    materials?: number;
    visiting?: number;
    other?: number;
    payout?: Transaction["payoutStatus"];
    review?: { overall: number; text: string; ratings?: Record<string, number>; response?: string };
    customerReview?: { overall: number; text: string };
    description?: string;
  }) {
    const at = `${opts.date}T10:00:00Z`;
    const b = base({
      id: opts.id,
      customerId: opts.customerId,
      providerId: opts.providerId,
      title: opts.title,
      description: opts.description ?? opts.title,
      date: opts.date,
      status: "completed",
      createdAt: `${opts.date}T04:00:00Z`,
      updatedAt: at,
      providerConfirmed: true,
      customerConfirmedCompletion: true,
      quotations: [
        quote(`${opts.id}-q1`, 1, `${opts.date}T05:00:00Z`, {
          description: opts.title,
          labour: opts.labour,
          materials: opts.materials ?? 0,
          visiting: opts.visiting ?? 0,
          other: opts.other ?? 0,
          status: "accepted",
        }),
      ],
    });
    b.progress.push(
      { id: `${opts.id}-p1`, type: "accepted", by: "provider", note: "Quotation accepted and booking confirmed", photos: [], createdAt: `${opts.date}T05:30:00Z` },
      { id: `${opts.id}-p2`, type: "started", by: "provider", note: "Work started", photos: [], createdAt: `${opts.date}T07:00:00Z` },
      { id: `${opts.id}-p3`, type: "completed", by: "provider", note: "Work completed", photos: [], createdAt: `${opts.date}T09:00:00Z` },
      { id: `${opts.id}-p4`, type: "confirmed", by: "customer", note: "Customer confirmed completion", photos: [], createdAt: at },
    );
    const bill = computeBill(b);
    const invId = `INV-2026-${String(invoiceSeq++).padStart(4, "0")}`;
    invoices.push({ id: invId, bookingId: b.id, createdAt: at, description: b.title, ...bill, status: "paid", paidAt: at });
    b.invoiceId = invId;
    const split = splitCommission(bill.total, DEFAULT_COMMISSION_RATE);
    transactions.push({
      id: `TXN-${String(txSeq++).padStart(5, "0")}`,
      bookingId: b.id,
      invoiceId: invId,
      customerId: b.customerId,
      providerId: b.providerId,
      amount: split.amount,
      commission: split.commission,
      providerEarning: split.providerEarning,
      method: txSeq % 3 === 0 ? "card" : "upi",
      status: "success",
      payoutStatus: opts.payout ?? "paid",
      createdAt: at,
      reference: `DEMO-${opts.id.replace(/\D/g, "")}${txSeq}`,
    });
    if (opts.review) {
      reviews.push({
        id: `r-${opts.id}-c`,
        bookingId: b.id,
        direction: "customer_to_provider",
        authorUserId: b.customerId,
        providerId: b.providerId,
        customerId: b.customerId,
        ratings: opts.review.ratings ?? {
          "Service quality": opts.review.overall,
          "Professional behaviour": opts.review.overall,
          Punctuality: Math.max(1, opts.review.overall - (opts.review.overall > 4 ? 0 : 1)),
          Communication: opts.review.overall,
        },
        overall: opts.review.overall,
        text: opts.review.text,
        photos: [],
        createdAt: `${opts.date}T14:00:00Z`,
        response: opts.review.response ? { text: opts.review.response, createdAt: `${opts.date}T18:00:00Z` } : undefined,
      });
    }
    if (opts.customerReview) {
      reviews.push({
        id: `r-${opts.id}-p`,
        bookingId: b.id,
        direction: "provider_to_customer",
        authorUserId: provById(b.providerId).userId,
        providerId: b.providerId,
        customerId: b.customerId,
        ratings: { Communication: opts.customerReview.overall, "Professional behaviour": opts.customerReview.overall, Cooperation: opts.customerReview.overall, "Booking reliability": opts.customerReview.overall },
        overall: opts.customerReview.overall,
        text: opts.customerReview.text,
        photos: [],
        createdAt: `${opts.date}T15:00:00Z`,
      });
    }
    bookings.push(b);
    return b;
  }

  // Rahul's history (drives the provider earnings chart Jun–Nov 2026)
  completed({ id: "SC-B-1001", customerId: "u-aarav", providerId: "p-rahul", title: "Frequent MCB tripping in kitchen", date: "2026-10-28", labour: 1200, materials: 650, visiting: 149, payout: "paid",
    description: "Kitchen MCB trips whenever the microwave and induction run together.",
    review: { overall: 5, text: "Rahul found a loose neutral in the DB within minutes and explained everything before replacing the MCB. Neat work and fair pricing.", response: "Thank you Aarav! Do call if the induction circuit gives any trouble." },
    customerReview: { overall: 5, text: "Clear instructions and kept the area accessible. Pleasant to work with." } });
  completed({ id: "SC-B-0961", customerId: "u-sana", providerId: "p-rahul", title: "Inverter wiring check", date: "2026-11-09", labour: 900, materials: 450, visiting: 149, payout: "pending",
    review: { overall: 4, text: "Quick and polite. Arrived 20 minutes late but called ahead." } });
  completed({ id: "SC-B-0912", customerId: "u-isha", providerId: "p-rahul", title: "Install 4 LED panels", date: "2026-10-15", labour: 1400, materials: 0, visiting: 149, payout: "paid",
    review: { overall: 5, text: "Very tidy work, took care to cover our furniture." } });
  completed({ id: "SC-B-0874", customerId: "u-karan", providerId: "p-rahul", title: "2BHK partial rewiring", date: "2026-09-19", labour: 7800, materials: 4600, visiting: 0, payout: "paid",
    review: { overall: 5, text: "Rewired two bedrooms in a day and a half. Materials bill matched the quotation exactly." } });
  completed({ id: "SC-B-0820", customerId: "u-aarav", providerId: "p-rahul", title: "Geyser point installation", date: "2026-08-23", labour: 1100, materials: 750, visiting: 149, payout: "paid" });
  completed({ id: "SC-B-0781", customerId: "u-sana", providerId: "p-rahul", title: "Doorbell & switchboard repair", date: "2026-07-30", labour: 600, materials: 220, visiting: 149, payout: "paid",
    review: { overall: 4, text: "Good work, slightly more expensive than I expected but he explained why." } });
  completed({ id: "SC-B-0733", customerId: "u-isha", providerId: "p-rahul", title: "Home safety check", date: "2026-06-18", labour: 799, payout: "paid" });
  completed({ id: "SC-B-0948", customerId: "u-karan", providerId: "p-rahul", title: "Festive lighting setup", date: "2026-11-02", labour: 2499, payout: "processing" });

  // Priya
  completed({ id: "SC-B-0855", customerId: "u-sana", providerId: "p-priya", title: "Pre-wedding shoot at heritage garden", date: "2026-09-21", labour: 24999, other: 1500, payout: "paid",
    review: { overall: 5, text: "Priya made us feel completely at ease. The golden-hour photos are stunning and arrived a week early." } });
  completed({ id: "SC-B-0702", customerId: "u-karan", providerId: "p-priya", title: "Family portrait session", date: "2026-06-29", labour: 6999, payout: "paid",
    review: { overall: 4, text: "Lovely photos of my parents. Editing took a little longer than promised." , response: "Thanks Karan — the delay was on me, I've since added an editor to my team." } });

  // Others (ratings for marketplace browsing)
  completed({ id: "SC-B-0890", customerId: "u-isha", providerId: "p-suresh", title: "Bathroom tap replacement", date: "2026-10-02", labour: 350, materials: 1200, visiting: 99,
    review: { overall: 5, text: "Brought the right spares, done in 30 minutes." } });
  completed({ id: "SC-B-0799", customerId: "u-karan", providerId: "p-suresh", title: "Kitchen drain blockage", date: "2026-08-11", labour: 399, visiting: 99,
    review: { overall: 3, text: "Fixed the blockage but left the area messy." } });
  completed({ id: "SC-B-0866", customerId: "u-karan", providerId: "p-ananya", title: "Corporate Diwali evening", date: "2026-10-24", labour: 65000, materials: 22000, other: 3000,
    review: { overall: 5, text: "Flawless coordination with 140 guests. Our team still talks about the decor." } });
  completed({ id: "SC-B-0744", customerId: "u-isha", providerId: "p-ananya", title: "Son's 7th birthday", date: "2026-07-12", labour: 18000, materials: 7000,
    review: { overall: 5, text: "Space theme was magical and she handled every vendor." } });
  completed({ id: "SC-B-0812", customerId: "u-sana", providerId: "p-kavita", title: "2BHK deep cleaning", date: "2026-08-30", labour: 3999,
    review: { overall: 4, text: "Kitchen looks brand new. Team was courteous." } });
  completed({ id: "SC-B-0836", customerId: "u-aarav", providerId: "p-imran", title: "AC jet service × 2", date: "2026-09-05", labour: 1098, visiting: 199,
    review: { overall: 4, text: "Cooling is much better now. Explained the filter cleaning routine." } });
  completed({ id: "SC-B-0901", customerId: "u-karan", providerId: "p-ritu", title: "Living room design consultation", date: "2026-10-08", labour: 2999,
    review: { overall: 5, text: "Practical suggestions that fit our budget. The mood board was very helpful." } });
  completed({ id: "SC-B-0770", customerId: "u-karan", providerId: "p-arjun", title: "Studio apartment makeover", date: "2026-07-21", labour: 42000, materials: 61000,
    review: { overall: 5, text: "Turned a bare studio into a warm home in 4 weeks." } });
  completed({ id: "SC-B-0759", customerId: "u-isha", providerId: "p-meera", title: "Sangeet party makeup", date: "2026-07-05", labour: 4999,
    review: { overall: 5, text: "Light, long-lasting makeup exactly as I wanted." } });
  completed({ id: "SC-B-0727", customerId: "u-sana", providerId: "p-fatima", title: "Eid dinner for 40 guests", date: "2026-06-17", labour: 21600, other: 2400,
    review: { overall: 5, text: "The biryani was the star of the evening." } });
  completed({ id: "SC-B-0790", customerId: "u-isha", providerId: "p-neha", title: "Class 10 maths — 8 sessions", date: "2026-08-04", labour: 4800,
    review: { overall: 5, text: "My niece finally enjoys algebra." } });
  completed({ id: "SC-B-0805", customerId: "u-karan", providerId: "p-vikram", title: "12-session strength programme", date: "2026-08-20", labour: 10800,
    review: { overall: 4, text: "Structured and motivating sessions." } });
  completed({ id: "SC-B-0882", customerId: "u-sana", providerId: "p-rohan", title: "Front-load washer drum issue", date: "2026-09-27", labour: 650, materials: 1850, visiting: 149,
    review: { overall: 4, text: "Diagnosed a bearing issue correctly." } });
  completed({ id: "SC-B-0845", customerId: "u-karan", providerId: "p-manoj", title: "Overhead tank cleaning", date: "2026-09-12", labour: 1200,
    review: { overall: 4, text: "On time and thorough." } });

  // Active / in-flight bookings
  const b1002 = base({
    id: "SC-B-1002", mode: "planned", customerId: "u-aarav", providerId: "p-priya", categoryId: "photography",
    title: "Parents' 25th anniversary photoshoot",
    description: "Evening dinner party for about 50 guests at home terrace, plus a 30-minute couple portrait session for my parents before guests arrive.",
    date: "2026-12-06", time: "17:00", budget: { min: 12000, max: 20000 }, status: "confirmed",
    createdAt: "2026-11-08T09:15:00Z", updatedAt: "2026-11-14T12:00:00Z", providerConfirmed: true,
    quotations: [
      quote("q-1002-1", 1, "2026-11-09T08:00:00Z", { description: "Celebration package — 5 hours, 150+ edited photos, online gallery", labour: 14999, other: 4000, estimatedTime: "5 hours on the day, delivery in 10 days", status: "superseded", customerNote: "Could we skip the printed album and keep it within ₹16,000?" }),
      quote("q-1002-2", 2, "2026-11-10T10:30:00Z", { description: "Celebration package — 5 hours, 150+ edited photos, online gallery (no printed album)", labour: 14999, other: 1000, estimatedTime: "5 hours on the day, delivery in 10 days", status: "accepted" }),
    ],
  });
  b1002.progress.push(
    { id: "p-1002-1", type: "status", by: "provider", note: "Quotation v1 sent", photos: [], createdAt: "2026-11-09T08:00:00Z" },
    { id: "p-1002-2", type: "status", by: "customer", note: "Revision requested: skip printed album", photos: [], createdAt: "2026-11-09T15:00:00Z" },
    { id: "p-1002-3", type: "status", by: "provider", note: "Revised quotation v2 sent", photos: [], createdAt: "2026-11-10T10:30:00Z" },
    { id: "p-1002-4", type: "accepted", by: "customer", note: "Quotation v2 accepted", photos: [], createdAt: "2026-11-12T09:00:00Z" },
    { id: "p-1002-5", type: "status", by: "provider", note: "Booking confirmed by Priya", photos: [], createdAt: "2026-11-14T12:00:00Z" },
  );
  bookings.push(b1002);

  const b1003 = base({
    id: "SC-B-1003", mode: "quick", customerId: "u-aarav", providerId: "p-suresh", categoryId: "plumbing",
    title: "Kitchen sink leaking under the cabinet", description: "Water collects under the sink cabinet every time we use the tap. Started two days ago.",
    urgency: "urgent", date: "2026-11-20", time: "09:30", budget: { min: 500, max: 1200 }, status: "in_progress",
    createdAt: "2026-11-20T03:10:00Z", updatedAt: "2026-11-20T05:20:00Z", providerConfirmed: true,
    quotations: [quote("q-1003-1", 1, "2026-11-20T03:30:00Z", { description: "Replace waste coupling and reseal sink outlet", labour: 450, materials: 300, visiting: 99, estimatedTime: "1 hour", status: "accepted" })],
    additionalCosts: [{ id: "ac-1003-1", description: "Replace corroded P-trap", amount: 450, reason: "The P-trap is cracked and will leak again even after resealing.", status: "pending", createdAt: "2026-11-20T05:20:00Z" }],
  });
  b1003.progress.push(
    { id: "p-1003-1", type: "accepted", by: "provider", note: "Suresh accepted the request", photos: [], createdAt: "2026-11-20T03:20:00Z" },
    { id: "p-1003-2", type: "accepted", by: "customer", note: "Quotation accepted — booking confirmed", photos: [], createdAt: "2026-11-20T03:40:00Z" },
    { id: "p-1003-3", type: "started", by: "provider", note: "Reached site and started work", photos: [], createdAt: "2026-11-20T04:45:00Z" },
    { id: "p-1003-4", type: "update", by: "provider", note: "Found the P-trap cracked. Sent an additional-cost request for your approval.", photos: [], createdAt: "2026-11-20T05:20:00Z" },
  );
  bookings.push(b1003);

  bookings.push(
    base({
      id: "SC-B-1004", mode: "planned", customerId: "u-aarav", providerId: "p-ananya", categoryId: "event-planning",
      title: "Daughter's 5th birthday party", description: "Jungle theme party for ~35 guests (20 kids) at our society clubhouse. Need decor, a games host and cake table setup.",
      date: "2026-12-20", time: "16:00", budget: { min: 20000, max: 35000 }, status: "quotation_received",
      createdAt: "2026-11-16T11:00:00Z", updatedAt: "2026-11-18T09:00:00Z",
      quotations: [quote("q-1004-1", 1, "2026-11-18T09:00:00Z", { description: "Kids' Birthday package — jungle theme decor, games host (2 hrs), cake table, entry arch", labour: 18000, materials: 9500, other: 2500, estimatedTime: "Setup 3 hours before party", status: "sent" })],
    }),
    base({
      id: "SC-B-1005", mode: "quick", customerId: "u-isha", providerId: "p-rahul", categoryId: "electrician",
      title: "Install 3 ceiling fans", description: "New flat — 3 ceiling fans (already purchased) need installation with regulators.",
      urgency: "normal", date: "2026-11-21", time: "11:00", budget: { min: 800, max: 1500 }, status: "request_sent",
      createdAt: "2026-11-20T07:40:00Z", updatedAt: "2026-11-20T07:40:00Z",
    }),
    base({
      id: "SC-B-1006", mode: "quick", customerId: "u-sana", providerId: "p-rahul", categoryId: "electrician",
      title: "Bedroom switchboard sparking", description: "Sparks when switching on the AC point. Turned off the circuit for now.",
      urgency: "emergency", date: "2026-11-20", time: "14:00", status: "request_sent",
      createdAt: "2026-11-20T08:55:00Z", updatedAt: "2026-11-20T08:55:00Z",
    }),
  );

  const b1007 = base({
    id: "SC-B-1007", mode: "planned", customerId: "u-isha", providerId: "p-rahul", categoryId: "electrician",
    title: "Switchboard replacement in living room", description: "Replace 2 old switchboards with modular ones.",
    date: "2026-11-23", time: "10:00", status: "confirmed", createdAt: "2026-11-15T10:00:00Z", updatedAt: "2026-11-16T10:00:00Z",
    providerConfirmed: true,
    quotations: [quote("q-1007-1", 1, "2026-11-15T12:00:00Z", { description: "2 modular switchboards (labour + plates)", labour: 900, materials: 1800, visiting: 149, estimatedTime: "2 hours", status: "accepted" })],
  });
  b1007.mode = "quick";
  bookings.push(b1007);

  bookings.push(
    base({
      id: "SC-B-1008", mode: "planned", customerId: "u-karan", providerId: "p-priya", categoryId: "photography",
      title: "Product shoot for home bakery", description: "About 20 cakes and cookie boxes for my Instagram store. Bright, clean style.",
      date: "2026-12-02", time: "11:00", budget: { min: 5000, max: 9000 }, status: "request_sent",
      createdAt: "2026-11-19T13:00:00Z", updatedAt: "2026-11-19T13:00:00Z",
    }),
    base({
      id: "SC-B-1009", mode: "quick", customerId: "u-aarav", providerId: "p-imran", categoryId: "ac-repair",
      title: "AC not cooling in bedroom", date: "2026-11-11", time: "15:00", status: "cancelled",
      createdAt: "2026-11-11T06:00:00Z", updatedAt: "2026-11-11T06:30:00Z", cancelReason: "Issue resolved after resetting the stabiliser.",
    }),
  );

  const b1010 = base({
    id: "SC-B-1010", mode: "quick", customerId: "u-karan", providerId: "p-rahul", categoryId: "electrician",
    title: "Kitchen chimney point wiring", description: "Need a new 16A point for the chimney.",
    date: "2026-11-20", time: "12:00", status: "in_progress", createdAt: "2026-11-19T08:00:00Z", updatedAt: "2026-11-20T06:30:00Z",
    providerConfirmed: true, address: required(userById("u-karan").addresses[0]),
    quotations: [quote("q-1010-1", 1, "2026-11-19T09:00:00Z", { description: "New 16A point with concealed wiring (3 m)", labour: 700, materials: 550, visiting: 149, estimatedTime: "1.5 hours", status: "accepted" })],
  });
  b1010.progress.push(
    { id: "p-1010-1", type: "accepted", by: "customer", note: "Quotation accepted — booking confirmed", photos: [], createdAt: "2026-11-19T10:00:00Z" },
    { id: "p-1010-2", type: "started", by: "provider", note: "Work started — chasing wall for concealed conduit", photos: [{ url: imgElectrical, stage: "before" }], createdAt: "2026-11-20T06:30:00Z" },
  );
  bookings.push(b1010);

  // ---------- conversations ----------
  const conversations: Conversation[] = [
    {
      id: "c-aarav-priya", customerId: "u-aarav", providerId: "p-priya", bookingId: "SC-B-1002",
      messages: [
        { id: "m1", senderUserId: "u-aarav", text: "Hi Priya, I've sent a request for my parents' anniversary on 6 Dec. Do you have that evening free?", attachments: [], createdAt: "2026-11-08T09:20:00Z", status: "read" },
        { id: "m2", senderUserId: "u-priya", text: "Hi Aarav! Yes, 6 Dec evening is open. Could you share the terrace size and expected guest count?", attachments: [], createdAt: "2026-11-08T10:05:00Z", status: "read" },
        { id: "m3", senderUserId: "u-aarav", text: "Around 50 guests, terrace is roughly 1,200 sq ft. We'd love some portraits of Mom and Dad before guests arrive.", attachments: [], createdAt: "2026-11-08T10:12:00Z", status: "read" },
        { id: "m4", senderUserId: "u-priya", text: "Perfect. I've sent the revised quotation without the printed album, as discussed.", attachments: [], createdAt: "2026-11-10T10:31:00Z", status: "read", bookingRef: "SC-B-1002" },
        { id: "m5", senderUserId: "u-priya", text: "Looking forward to it! I'll call two days before to plan the portrait spots.", attachments: [], createdAt: "2026-11-14T12:05:00Z", status: "delivered" },
      ],
    },
    {
      id: "c-aarav-suresh", customerId: "u-aarav", providerId: "p-suresh", bookingId: "SC-B-1003",
      messages: [
        { id: "m1", senderUserId: "u-suresh", text: "Namaste, I'm 10 minutes away. Please keep the sink cabinet empty.", attachments: [], createdAt: "2026-11-20T04:30:00Z", status: "read" },
        { id: "m2", senderUserId: "u-aarav", text: "Done, see you soon.", attachments: [], createdAt: "2026-11-20T04:32:00Z", status: "read" },
        { id: "m3", senderUserId: "u-suresh", text: "The P-trap is cracked. I've sent an extra-cost request of ₹450 — please approve in the app if okay.", attachments: [], createdAt: "2026-11-20T05:21:00Z", status: "delivered", bookingRef: "SC-B-1003" },
      ],
    },
    {
      id: "c-aarav-ananya", customerId: "u-aarav", providerId: "p-ananya", bookingId: "SC-B-1004",
      messages: [
        { id: "m1", senderUserId: "u-ananya", text: "Hi Aarav, I've shared a quotation for the jungle-theme party. Happy to adjust the decor scope if you'd like.", attachments: [], createdAt: "2026-11-18T09:02:00Z", status: "delivered", bookingRef: "SC-B-1004" },
      ],
    },
    {
      id: "c-isha-rahul", customerId: "u-isha", providerId: "p-rahul", bookingId: "SC-B-1005",
      messages: [
        { id: "m1", senderUserId: "u-isha", text: "Hi Rahul, the fans are Crompton 1200 mm. Ceiling hooks are already in place.", attachments: [], createdAt: "2026-11-20T07:42:00Z", status: "delivered", bookingRef: "SC-B-1005" },
      ],
    },
    {
      id: "c-karan-rahul", customerId: "u-karan", providerId: "p-rahul", bookingId: "SC-B-1010",
      messages: [
        { id: "m1", senderUserId: "u-rahul", text: "Started the work. Will take about an hour more.", attachments: [], createdAt: "2026-11-20T06:31:00Z", status: "read" },
        { id: "m2", senderUserId: "u-karan", text: "Great, thanks for the update!", attachments: [], createdAt: "2026-11-20T06:40:00Z", status: "read" },
      ],
    },
  ];

  // ---------- notifications ----------
  const n = (id: string, userId: string, audience: AppNotification["audience"], category: AppNotification["category"], title: string, body: string, createdAt: string, link?: string, read = false): AppNotification => ({ id, userId, audience, category, title, body, createdAt, link, read });
  const notifications: AppNotification[] = [
    n("n1", "u-aarav", "customer", "booking", "Additional cost needs your approval", "Suresh Kumar requested ₹450 to replace a corroded P-trap on SC-B-1003.", "2026-11-20T05:20:00Z", "/customer/bookings/SC-B-1003"),
    n("n2", "u-aarav", "customer", "quotation", "New quotation received", "Ananya Deshpande sent a quotation of ₹30,000 for your birthday party.", "2026-11-18T09:00:00Z", "/customer/bookings/SC-B-1004"),
    n("n3", "u-aarav", "customer", "booking", "Provider started service", "Suresh Kumar started work on your kitchen sink.", "2026-11-20T04:45:00Z", "/customer/bookings/SC-B-1003"),
    n("n4", "u-aarav", "customer", "booking", "Booking confirmed", "Priya Nair confirmed your anniversary photoshoot on 6 Dec.", "2026-11-14T12:00:00Z", "/customer/bookings/SC-B-1002", true),
    n("n5", "u-aarav", "customer", "payment", "Payment successful", "₹1,999 paid for SC-B-1001 (demo transaction).", "2026-10-28T10:00:00Z", "/customer/payments", true),
    n("n6", "u-rahul", "provider", "booking", "New service request", "Isha V. requested ceiling fan installation in Baner.", "2026-11-20T07:40:00Z", "/provider/requests"),
    n("n7", "u-rahul", "provider", "booking", "Emergency request nearby", "Sana Q. reported a sparking switchboard in Viman Nagar.", "2026-11-20T08:55:00Z", "/provider/requests"),
    n("n8", "u-rahul", "provider", "booking", "Service date approaching", "Switchboard replacement for Isha V. on 23 Nov at 10:00 am.", "2026-11-20T06:00:00Z", "/provider/bookings/SC-B-1007"),
    n("n9", "u-rahul", "provider", "payment", "Payout processing", "₹2,249 for SC-B-0948 is being settled to your bank account (demo).", "2026-11-04T10:00:00Z", "/provider/earnings", true),
    n("n10", "u-rahul", "provider", "review", "New review received", "Sana Q. rated you 4★ for inverter wiring check.", "2026-11-09T14:00:00Z", "/provider/reviews", true),
    n("n11", "u-priya", "provider", "booking", "New service request", "Karan M. requested a product shoot on 2 Dec.", "2026-11-19T13:00:00Z", "/provider/requests"),
    n("n12", "u-priya", "provider", "quotation", "Customer accepted quotation", "Aarav S. accepted your revised quotation v2.", "2026-11-12T09:00:00Z", "/provider/bookings/SC-B-1002", true),
    n("n13", "u-suresh", "provider", "system", "Verification status updated", "Identity and documents approved. Skill assessment is pending.", "2026-11-01T10:00:00Z", "/provider/verification"),
  ];

  const reports: Report[] = [
    { id: "rep-1", type: "review", refId: "r-SC-B-0799-c", reason: "Unfair review", details: "Customer asked me to leave quickly; the area was cleaned as agreed.", reporterUserId: "u-suresh", status: "open", createdAt: "2026-08-13T10:00:00Z" },
    { id: "rep-2", type: "booking_issue", refId: "SC-B-0882", reason: "Part failed again", details: "Washer started making noise again after 3 weeks.", reporterUserId: "u-sana", status: "open", createdAt: "2026-10-19T10:00:00Z" },
    { id: "rep-3", type: "complaint", refId: "SC-B-0702", reason: "Delivery delay", details: "Photos delivered 5 days later than promised.", reporterUserId: "u-karan", status: "resolved", createdAt: "2026-07-10T10:00:00Z", resolution: "Provider apologised and added an editor; customer satisfied." },
  ];
  const reportedReview = reviews.find((r) => r.id === "r-SC-B-0799-c");
  if (reportedReview) reportedReview.reported = { reason: "Unfair review", at: "2026-08-13T10:00:00Z", status: "open" };

  // A refunded transaction for admin refund records
  transactions.push({
    id: `TXN-${String(txSeq++).padStart(5, "0")}`, bookingId: "SC-B-1009", invoiceId: "—", customerId: "u-aarav", providerId: "p-imran",
    amount: 199, commission: 0, providerEarning: 0, method: "upi", status: "refunded", payoutStatus: "not_applicable",
    createdAt: "2026-11-11T06:40:00Z", reference: "DEMO-REFUND-1009",
  });

  return {
    version: SEED_VERSION,
    users,
    providers,
    bookings,
    invoices,
    transactions,
    conversations,
    reviews,
    notifications,
    reports,
    saved: { "u-aarav": ["p-priya", "p-ritu", "p-rahul"] },
    recentlyViewed: { "u-aarav": ["p-ananya", "p-priya", "p-suresh"] },
    session: null,
    commissionRate: DEFAULT_COMMISSION_RATE,
  };
}
