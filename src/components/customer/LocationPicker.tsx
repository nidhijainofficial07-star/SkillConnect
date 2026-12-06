import { useState } from "react";
import { Crosshair, Home, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LOCATIONS, SIMULATED_CURRENT_LOCATION, findArea } from "@/data/locations";
import { cn } from "@/lib/utils";
import type { Address } from "@/lib/types";

/** Saved addresses, simulated current location, or manual entry. */
export function LocationPicker({ saved, value, onChange }: { saved: Address[]; value: Address | null; onChange: (a: Address | null) => void }) {
  const [mode, setMode] = useState<"saved" | "manual">(saved.length ? "saved" : "manual");
  const [line, setLine] = useState("");
  const [area, setArea] = useState("");
  const [locating, setLocating] = useState(false);

  const useCurrent = () => {
    setLocating(true);
    window.setTimeout(() => {
      setLocating(false);
      const l = SIMULATED_CURRENT_LOCATION;
      onChange({ id: "current", label: "Current location", line: "Detected location (simulated)", area: l.area, city: l.city, pincode: l.pincode, geo: l.geo });
      toast.success(`Location set to ${l.area}, ${l.city}`, { description: "Simulated — no GPS is used in this prototype." });
    }, 900);
  };
  const applyManual = (nextLine: string, nextArea: string) => {
    const a = findArea(nextArea);
    if (a && nextLine.trim().length > 3) onChange({ id: "manual", label: "Other", line: nextLine.trim(), area: a.area, city: a.city, pincode: a.pincode, geo: a.geo });
    else onChange(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={useCurrent} disabled={locating}><Crosshair /> {locating ? "Detecting…" : "Use current location"}</Button>
        {saved.length > 0 && <Button type="button" variant={mode === "saved" ? "soft" : "ghost"} onClick={() => setMode("saved")}><Home /> Saved addresses</Button>}
        <Button type="button" variant={mode === "manual" ? "soft" : "ghost"} onClick={() => setMode("manual")}><MapPin /> Enter manually</Button>
      </div>
      {mode === "saved" && saved.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {saved.map((a) => (
            <button key={a.id} type="button" onClick={() => onChange(a)} className={cn("rounded-xl border-2 bg-card p-4 text-left transition-colors", value?.id === a.id ? "border-primary bg-secondary" : "border-border hover:border-primary/40")}>
              <p className="text-sm font-semibold">{a.label}</p>
              <p className="text-sm text-muted-foreground">{a.line}, {a.area}, {a.city} {a.pincode}</p>
            </button>
          ))}
        </div>
      )}
      {mode === "manual" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="addr-line">Flat / building / street</Label>
            <Input id="addr-line" value={line} onChange={(e) => { setLine(e.target.value); applyManual(e.target.value, area); }} placeholder="e.g. B-204, Green Park Society, Lane 3" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="addr-area">Area</Label>
            <Select value={area} onValueChange={(v) => { setArea(v); applyManual(line, v); }}>
              <SelectTrigger id="addr-area"><SelectValue placeholder="Choose area" /></SelectTrigger>
              <SelectContent>{LOCATIONS.map((l) => <SelectItem key={l.area} value={l.area}>{l.area}, {l.city}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
      )}
      {value && (
        <div className="flex items-start gap-3 rounded-xl border border-success/30 bg-success-soft p-3 text-sm">
          <MapPin className="mt-0.5 size-4 text-success" />
          <div><p className="font-semibold text-success">Service location confirmed</p><p className="text-foreground">{value.line}, {value.area}, {value.city} {value.pincode}</p></div>
        </div>
      )}
    </div>
  );
}
