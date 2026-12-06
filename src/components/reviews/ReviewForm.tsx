import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StarInput } from "@/components/common/bits";
import { ImageUpload } from "@/components/common/FileUpload";
import { useApp } from "@/context/app-store";
import type { Booking, Review } from "@/lib/types";

const CRITERIA = {
  customer_to_provider: ["Service quality", "Professional behaviour", "Punctuality", "Communication"],
  provider_to_customer: ["Communication", "Professional behaviour", "Cooperation", "Booking reliability"],
};

export function ReviewForm({ booking, direction, authorUserId, providerId }: { booking: Booking; direction: Review["direction"]; authorUserId: string; providerId: string }) {
  const { submitReview } = useApp();
  const [overall, setOverall] = useState(0);
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [text, setText] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [err, setErr] = useState("");
  const criteria = CRITERIA[direction];
  const submit = () => {
    if (!overall) return setErr("Choose an overall rating.");
    if (criteria.some((c) => !ratings[c])) return setErr("Rate each item.");
    if (text.trim().length < 10) return setErr("Write at least a sentence of feedback.");
    submitReview({ bookingId: booking.id, direction, authorUserId, providerId, customerId: booking.customerId, ratings, overall, text: text.trim(), photos });
    toast.success("Thanks for your feedback!");
  };
  return (
    <div className="space-y-3">
      <StarInput label="Overall rating" value={overall} onChange={setOverall} />
      <div className="space-y-2 rounded-xl bg-muted/60 p-3">
        {criteria.map((c) => <StarInput key={c} label={c} value={ratings[c] ?? 0} onChange={(v) => setRatings({ ...ratings, [c]: v })} />)}
      </div>
      <div><Label htmlFor={`rv-${direction}`}>Written feedback</Label><Textarea id={`rv-${direction}`} rows={3} className="mt-1.5" value={text} onChange={(e) => setText(e.target.value)} placeholder={direction === "customer_to_provider" ? "How was the work and the experience?" : "How was working with this customer? Keep it respectful."} /></div>
      {direction === "customer_to_provider" && <div><Label>Photos (optional)</Label><ImageUpload value={photos} onChange={setPhotos} className="mt-1.5" max={3} /></div>}
      {direction === "provider_to_customer" && <p className="text-xs text-muted-foreground">Customer feedback is private to SkillConnect and never blocks a customer from booking.</p>}
      {err && <p className="text-sm text-destructive">{err}</p>}
      <Button onClick={submit}>Submit review</Button>
    </div>
  );
}
