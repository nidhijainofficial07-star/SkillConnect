import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

/** Downscale an image file to a compact JPEG data URL so it fits in browser storage. */
export async function imageFileToDataUrl(file: File, max = 900): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.72);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function ImageUpload({
  value, onChange, max = 4, label = "Add photos", className,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  max?: number;
  label?: string;
  className?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  async function handle(files: FileList | null) {
    if (!files?.length) return;
    const room = max - value.length;
    const list = Array.from(files).filter((f) => f.type.startsWith("image/")).slice(0, room);
    if (list.length === 0) {
      toast.error(room <= 0 ? `You can add up to ${max} photos.` : "Please choose image files (JPG or PNG).");
      return;
    }
    setBusy(true);
    try {
      const urls = await Promise.all(list.map((f) => imageFileToDataUrl(f)));
      onChange([...value, ...urls]);
    } catch {
      toast.error("Couldn't read that image. Try another file.");
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  }
  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      {value.map((src, i) => (
        <div key={i} className="group relative size-20 overflow-hidden rounded-xl border bg-muted">
          <img src={src} alt={`Upload ${i + 1}`} className="size-full object-cover" />
          <button type="button" aria-label="Remove photo" onClick={() => onChange(value.filter((_, j) => j !== i))} className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-foreground/70 text-background opacity-90 hover:opacity-100">
            <X className="size-3.5" />
          </button>
        </div>
      ))}
      {value.length < max && (
        <button type="button" onClick={() => ref.current?.click()} className="flex size-20 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-input text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary">
          {busy ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
          {label}
        </button>
      )}
      <input ref={ref} type="file" accept="image/*" multiple className="sr-only" onChange={(e) => handle(e.target.files)} aria-label={label} />
    </div>
  );
}
