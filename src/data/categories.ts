import type { Category } from "@/lib/types";

export const CATEGORIES: Category[] = [
  { id: "electrician", name: "Electrician", icon: "zap", mode: "quick", description: "Wiring, switches, fans, MCB and fault repair", startingFrom: 199, subcategories: ["Wiring", "Switch & socket", "Fan installation", "MCB / DB repair", "Inverter setup"] },
  { id: "plumbing", name: "Plumbing", icon: "droplets", mode: "quick", description: "Leaks, taps, drainage and bathroom fittings", startingFrom: 199, subcategories: ["Leak repair", "Tap & mixer", "Drain blockage", "Water tank", "Bathroom fittings"] },
  { id: "cleaning", name: "Cleaning", icon: "sparkles", mode: "both", description: "Home, kitchen, sofa and emergency deep cleaning", startingFrom: 499, subcategories: ["Deep cleaning", "Kitchen", "Bathroom", "Sofa & carpet", "Move-in / move-out"] },
  { id: "ac-repair", name: "AC Repair", icon: "air-vent", mode: "quick", description: "Servicing, gas refill, installation and repairs", startingFrom: 399, subcategories: ["AC service", "Gas refill", "Installation", "Uninstallation", "Cooling issue"] },
  { id: "appliance-repair", name: "Appliance Repair", icon: "wrench", mode: "quick", description: "Washing machine, fridge, microwave and RO repair", startingFrom: 249, subcategories: ["Washing machine", "Refrigerator", "Microwave", "RO purifier", "Geyser"] },
  { id: "home-maintenance", name: "Home Maintenance", icon: "hammer", mode: "quick", description: "Carpentry, drilling, painting touch-ups", startingFrom: 249, subcategories: ["Carpentry", "Drilling & mounting", "Painting touch-up", "Door & lock"] },
  { id: "photography", name: "Photography", icon: "camera", mode: "planned", description: "Weddings, events, portraits and product shoots", startingFrom: 4999, subcategories: ["Wedding", "Pre-wedding", "Events", "Portraits", "Product"] },
  { id: "event-planning", name: "Event Planning", icon: "party-popper", mode: "planned", description: "Birthdays, corporate events and celebrations", startingFrom: 14999, subcategories: ["Birthday", "Corporate", "Anniversary", "Baby shower", "Festive"] },
  { id: "wedding-planning", name: "Wedding Planning", icon: "heart", mode: "planned", description: "End-to-end wedding planning and decor", startingFrom: 49999, subcategories: ["Full planning", "Decor", "Venue sourcing", "Mehendi & sangeet"] },
  { id: "interior-design", name: "Interior Design", icon: "sofa", mode: "planned", description: "Home and office interiors, modular kitchens", startingFrom: 9999, subcategories: ["Living room", "Modular kitchen", "Bedroom", "Office", "Consultation"] },
  { id: "beauty-makeup", name: "Beauty & Makeup", icon: "brush", mode: "planned", description: "Bridal, party and occasion makeup", startingFrom: 2499, subcategories: ["Bridal", "Party", "HD makeup", "Hairstyling"] },
  { id: "catering", name: "Catering", icon: "utensils", mode: "planned", description: "Home parties, weddings and corporate catering", startingFrom: 349, subcategories: ["Veg buffet", "Live counters", "Corporate lunch", "Wedding"] },
  { id: "tutoring", name: "Tutoring", icon: "graduation-cap", mode: "planned", description: "School subjects, coding and exam preparation", startingFrom: 499, subcategories: ["Maths", "Science", "Coding", "Languages", "Exam prep"] },
  { id: "fitness-training", name: "Fitness Training", icon: "dumbbell", mode: "planned", description: "Personal training, yoga and nutrition", startingFrom: 799, subcategories: ["Personal training", "Yoga", "Weight loss", "Nutrition"] },
];

export function getCategory(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

export const QUICK_CATEGORIES = CATEGORIES.filter((c) => c.mode !== "planned");
export const PLANNED_CATEGORIES = CATEGORIES.filter((c) => c.mode !== "quick");
