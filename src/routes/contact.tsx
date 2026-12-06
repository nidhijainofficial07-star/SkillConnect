import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { InfoHero } from "@/components/public/InfoPage";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Contact — SkillConnect" },
      { name: "description", content: "Get in touch with the SkillConnect support team." },
      { property: "og:title", content: "Contact SkillConnect" },
      { property: "og:description", content: "Get in touch with the SkillConnect support team." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!form.name.trim()) er["name"] = "Please enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) er["email"] = "Enter a valid email address.";
    if (form.message.trim().length < 10)
      er["message"] = "Tell us a little more (at least 10 characters).";
    setErrors(er);
    if (Object.keys(er).length) return;
    toast.success("Message received", {
      description: "This is a prototype — no email is actually sent.",
    });
    setForm({ name: "", email: "", message: "" });
  };
  return (
    <PublicLayout>
      <InfoHero
        eyebrow="Contact"
        title="We're here to help"
        intro="Questions about a booking, payment or your provider account? Write to us."
      />
      <div className="container-page grid gap-8 py-12 lg:grid-cols-[1fr_22rem]">
        <form onSubmit={submit} noValidate className="surface space-y-4 p-6">
          {(["name", "email"] as const).map((k) => (
            <div key={k} className="space-y-1.5">
              <Label htmlFor={k}>{k === "name" ? "Full name" : "Email"}</Label>
              <Input
                id={k}
                type={k === "email" ? "email" : "text"}
                value={form[k]}
                onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                aria-invalid={!!errors[k]}
              />
              {errors[k] && <p className="text-xs text-destructive">{errors[k]}</p>}
            </div>
          ))}
          <div className="space-y-1.5">
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              aria-invalid={!!errors["message"]}
            />
            {errors["message"] && <p className="text-xs text-destructive">{errors["message"]}</p>}
          </div>
          <Button type="submit">Send message</Button>
        </form>
        <aside className="space-y-3">
          {[
            { icon: Mail, t: "Email", d: "support@skillconnect.in" },
            {
              icon: MessageSquare,
              t: "In-app support",
              d: "From any booking page, choose “Report an issue”.",
            },
            { icon: MapPin, t: "Office", d: "Baner Road, Pune 411045" },
          ].map((x) => (
            <div key={x.t} className="surface flex gap-3 p-4">
              <x.icon className="size-5 text-primary" />
              <div>
                <p className="text-sm font-semibold">{x.t}</p>
                <p className="text-sm text-muted-foreground">{x.d}</p>
              </div>
            </div>
          ))}
        </aside>
      </div>
    </PublicLayout>
  );
}
