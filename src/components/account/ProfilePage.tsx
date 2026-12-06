import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { CalendarCheck, Wallet, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  PageHeader,
  SectionCard,
  StatCard,
  UserAvatar,
  VerificationBadges,
} from "@/components/common/bits";
import { ImageUpload } from "@/components/common/FileUpload";
import { AddressBook } from "./AddressBook";
import { useApp, useSession } from "@/context/app-store";
import { formatINR, formatDate } from "@/lib/format";
import { FinanceChart } from "@/components/payment/Finance";
export function ProfilePage({ role }: { role: "customer" | "provider" }) {
  const { state, updateUser, updateProvider } = useApp();
  const { user: u, provider: p } = useSession();
  const [name, setName] = useState(u?.name ?? "");
  const [photos, setPhotos] = useState<string[]>([]);
  const [about, setAbout] = useState(p?.about ?? "");
  if (!u) return null;
  const mine = state.bookings.filter((b) => b.customerId === u.id);
  const tx = state.transactions.filter((t) => t.customerId === u.id && t.status === "success");
  return (
    <div className="space-y-6">
      <PageHeader title="My profile" />
      <SectionCard>
        <div className="flex items-center gap-4">
          <UserAvatar name={u.name} src={u.avatar} size="xl" />
          <div>
            <h2 className="text-xl font-semibold">{u.name}</h2>
            <p className="text-sm text-muted-foreground">
              {u.email} · {u.phone} {u.phoneVerified ? "(verified)" : ""}
            </p>
            <p className="text-xs text-muted-foreground">Member since {formatDate(u.createdAt)}</p>
          </div>
        </div>
        <div className="mt-5 space-y-3">
          <Label htmlFor="profile-name">Full name</Label>
          <Input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} />
          <ImageUpload value={photos} onChange={setPhotos} max={1} />
          {role === "provider" && (
            <>
              <Label htmlFor="profile-about">About your work</Label>
              <Textarea
                id="profile-about"
                value={about}
                onChange={(e) => setAbout(e.target.value)}
              />
            </>
          )}
          <Button
            disabled={name.trim().length < 2}
            onClick={() => {
              updateUser(u.id, { name, ...(photos[0] ? { avatar: photos[0] } : {}) });
              if (p && role === "provider")
                updateProvider(p.id, { name, about, ...(photos[0] ? { avatar: photos[0] } : {}) });
              toast.success("Profile updated");
            }}
          >
            Save profile
          </Button>
        </div>
      </SectionCard>
      {role === "provider" && p ? (
        <SectionCard title="Public professional profile">
          <VerificationBadges verification={p.verification} />
          <Button asChild className="mt-4" variant="outline">
            <Link to="/providers/$providerId" params={{ providerId: p.id }}>
              View public profile
            </Link>
          </Button>
          <Button asChild className="ml-2 mt-4" variant="outline">
            <Link to="/provider/onboarding">Edit professional details</Link>
          </Button>
        </SectionCard>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-4">
            <StatCard label="Total bookings" value={mine.length} icon={CalendarCheck} />
            <StatCard
              label="Completed"
              value={mine.filter((b) => b.status === "completed").length}
              icon={CalendarCheck}
            />
            <StatCard
              label="Professionals hired"
              value={
                new Set(mine.filter((b) => b.status === "completed").map((b) => b.providerId)).size
              }
              icon={Users}
            />
            <StatCard
              label="Total spending"
              value={formatINR(tx.reduce((s, t) => s + t.amount, 0))}
              icon={Wallet}
            />
          </div>
          <SectionCard title="Saved addresses">
            <AddressBook />
          </SectionCard>
          <SectionCard title="Monthly spending">
            <FinanceChart transactions={tx} />
          </SectionCard>
          <SectionCard title="Spending by category">
            {[...new Set(mine.map((b) => b.categoryId))].map((c) => (
              <div key={c} className="flex justify-between border-b py-2 text-sm">
                <span className="capitalize">{c.replaceAll("-", " ")}</span>
                <span>
                  {formatINR(
                    tx
                      .filter((t) => mine.some((b) => b.id === t.bookingId && b.categoryId === c))
                      .reduce((s, t) => s + t.amount, 0),
                  )}
                </span>
              </div>
            ))}
          </SectionCard>
        </>
      )}
    </div>
  );
}
