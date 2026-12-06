import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { PageHeader, SectionCard } from "@/components/common/bits";
import { ImageUpload } from "@/components/common/FileUpload";
import { Stepper } from "@/components/customer/Stepper";
import { useApp, useSession } from "@/context/app-store";
import { CATEGORIES } from "@/data/categories";
import { LOCATIONS, findArea } from "@/data/locations";
import { uid } from "@/lib/format";
import {
  uploadProviderImage,
  uploadVerificationDocument,
} from "@/lib/provider-storage";


export const Route = createFileRoute("/provider/onboarding")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Provider onboarding — SkillConnect" },
      { name: "description", content: "Create your professional profile." },
      { property: "og:title", content: "Provider onboarding — SkillConnect" },
      { property: "og:description", content: "Create your professional profile." },
    ],
  }),
  component: Onboarding,
});
function Onboarding() {
  const { activateProvider, updateUser } = useApp();
  const { user } = useSession();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [f, setF] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    address: "",
    area: "Kothrud",
    category: "electrician",
    title: "",
    skills: "",
    experience: "",
    qualifications: "",
    previous: "",
    about: "",
    project: "",
    price: "",
    maxPrice: "",
    visiting: "0",
    areas: "Kothrud",
    radius: "10",
    start: "09:00",
    end: "19:00",
  });
  const [avatar, setAvatar] = useState<string[]>([]);
  const [portfolio, setPortfolio] = useState<string[]>([]);
  const [docs, setDocs] = useState<File[]>([]);
  const [quick, setQuick] = useState(true);
  const [days, setDays] = useState(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
  const [err, setErr] = useState("");
  const field = (k: keyof typeof f, label: string, type = "text") => (
    <div>
      <Label htmlFor={`ob-${k}`}>{label}</Label>
      <Input
        id={`ob-${k}`}
        className="mt-1"
        type={type}
        value={f[k]}
        onChange={(e) => setF({ ...f, [k]: e.target.value })}
      />
    </div>
  );
  const next = () => {
    setErr("");
    if (step === 0 && (!f.name.trim() || !f.address.trim())) {
      setErr("Enter your name and address.");
      return;
    }
    if (step === 1 && (!f.title.trim() || f.about.trim().length < 15)) {
      setErr("Add a professional title and a description (at least 15 characters).");
      return;
    }
    if (step === 3 && (!(Number(f.price) > 0) || Number(f.maxPrice) < Number(f.price))) {
      setErr("Enter a starting price and a valid maximum price.");
      return;
    }
    if (step === 4 && (!days.length || f.end <= f.start)) {
      setErr("Select working days and valid start/end times.");
      return;
    }
    setStep((s) => s + 1);
  };
  

const finish = async () => {
  const a = findArea(f.area);

  if (!a || !user) {
    toast.error("Please check your location and login status.");
    return;
  }

  console.log(
  "[DEBUG] Selected verification files:",
  docs.map((file) => ({
    name: file.name,
    size: file.size,
    type: file.type,
  })),
);

  try {
    toast.loading("Uploading your profile...", {
      id: "provider-save",
    });

    // Upload profile photo.
    const uploadedAvatar = avatar[0]
      ? await uploadProviderImage(user.id, avatar[0], "avatar")
      : undefined;

    // Upload portfolio photos.
    const uploadedPortfolio = await Promise.all(
      portfolio.map(async (image) => ({
        id: uid("pf"),
        title: f.project || "My work",
        description: f.project,
        image: await uploadProviderImage(
          user.id,
          image,
          "portfolio",
        ),
        date: new Date().toISOString().slice(0, 10),
      })),
    );

    // Upload private identity documents.
    const uploadedDocs = await Promise.all(
      docs.map(async (file) => ({
        id: uid("doc"),
        kind: "identity" as const,
        name: "Identity document",
        fileName: file.name,
        storagePath: await uploadVerificationDocument(
          user.id,
          file,
        ),
        status: "pending" as const,
        uploadedAt: new Date().toISOString(),
      })),
    );
    console.log("[DEBUG] Uploaded verification documents:", uploadedDocs);

    // Prepare provider profile.
    const providerData = {
      name: f.name,
      title: f.title,
      categoryId: f.category,
      area: a.area,
      city: a.city,
      geo: a.geo,
      avatar: uploadedAvatar,
      skills: f.skills.split(",").map((s) => s.trim()).filter(Boolean),
      subcategories: [],
      experienceYears: Number(f.experience) || 0,
      qualifications: f.qualifications.split(",").map((s) => s.trim()).filter(Boolean),
      previousWork: f.previous,
      about: f.about,
      startingPrice: Number(f.price),
      priceRange: [Number(f.price), Number(f.maxPrice)] as [number, number],
      visitingCharge: Number(f.visiting),
      offersQuickService: quick,
      serviceAreas: f.areas.split(",").map((s) => s.trim()).filter(Boolean),
      maxRadiusKm: Number(f.radius),
      workingDays: days,
      workingHours: {
        start: f.start,
        end: f.end,
      },
      portfolio: uploadedPortfolio,
      verification: {
        identity: uploadedDocs.length
          ? "pending" as const
          : "not_submitted" as const,
        documents: "not_submitted" as const,
        skill: "not_submitted" as const,
        docs: uploadedDocs,
      },
    };

    // Save provider profile to Supabase.
    await activateProvider(user.id, providerData, f.address);

    // Update local user details.
    updateUser(user.id, {
      name: f.name,
      email: f.email,
      phone: f.phone,
      avatar: uploadedAvatar,
    });

    toast.success("Provider profile created successfully!", {
      id: "provider-save",
    });

    await navigate({
      to: "/provider/dashboard",
    });
  } catch (error) {
    console.error("Provider onboarding failed:", error);

    toast.error(
      error instanceof Error
        ? error.message
        : "Unable to save your provider profile. Please try again.",
      { id: "provider-save" },
    );
  }
};

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Build your professional profile"
        description="Your customer account stays available. Verification is optional now and never automatically approved."
      />
      <Stepper
        current={step}
        steps={["Personal", "Professional", "Portfolio", "Pricing", "Availability", "Verification"]}
      />
      <SectionCard
        title={
          [
            "Personal information",
            "Professional information",
            "Portfolio",
            "Pricing & charges",
            "Availability & areas",
            "Verification",
          ][step]
        }
      >
        <div className="space-y-4">
          {step === 0 && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                {field("name", "Full name")}
                {field("email", "Email", "email")}
                {field("phone", "Mobile", "tel")}
                {field("address", "Address")}
                <div>
                  <Label htmlFor="ob-area">Operating location</Label>
                  <select
                    id="ob-area"
                    className="w-full rounded-lg border bg-background p-2"
                    value={f.area}
                    onChange={(e) => setF({ ...f, area: e.target.value })}
                  >
                    {LOCATIONS.map((a) => (
                      <option key={a.area}>{a.area}</option>
                    ))}
                  </select>
                </div>
              </div>
              <Label>Profile photo</Label>
              <ImageUpload value={avatar} onChange={setAvatar} max={1} />
            </>
          )}
          {step === 1 && (
            <>
              <Label htmlFor="ob-cat">Main category</Label>
              <select
                id="ob-cat"
                className="w-full rounded-lg border bg-background p-2"
                value={f.category}
                onChange={(e) => setF({ ...f, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="grid gap-4 sm:grid-cols-2">
                {field("title", "Professional title")}
                {field("skills", "Skills (comma separated)")}
                {field("experience", "Years of experience", "number")}
                {field("qualifications", "Qualifications")}
                {field("previous", "Previous work experience")}
              </div>
              <Label htmlFor="ob-about">Description of services</Label>
              <Textarea
                id="ob-about"
                value={f.about}
                onChange={(e) => setF({ ...f, about: e.target.value })}
              />
            </>
          )}
          {step === 2 && (
            <>
              {field("project", "Project description")}
              <ImageUpload value={portfolio} onChange={setPortfolio} max={4} />
            </>
          )}
          {step === 3 && (
            <div className="grid gap-4 sm:grid-cols-3">
              {field("price", "Starting price (₹)", "number")}
              {field("maxPrice", "Estimated maximum (₹)", "number")}
              {field("visiting", "Visiting charge (₹)", "number")}
            </div>
          )}
          {step === 4 && (
            <>
              <div className="flex flex-wrap gap-2">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                  <Button
                    key={d}
                    variant={days.includes(d) ? "default" : "outline"}
                    onClick={() =>
                      setDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d])
                    }
                  >
                    {d}
                  </Button>
                ))}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {field("start", "Working start", "time")}
                {field("end", "Working end", "time")}
                {field("areas", "Areas served (comma separated)")}
                {field("radius", "Maximum travel radius (km)", "number")}
              </div>
              <div className="flex justify-between">
                <Label htmlFor="ob-q">Offer Quick Service</Label>
                <Switch id="ob-q" checked={quick} onCheckedChange={setQuick} />
              </div>
            </>
          )}
          {step === 5 && (
            <>
              <p className="text-sm text-muted-foreground">
                Upload masked identity documents. Approval is simulated by an administrator. You can
                add skill certificates, licences and work evidence later from Verification.
              </p>
              <Input
  type="file"
  multiple
  accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
  onChange={(e) => {
    const selectedFiles = Array.from(e.target.files ?? []);

    const validFiles = selectedFiles.filter((file) => {
      const allowedTypes = [
        "application/pdf",
        "image/jpeg",
        "image/png",
      ];

      if (!allowedTypes.includes(file.type)) {
        toast.error(`${file.name}: Only PDF, JPG and PNG are allowed.`);
        return false;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name}: Maximum file size is 5 MB.`);
        return false;
      }

      if (file.size === 0) {
        toast.error(`${file.name}: File is empty.`);
        return false;
      }

      return true;
    });

    setDocs(validFiles);
    e.target.value = "";
  }}
/>
              <p className="text-xs text-muted-foreground">
  PDF, JPG and PNG files up to 5 MB each are uploaded to secure private storage.
  Your documents remain pending until reviewed by an administrator.
</p>
            </>
          )}
          {err && <p className="text-sm text-destructive">{err}</p>}
        </div>
      </SectionCard>
      <div className="mt-5 flex justify-between">
        <Button variant="outline" disabled={!step} onClick={() => setStep((s) => s - 1)}>
          Back
        </Button>
        {step < 5 ? (
          <Button onClick={next}>Continue</Button>
        ) : (
          <Button variant="hero" onClick={finish}>
            Create provider profile
          </Button>
        )}
      </div>
    </div>
  );
}
