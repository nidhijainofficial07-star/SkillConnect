import { useEffect, useMemo, useRef, useState } from "react";
import { Check, CheckCheck, Mic, MicOff, Paperclip, Phone, PhoneIncoming, PhoneOff, Search, Send, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { EmptyState, UserAvatar } from "@/components/common/bits";
import { imageFileToDataUrl } from "@/components/common/FileUpload";
import { useApp, useSession } from "@/context/app-store";
import { formatTime, shortName } from "@/lib/format";
import { cn } from "@/lib/utils";

export function ChatWorkspace({ role, initialId, autoCall }: { role: "customer" | "provider"; initialId?: string | undefined; autoCall?: boolean }) {
  const { state, sendMessage, markConversationRead, typing } = useApp();
  const { user, provider } = useSession();
  const [q, setQ] = useState("");
  const convs = useMemo(() => state.conversations.filter((c) => (role === "customer" ? c.customerId === user?.id : c.providerId === provider?.id))
    .sort((a, b) => (b.messages.at(-1)?.createdAt ?? "").localeCompare(a.messages.at(-1)?.createdAt ?? "")), [state.conversations, role, user, provider]);
  const [active, setActive] = useState<string | undefined>(initialId ?? convs[0]?.id);
  const [text, setText] = useState("");
  const [call, setCall] = useState<null | "outgoing" | "incoming" | "live">(autoCall ? "outgoing" : null);
  const [secs, setSecs] = useState(0);
  const [muted, setMuted] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const conv = convs.find((c) => c.id === active);
  const other = (c: (typeof convs)[number]) => {
    if (role === "customer") { const p = state.providers.find((x) => x.id === c.providerId); return { name: p?.name ?? "Provider", avatar: p?.avatar, online: p?.online }; }
    const u = state.users.find((x) => x.id === c.customerId); return { name: shortName(u?.name ?? "Customer"), avatar: u?.avatar, online: true };
  };
  useEffect(() => { if (initialId) setActive(initialId); }, [initialId]);
  useEffect(() => { if (conv && user) markConversationRead(conv.id, user.id); endRef.current?.scrollIntoView({ block: "end" }); }, [conv?.messages.length, conv?.id, user, markConversationRead]);
  useEffect(() => {
    if (call === "outgoing") { const t = window.setTimeout(() => setCall("live"), 2200); return () => window.clearTimeout(t); }
    if (call === "live") { const t = window.setInterval(() => setSecs((s) => s + 1), 1000); return () => window.clearInterval(t); }
    return undefined;
  }, [call]);
  const endCall = () => {
    if (conv && user && secs > 0) sendMessage(conv.id, user.id, `In-app call · ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`, [], { kind: "call" });
    setCall(null); setSecs(0); setMuted(false);
  };
  const send = () => { if (!conv || !user || !text.trim()) return; sendMessage(conv.id, user.id, text.trim(), [], conv.bookingId ? { bookingRef: conv.bookingId } : {}); setText(""); };
  const attach = async (f?: File) => {
    if (!f || !conv || !user) return;
    if (f.type.startsWith("image/")) sendMessage(conv.id, user.id, "", [{ type: "image", url: await imageFileToDataUrl(f, 700), name: f.name }]);
    else sendMessage(conv.id, user.id, "", [{ type: "file", url: "", name: f.name }]);
  };
  const list = convs.filter((c) => other(c).name.toLowerCase().includes(q.toLowerCase()));
  if (!convs.length) return <EmptyState title="No conversations yet" description="Message a professional from their profile or a booking." />;
  const o = conv ? other(conv) : null;
  return (
    <div className="surface grid h-[calc(100vh-11rem)] min-h-[520px] overflow-hidden md:grid-cols-[18rem_1fr]">
      <aside className={cn("flex flex-col border-r", conv && "hidden md:flex")}>
        <div className="border-b p-3"><div className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Search conversations" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search conversations" /></div></div>
        <ul className="flex-1 overflow-y-auto">
          {list.map((c) => { const oo = other(c); const last = c.messages.at(-1); const unread = c.messages.filter((m) => m.senderUserId !== user?.id && m.status !== "read").length; return (
            <li key={c.id}><button onClick={() => setActive(c.id)} className={cn("flex w-full gap-3 p-3 text-left hover:bg-secondary", c.id === active && "bg-secondary")}>
              <UserAvatar name={oo.name} src={oo.avatar} size="sm" online={oo.online} />
              <div className="min-w-0 flex-1"><div className="flex justify-between"><p className="truncate text-sm font-semibold">{oo.name}</p>{last && <span className="text-[11px] text-muted-foreground">{formatTime(last.createdAt)}</span>}</div>
                <p className="truncate text-xs text-muted-foreground">{last ? last.text || (last.attachments[0]?.type === "image" ? "📷 Photo" : "📎 File") : "No messages yet"}</p></div>
              {unread > 0 && <span className="self-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground">{unread}</span>}
            </button></li>); })}
        </ul>
      </aside>
      {conv && o ? (
        <section className="flex min-h-0 flex-col">
          <header className="flex items-center gap-3 border-b p-3">
            <button className="text-sm text-primary md:hidden" onClick={() => setActive(undefined)}>←</button>
            <UserAvatar name={o.name} src={o.avatar} size="sm" online={o.online} />
            <div className="flex-1"><p className="text-sm font-semibold">{o.name}</p><p className="text-xs text-muted-foreground">{typing[conv.id] ? "typing…" : conv.bookingId ? `Booking ${conv.bookingId}` : o.online ? "Online" : "Offline"}</p></div>
            <Button variant="outline" size="sm" onClick={() => setCall("outgoing")}><Phone /> Call</Button>
            <Button variant="ghost" size="sm" onClick={() => setCall("incoming")} title="Demo: simulate an incoming call"><PhoneIncoming /></Button>
          </header>
          <div className="flex-1 space-y-2 overflow-y-auto bg-muted/30 p-4">
            <p className="mx-auto flex w-fit items-center gap-1 rounded-full bg-card px-3 py-1 text-[11px] text-muted-foreground"><Shield className="size-3" /> Phone numbers stay private — chat and calls stay on SkillConnect</p>
            {conv.messages.map((m) => { const mine = m.senderUserId === user?.id; return (
              <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[75%] rounded-2xl px-3 py-2 text-sm", m.kind === "call" ? "bg-secondary text-secondary-foreground" : mine ? "bg-primary text-primary-foreground" : "bg-card shadow-soft")}>
                  {m.bookingRef && <p className={cn("mb-1 text-[10px] font-semibold", mine ? "text-on-brand-muted" : "text-primary")}>Re: {m.bookingRef}</p>}
                  {m.attachments.map((a, i) => a.type === "image" ? <img key={i} src={a.url} alt={a.name} className="mb-1 max-h-48 rounded-lg" /> : <p key={i}>📎 {a.name}</p>)}
                  {m.text && <p>{m.text}</p>}
                  <p className={cn("mt-0.5 flex items-center justify-end gap-1 text-[10px]", mine ? "text-on-brand-muted" : "text-muted-foreground")}>{formatTime(m.createdAt)}{mine && (m.status === "sent" ? <Check className="size-3" /> : <CheckCheck className={cn("size-3", m.status === "read" && "text-brand-lavender")} />)}</p>
                </div></div>); })}
            <div ref={endRef} />
          </div>
          <form className="flex gap-2 border-t p-3" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <Button type="button" variant="ghost" size="icon" onClick={() => fileRef.current?.click()} aria-label="Attach file"><Paperclip /></Button>
            <input ref={fileRef} type="file" className="sr-only" onChange={(e) => { void attach(e.target.files?.[0]); e.target.value = ""; }} />
            <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message" aria-label="Message" />
            <Button type="submit" disabled={!text.trim()} aria-label="Send"><Send /></Button>
          </form>
        </section>
      ) : <div className="hidden place-items-center text-sm text-muted-foreground md:grid">Select a conversation</div>}
      <Dialog open={call !== null} onOpenChange={(v) => !v && endCall()}>
        <DialogContent className="bg-gradient-brand text-on-brand sm:max-w-sm">
          <div className="flex flex-col items-center py-6 text-center">
            <UserAvatar name={o?.name ?? ""} src={o?.avatar} size="xl" />
            <DialogTitle className="mt-4">{o?.name}</DialogTitle>
            <DialogDescription className="text-on-brand-muted">{call === "outgoing" ? "Calling…" : call === "incoming" ? "Incoming SkillConnect call" : `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}${muted ? " · muted" : ""}`}</DialogDescription>
            <p className="mt-1 text-[11px] text-on-brand-muted">Simulated call — voice calling will use WebRTC later.</p>
            <div className="mt-6 flex gap-4">
              {call === "incoming" ? (<>
                <Button variant="destructive" size="icon" className="size-14 rounded-full" onClick={endCall} aria-label="Reject call"><PhoneOff /></Button>
                <Button variant="success" size="icon" className="size-14 rounded-full" onClick={() => setCall("live")} aria-label="Accept call"><Phone /></Button>
              </>) : (<>
                <Button variant="onBrandOutline" size="icon" className="size-14 rounded-full" onClick={() => setMuted((m) => !m)} aria-label={muted ? "Unmute" : "Mute"}>{muted ? <MicOff /> : <Mic />}</Button>
                <Button variant="destructive" size="icon" className="size-14 rounded-full" onClick={endCall} aria-label="End call"><PhoneOff /></Button>
              </>)}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
