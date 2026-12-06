import {
  AirVent, Brush, Camera, Dumbbell, Droplets, GraduationCap, Hammer, Heart, PartyPopper, Sofa, Sparkles,
  Utensils, Wrench, Zap, Briefcase, type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  zap: Zap, droplets: Droplets, sparkles: Sparkles, "air-vent": AirVent, wrench: Wrench, hammer: Hammer,
  camera: Camera, "party-popper": PartyPopper, heart: Heart, sofa: Sofa, brush: Brush, utensils: Utensils,
  "graduation-cap": GraduationCap, dumbbell: Dumbbell,
};

export function CategoryIcon({ icon, className }: { icon: string; className?: string }) {
  const Icon = ICONS[icon] ?? Briefcase;
  return <Icon className={cn("size-5", className)} aria-hidden />;
}
