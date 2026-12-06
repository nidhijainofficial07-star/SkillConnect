import { useState } from "react";
import { Flag, MessageCircleReply } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Pill, RatingStars, UserAvatar } from "@/components/common/bits";
import { useApp, useLookup, useSession } from "@/context/app-store";
import { formatDate, shortName } from "@/lib/format";
import type { Review } from "@/lib/types";

/** One review. Customer names are shortened ("Aarav S.") to protect privacy. */
export function ReviewItem({ review, canRespond = false, showCriteria = true }: { review: Review; canRespond?: boolean; showCriteria?: boolean }) {
  const { respondToReview, reportReview } = useApp();
  const { user } = useSession();
  const lookup = useLookup();
  const [replying, setReplying] = useState(false);
  const [reply, setReply] = useState("");
  const [reporting, setReporting] = useState(false);
  const [reason, setReason] = useState("");
  const author = lookup.user(review.authorUserId);
  const authorName = review.direction === "customer_to_provider" ? shortName(author?.name ?? "Customer") : (lookup.provider(review.providerId)?.name ?? "Provider");
  const avatar = review.direction === "provider_to_customer" ? lookup.provider(review.providerId)?.avatar : undefined;

  return (
    <article className="border-b py-5 last:border-0">
      <div className="flex items-start gap-3">
        <UserAvatar name={authorName} src={avatar} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-sm font-semibold">{authorName}</span>
            <RatingStars value={review.overall} />
            <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)} · Booking {review.bookingId}</span>
            {review.reported?.status === "open" && <Pill tone="warning">Reported — under review</Pill>}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-foreground">{review.text}</p>
          {showCriteria && Object.keys(review.ratings).length > 0 && (
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {Object.entries(review.ratings).map(([k, v]) => (
                <span key={k} className="text-xs text-muted-foreground">{k}: <b className="text-foreground">{v}/5</b></span>
              ))}
            </div>
          )}
          {review.photos.length > 0 && (
            <div className="mt-3 flex gap-2">{review.photos.map((p, i) => <img key={i} src={p} alt="Review" className="size-16 rounded-lg object-cover" />)}</div>
          )}
          {review.response && (
            <div className="mt-3 rounded-xl bg-secondary/60 p-3 text-sm">
              <p className="text-xs font-semibold text-primary">Response from provider</p>
              <p className="mt-1">{review.response.text}</p>
            </div>
          )}
          <div className="mt-2 flex gap-1">
            {canRespond && !review.response && review.direction === "customer_to_provider" && (
              <Button variant="ghost" size="sm" onClick={() => setReplying((r) => !r)}><MessageCircleReply /> Respond</Button>
            )}
            {user && user.id !== review.authorUserId && !review.reported && (
              <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => setReporting((r) => !r)}><Flag /> Report</Button>
            )}
          </div>
          {replying && (
            <div className="mt-2 space-y-2">
              <Textarea value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write a polite, public response" rows={2} />
              <Button size="sm" disabled={reply.trim().length < 3} onClick={() => { respondToReview(review.id, reply.trim()); setReplying(false); toast.success("Response published"); }}>Publish response</Button>
            </div>
          )}
          {reporting && user && (
            <div className="mt-2 space-y-2">
              <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why is this review inappropriate?" rows={2} />
              <Button size="sm" variant="destructive" disabled={reason.trim().length < 5} onClick={() => { reportReview(review.id, reason.trim(), user.id); setReporting(false); toast.success("Reported. Our moderators will review it."); }}>Submit report</Button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
