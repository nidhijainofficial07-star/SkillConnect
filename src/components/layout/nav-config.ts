import {
  BadgeCheck, Bell, Bookmark, CalendarCheck, CalendarClock, CalendarRange, ClipboardList, Compass, CreditCard,
  FileText, Flag, Images, Inbox, LayoutDashboard, MessageSquare, Receipt, Settings, ShieldCheck, Star, User,
  Users, Wallet, Wrench, Zap, type LucideIcon,
} from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export const CUSTOMER_NAV: NavItem[] = [
  { to: "/customer/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/customer/explore", label: "Explore Services", icon: Compass },
  { to: "/customer/quick-service", label: "Quick Service", icon: Zap },
  { to: "/customer/plan-service", label: "Plan a Service", icon: CalendarRange },
  { to: "/customer/bookings", label: "My Bookings", icon: CalendarCheck },
  { to: "/customer/saved", label: "Saved Professionals", icon: Bookmark },
  { to: "/customer/messages", label: "Messages & Calls", icon: MessageSquare },
  { to: "/customer/reviews", label: "My Reviews", icon: Star },
  { to: "/customer/payments", label: "Payments & Transactions", icon: CreditCard },
  { to: "/customer/profile", label: "My Profile", icon: User },
  { to: "/customer/notifications", label: "Notifications", icon: Bell },
  { to: "/customer/settings", label: "Settings", icon: Settings },
];

export const PROVIDER_NAV: NavItem[] = [
  { to: "/provider/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/provider/requests", label: "Booking Requests", icon: Inbox },
  { to: "/provider/bookings", label: "My Bookings", icon: CalendarCheck },
  { to: "/provider/services", label: "My Services", icon: Wrench },
  { to: "/provider/profile", label: "My Profile", icon: User },
  { to: "/provider/portfolio", label: "Portfolio", icon: Images },
  { to: "/provider/messages", label: "Messages & Calls", icon: MessageSquare },
  { to: "/provider/quotations", label: "Quotations", icon: ClipboardList },
  { to: "/provider/invoices", label: "Invoices", icon: FileText },
  { to: "/provider/earnings", label: "My Earnings", icon: Wallet },
  { to: "/provider/availability", label: "Availability", icon: CalendarClock },
  { to: "/provider/reviews", label: "Reviews & Feedback", icon: Star },
  { to: "/provider/verification", label: "Verification", icon: BadgeCheck },
  { to: "/provider/notifications", label: "Notifications", icon: Bell },
  { to: "/provider/settings", label: "Settings", icon: Settings },
];

export const ADMIN_NAV: NavItem[] = [
  { to: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/providers", label: "Providers", icon: ShieldCheck },
  { to: "/admin/verifications", label: "Verifications", icon: BadgeCheck },
  { to: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { to: "/admin/reports", label: "Reviews & Reports", icon: Flag },
  { to: "/admin/transactions", label: "Transactions", icon: Receipt },
];
