import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { CalendarCheck, CheckCircle2, Wallet, Star, FileText, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  EmptyState,
  PageHeader,
  SectionCard,
  StatCard,
  SampleDataNote,
  VerificationBadges,
  VerificationStatusPill,
} from "@/components/common/bits";
import { ImageUpload } from "@/components/common/FileUpload";
import { BookingCard } from "@/components/booking/BookingCard";
import { BookingsList } from "@/components/booking/BookingsList";
import { InvoiceView } from "@/components/payment/InvoiceView";
import { useApp, useSession } from "@/context/app-store";
import { summarizeEarnings, providerRating } from "@/lib/pricing";
import { formatINR, formatDate, uid } from "@/lib/format";
import type { VerificationDoc } from "@/lib/types";
import { FinanceChart, TransactionsTable } from "@/components/payment/Finance";
import { supabase } from "@/lib/supabase";
import { uploadVerificationDocument } from "@/lib/provider-storage";


export function ProviderDashboard() {
  const { state, setOnline } = useApp();
  const { provider: p } = useSession();
  if (!p) return null;

  const mine = state.bookings.filter((b) => b.providerId === p.id);
  const tx = state.transactions.filter((t) => t.providerId === p.id);
  const e = summarizeEarnings(tx);
  const r = providerRating(state.reviews, p.id);
  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${p.name.split(" ")[0]}!`}
        description="Your service business at a glance."
        actions={
          <div className="flex items-center gap-3">
            <Label htmlFor="online">Quick Service: {p.online ? "Online" : "Offline"}</Label>
            <Switch
              id="online"
              disabled={!p.offersQuickService}
              checked={p.online}
              onCheckedChange={(v) => setOnline(p.id, v)}
            />
          </div>
        }
      />
      <SampleDataNote />
      <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-6">
        {[
          { label: "Total bookings", v: mine.length, icon: CalendarCheck },
          {
            label: "Active jobs",
            v: mine.filter((b) => b.status === "in_progress").length,
            icon: CalendarCheck,
          },
          {
            label: "Completed",
            v: mine.filter((b) => b.status === "completed").length,
            icon: CheckCircle2,
          },
          { label: "Net earnings", v: formatINR(e.netEarnings), icon: Wallet },
          { label: "Pending payouts", v: formatINR(e.pendingPayouts), icon: Wallet },
          { label: "Average rating", v: r.count ? `${r.average} / 5` : "No reviews", icon: Star },
        ].map((s) => (
          <StatCard key={s.label} label={s.label} value={s.v} icon={s.icon} />
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <SectionCard title="Monthly earnings">
          <FinanceChart transactions={tx} metric="providerEarning" />
        </SectionCard>
        <SectionCard
          title="Incoming requests"
          action={
            <Button asChild variant="ghost">
              <Link to="/provider/requests">All requests</Link>
            </Button>
          }
        >
          <div className="space-y-3">
            {mine
              .filter((b) => b.status === "request_sent")
              .map((b) => (
                <BookingCard key={b.id} booking={b} role="provider" />
              ))}
          </div>
        </SectionCard>
        <SectionCard title="Upcoming bookings">
          <div className="space-y-3">
            {mine
              .filter((b) => b.status === "confirmed")
              .map((b) => (
                <BookingCard key={b.id} booking={b} role="provider" />
              ))}
          </div>
        </SectionCard>
        <SectionCard title="Verification status">
          <VerificationBadges verification={p.verification} />
          <Button asChild variant="outline" className="mt-4">
            <Link to="/provider/verification">Manage verification</Link>
          </Button>
        </SectionCard>
      </div>
    </div>
  );
}

export function ProviderBookings({
  requests = false,
  quotes = false,
}: {
  requests?: boolean;
  quotes?: boolean;
}) {
  const { state } = useApp();
  const { provider } = useSession();
  const list = state.bookings.filter(
    (b) =>
      b.providerId === provider?.id &&
      (!requests || ["request_sent", "pending", "provider_responded"].includes(b.status)) &&
      (!quotes || b.quotations.length > 0),
  );
  return (
    <div>
      <PageHeader
        title={requests ? "Booking requests" : quotes ? "Quotations" : "My bookings"}
        description="Open a booking to respond, quote, update progress or invoice."
      />
      <BookingsList bookings={list} role="provider" />
    </div>
  );
}

export function ProviderServices() {
  const { updateProvider } = useApp();
  const { provider: p } = useSession();
  const [f, setF] = useState({ name: "", price: "", description: "" });
  if (!p) return null;
  return (
    <div className="space-y-6">
      <PageHeader title="My services" />
      <SectionCard title="Services offered">
        <ul className="divide-y">
          {p.services.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 py-4">
              <div>
                <p className="font-semibold">
                  {s.name} · {formatINR(s.price)}
                </p>
                <p className="text-sm text-muted-foreground">
                  {s.description} · {s.unit}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Delete service"
                onClick={() =>
                  updateProvider(p.id, { services: p.services.filter((x) => x.id !== s.id) })
                }
              >
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
      </SectionCard>
      <SectionCard title="Add a service">
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            aria-label="Service name"
            placeholder="Service name"
            value={f.name}
            onChange={(e) => setF({ ...f, name: e.target.value })}
          />
          <Input
            aria-label="Service price"
            type="number"
            min="1"
            placeholder="Price (₹)"
            value={f.price}
            onChange={(e) => setF({ ...f, price: e.target.value })}
          />
          <Textarea
            aria-label="Service description"
            placeholder="What's included"
            value={f.description}
            onChange={(e) => setF({ ...f, description: e.target.value })}
          />
        </div>
        <Button
          className="mt-3"
          disabled={!f.name.trim() || Number(f.price) <= 0}
          onClick={() => {
            updateProvider(p.id, {
              services: [
                ...p.services,
                {
                  id: uid("svc"),
                  name: f.name,
                  price: Number(f.price),
                  description: f.description,
                  unit: "per service",
                },
              ],
            });
            setF({ name: "", price: "", description: "" });
            toast.success("Service added");
          }}
        >
          <Plus /> Add service
        </Button>
      </SectionCard>
      <SectionCard title="Packages">
        {p.packages.map((pk) => (
          <div key={pk.id} className="border-b py-3">
            <h3 className="font-semibold">
              {pk.name} · {formatINR(pk.price)}
            </h3>
            <p className="text-sm text-muted-foreground">
              {pk.description} · {pk.includes.join(", ")}
            </p>
          </div>
        ))}
      </SectionCard>
    </div>
  );
}

export function ProviderPortfolio() {
  const { updateProvider } = useApp();
  const { provider: p } = useSession();
  const [photos, setPhotos] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  if (!p) return null;
  return (
    <div className="space-y-6">
      <PageHeader title="Portfolio" />
      <div className="grid gap-4 md:grid-cols-3">
        {p.portfolio.map((w) => (
          <figure key={w.id} className="surface overflow-hidden">
            <img src={w.image} alt={w.title} className="aspect-[4/3] w-full object-cover" />
            <figcaption className="p-4">
              <h3 className="font-semibold">{w.title}</h3>
              <p className="text-sm text-muted-foreground">{w.description}</p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  updateProvider(p.id, { portfolio: p.portfolio.filter((x) => x.id !== w.id) })
                }
              >
                <Trash2 />
                Remove
              </Button>
            </figcaption>
          </figure>
        ))}
      </div>
      <SectionCard title="Add project">
        <div className="space-y-3">
          <Input
            aria-label="Project title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Project title"
          />
          <Textarea
            aria-label="Project description"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="What did you do?"
          />
          <ImageUpload value={photos} onChange={setPhotos} max={3} />
          <Button
            disabled={!title.trim() || !photos.length}
            onClick={() => {
              updateProvider(p.id, {
                portfolio: [
                  ...p.portfolio,
                  ...photos.map((image) => ({
                    id: uid("pf"),
                    title,
                    description: desc,
                    image,
                    date: new Date().toISOString().slice(0, 10),
                  })),
                ],
              });
              setPhotos([]);
              setTitle("");
              setDesc("");
              toast.success("Portfolio updated");
            }}
          >
            Publish project
          </Button>
        </div>
      </SectionCard>
    </div>
  );
}

export function ProviderAvailability() {
  const { updateProvider } = useApp();
  const { provider: p } = useSession();
  const [off, setOff] = useState("");
  if (!p) return null;
  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader title="Availability & service areas" />
      <SectionCard title="Working schedule">
        <div className="flex flex-wrap gap-2">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <Button
              key={d}
              variant={p.workingDays.includes(d) ? "default" : "outline"}
              onClick={() =>
                updateProvider(p.id, {
                  workingDays: p.workingDays.includes(d)
                    ? p.workingDays.filter((x) => x !== d)
                    : [...p.workingDays, d],
                })
              }
            >
              {d}
            </Button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4">
          {(["start", "end"] as const).map((k) => (
            <div key={k}>
              <Label htmlFor={k}>{k === "start" ? "Start time" : "End time"}</Label>
              <Input
                id={k}
                type="time"
                value={p.workingHours[k]}
                onChange={(e) =>
                  updateProvider(p.id, { workingHours: { ...p.workingHours, [k]: e.target.value } })
                }
              />
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between">
          <Label htmlFor="offers">Offer Quick Service</Label>
          <Switch
            id="offers"
            checked={p.offersQuickService}
            onCheckedChange={(v) =>
              updateProvider(p.id, { offersQuickService: v, ...(!v ? { online: false } : {}) })
            }
          />
        </div>
        <div className="mt-3 flex items-center justify-between">
          <Label htmlFor="avail-online">Online for immediate requests</Label>
          <Switch
            id="avail-online"
            disabled={!p.offersQuickService}
            checked={p.online}
            onCheckedChange={(v) => updateProvider(p.id, { online: v })}
          />
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          Offline providers still receive planned-service inquiries for future dates.
        </p>
      </SectionCard>
      <SectionCard title="Days off">
        <div className="flex gap-2">
          <Input
            aria-label="Day off"
            type="date"
            value={off}
            onChange={(e) => setOff(e.target.value)}
          />
          <Button
            disabled={!off}
            onClick={() => {
              updateProvider(p.id, { daysOff: [...new Set([...p.daysOff, off])] });
              setOff("");
            }}
          >
            Add
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {p.daysOff.map((d) => (
            <Button
              key={d}
              variant="outline"
              size="sm"
              onClick={() => updateProvider(p.id, { daysOff: p.daysOff.filter((x) => x !== d) })}
            >
              {formatDate(d)} ×
            </Button>
          ))}
        </div>
      </SectionCard>
      <SectionCard title="Service areas">
        <Label htmlFor="areas">Areas served (comma separated)</Label>
        <Input
          id="areas"
          value={p.serviceAreas.join(", ")}
          onChange={(e) =>
            updateProvider(p.id, { serviceAreas: e.target.value.split(",").map((x) => x.trim()) })
          }
        />
        <Label htmlFor="radius" className="mt-3 block">
          Maximum travel radius (km)
        </Label>
        <Input
          id="radius"
          type="number"
          min="1"
          max="100"
          value={p.maxRadiusKm}
          onChange={(e) =>
            updateProvider(p.id, { maxRadiusKm: Math.max(1, Number(e.target.value)) })
          }
        />
      </SectionCard>
    </div>
  );
}


export function ProviderVerification() {
  const { provider: p } = useSession();

  const [kind, setKind] =
    useState<VerificationDoc["kind"]>("identity");

  const [files, setFiles] = useState<File[]>([]);
  const [documents, setDocuments] = useState<VerificationDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadDocuments = async () => {
  if (!p) return;

  setLoading(true);

  try {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) throw userError;
    if (!user) throw new Error("Please log in again.");

    const { data: dbProvider, error: providerError } = await supabase
      .from("providers")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (providerError) throw providerError;
    if (!dbProvider) {
  throw new Error("Your provider profile was not found.");
}

    const { data, error } = await supabase
      .from("provider_verification_docs")
      .select("id, kind, name, file_name, status, uploaded_at, admin_note")
      .eq("provider_id", dbProvider.id)
      .order("uploaded_at", { ascending: false });

    if (error) throw error;

    setDocuments(
      (data ?? []).map((doc) => ({
        id: doc.id,
        kind: doc.kind as VerificationDoc["kind"],
        name: doc.name,
        fileName: doc.file_name,
        status: doc.status as VerificationDoc["status"],
        uploadedAt: doc.uploaded_at,
        adminNote: doc.admin_note ?? undefined,
      })),
    );
  } catch (error) {
    console.error("Unable to load verification documents:", error);
    toast.error("Unable to load your verification documents.");
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    void loadDocuments();
  }, [p?.id]);

    if (!p) return null;

  const getDocumentStatus = (
    kinds: VerificationDoc["kind"][],
    fallback: VerificationDoc["status"],
  ) => {
    const matchingDocs = documents.filter((doc) =>
      kinds.includes(doc.kind),
    );

    if (matchingDocs.length === 0) return fallback;

    if (matchingDocs.some((doc) => doc.status === "pending")) {
      return "pending";
    }

    if (matchingDocs.some((doc) => doc.status === "rejected")) {
      return "rejected";
    }

    return "approved";
  };

  const verificationForDisplay = {
    ...p.verification,
    identity: getDocumentStatus(["identity"], p.verification.identity),
    documents: getDocumentStatus(
      ["certificate", "qualification", "licence"],
      p.verification.documents,
    ),
    skill: getDocumentStatus(
      ["work_evidence", "reference"],
      p.verification.skill,
    ),
  };

  const handleUpload = async () => {
  if (!files.length) return;

  setUploading(true);

  try {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) throw userError;
    if (!user) throw new Error("Please log in again.");

    // Get the correct provider ID from Supabase first.
    const { data: dbProvider, error: providerError } = await supabase
      .from("providers")
      .select("id")
      .eq("user_id", user.id)
      .single();

    if (providerError) throw providerError;

    if (!dbProvider) {
      throw new Error("Your provider profile was not found.");
    }

    // Upload files and prepare their database records.
    const uploadedDocs = await Promise.all(
      files.map(async (file) => {
        const storagePath = await uploadVerificationDocument(
          user.id,
          file,
        );

        return {
          id: uid("doc"),
          provider_id: dbProvider.id,
          user_id: user.id,
          kind,
          name: kind.replace("_", " "),
          file_name: file.name,
          storage_path: storagePath,
          status: "pending",
          uploaded_at: new Date().toISOString(),
        };
      }),
    );

    // Save document records.
    const { error } = await supabase
      .from("provider_verification_docs")
      .insert(uploadedDocs);

    if (error) throw error;

    setFiles([]);
    toast.success("Documents submitted for review.");

    await loadDocuments();
  } catch (error) {
    console.error("Verification upload failed:", error);

    toast.error(
      error instanceof Error
        ? error.message
        : "Unable to upload documents.",
    );
  } finally {
    setUploading(false);
  }
};
  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Professional verification"
        description="Identity, documents and skills are checked separately. Your documents remain pending until reviewed by an administrator."
      />

      <SectionCard title="Status">
        <VerificationBadges verification={verificationForDisplay} />

        {p.verification.adminNote && (
          <p className="mt-4 text-sm text-info">
            Reviewer note: {p.verification.adminNote}
          </p>
        )}
      </SectionCard>

      <SectionCard title="Submitted documents">
        {loading ? (
          <p className="py-4 text-sm text-muted-foreground">
            Loading your documents...
          </p>
        ) : documents.length === 0 ? (
          <EmptyState title="No documents submitted yet" />
        ) : (
          documents.map((d) => (
            <div
              key={d.id}
              className="flex flex-wrap justify-between gap-2 border-b py-3"
            >
              <div>
                <p className="font-medium">{d.name}</p>

                <p className="text-xs text-muted-foreground">
                  {d.fileName} · {formatDate(d.uploadedAt)}
                </p>

                {d.adminNote && (
                  <p className="mt-1 text-xs text-info">
                    Reviewer note: {d.adminNote}
                  </p>
                )}
              </div>

              <VerificationStatusPill status={d.status} />
            </div>
          ))
        )}
      </SectionCard>

      <SectionCard title="Upload documents">
        <Label htmlFor="doc-kind">Document type</Label>

        <select
          id="doc-kind"
          className="mt-2 w-full rounded-lg border bg-background p-2"
          value={kind}
          onChange={(e) =>
            setKind(e.target.value as VerificationDoc["kind"])
          }
        >
          {[
            "identity",
            "certificate",
            "qualification",
            "licence",
            "work_evidence",
            "reference",
          ].map((k) => (
            <option key={k} value={k}>
              {k.replace("_", " ")}
            </option>
          ))}
        </select>

        <Input
          type="file"
          className="mt-4"
          multiple
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          aria-label="Verification documents"
          onChange={(e) => {
            const selected = Array.from(e.target.files ?? []);

            const valid = selected.filter((file) => {
              const allowed = [
                "application/pdf",
                "image/jpeg",
                "image/png",
              ];

              if (!allowed.includes(file.type)) {
                toast.error(`${file.name}: Unsupported file type.`);
                return false;
              }

              if (file.size === 0 || file.size > 5 * 1024 * 1024) {
                toast.error(`${file.name}: File must be between 1 byte and 5 MB.`);
                return false;
              }

              return true;
            });

            setFiles(valid);
            e.target.value = "";
          }}
        />

        {files.length > 0 && (
          <p className="mt-2 text-sm text-muted-foreground">
            {files.length} file(s) selected
          </p>
        )}

        <p className="mt-2 text-xs text-muted-foreground">
          PDF, JPG and PNG files up to 5 MB each. Documents are stored
          privately and reviewed by an administrator.
        </p>

        <Button
          className="mt-4"
          disabled={!files.length || uploading}
          onClick={handleUpload}
        >
          {uploading ? "Uploading..." : "Submit for review"}
        </Button>
      </SectionCard>
    </div>
  );
}


export function ProviderInvoices() {
  const { state } = useApp();
  const { provider: p } = useSession();
  const list = state.invoices.filter((i) =>
    state.bookings.some((b) => b.id === i.bookingId && b.providerId === p?.id),
  );
  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        description="Invoices are generated from completed bookings and approved additional costs."
      />
      {!list.length && <EmptyState title="No invoices yet" />}
      {list.map((i) => {
        const b = state.bookings.find((b) => b.id === i.bookingId);
        return b ? (
          <SectionCard key={i.id} title={i.id}>
            <InvoiceView
              invoice={i}
              booking={b}
              showCommission
              commissionRate={state.commissionRate}
            />
          </SectionCard>
        ) : null;
      })}
    </div>
  );
}

export function ProviderEarnings() {
  const { state } = useApp();
  const { provider: p } = useSession();
  const tx = state.transactions.filter((t) => t.providerId === p?.id);
  const e = summarizeEarnings(tx);
  return (
    <div className="space-y-6">
      <PageHeader
        title="My earnings"
        description={`Transparent ${Math.round(state.commissionRate * 100)}% demo commission — no hidden charges.`}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Total booking value", e.grossValue],
          ["Commission deducted", e.commission],
          ["Net earnings", e.netEarnings],
          ["Pending payouts", e.pendingPayouts],
          ["Completed payouts", e.completedPayouts],
        ].map(([k, v]) => (
          <StatCard key={String(k)} label={String(k)} value={formatINR(Number(v))} icon={Wallet} />
        ))}
      </div>
      <SectionCard title="Monthly income">
        <FinanceChart transactions={tx} metric="providerEarning" />
      </SectionCard>
      <SectionCard title="Transaction history">
        <TransactionsTable transactions={tx} providerView />
      </SectionCard>
    </div>
  );
}
