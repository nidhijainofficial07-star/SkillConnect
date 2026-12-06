import { required } from "@/lib/invariant";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useApp, useSession } from "@/context/app-store";
import { LOCATIONS, findArea } from "@/data/locations";

export function AddressBook() {
  const { saveAddress, deleteAddress } = useApp();
  const { user } = useSession();
  const [edit, setEdit] = useState<{
    id?: string | undefined;
    label: string;
    line: string;
    area: string;
  } | null>(null);
  const u = required(user);
  const save = () => {
    const a = edit && findArea(edit.area);
    if (!edit || !a || edit.line.trim().length < 4 || !edit.label.trim()) {
      toast.error("Fill in label, address and area.");
      return;
    }
    saveAddress(u.id, {
      ...(edit.id ? { id: edit.id } : {}),
      label: edit.label.trim(),
      line: edit.line.trim(),
      area: a.area,
      city: a.city,
      pincode: a.pincode,
      geo: a.geo,
    });
    setEdit(null);
    toast.success("Address saved");
  };
  return (
    <div className="space-y-3">
      {u.addresses.length === 0 && (
        <p className="text-sm text-muted-foreground">No saved addresses yet.</p>
      )}
      {u.addresses.map((a) => (
        <div key={a.id} className="flex items-center gap-3 rounded-xl border p-3">
          <div className="flex-1">
            <p className="text-sm font-semibold">{a.label}</p>
            <p className="text-sm text-muted-foreground">
              {a.line}, {a.area}, {a.city} {a.pincode}
            </p>
          </div>
          <Button
            size="icon"
            variant="ghost"
            aria-label="Edit address"
            onClick={() => setEdit({ id: a.id, label: a.label, line: a.line, area: a.area })}
          >
            <Pencil />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            aria-label="Delete address"
            onClick={() => {
              deleteAddress(u.id, a.id);
              toast("Address deleted");
            }}
          >
            <Trash2 />
          </Button>
        </div>
      ))}
      {edit ? (
        <div className="grid gap-3 rounded-xl border p-3 sm:grid-cols-3">
          <div>
            <Label htmlFor="ab-l">Label</Label>
            <Input
              id="ab-l"
              className="mt-1"
              value={edit.label}
              onChange={(e) => setEdit({ ...edit, label: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="ab-a">Area</Label>
            <Select value={edit.area} onValueChange={(v) => setEdit({ ...edit, area: v })}>
              <SelectTrigger id="ab-a" className="mt-1">
                <SelectValue placeholder="Area" />
              </SelectTrigger>
              <SelectContent>
                {LOCATIONS.map((l) => (
                  <SelectItem key={l.area} value={l.area}>
                    {l.area}, {l.city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="sm:col-span-3">
            <Label htmlFor="ab-line">Address</Label>
            <Input
              id="ab-line"
              className="mt-1"
              value={edit.line}
              onChange={(e) => setEdit({ ...edit, line: e.target.value })}
            />
          </div>
          <div className="flex gap-2 sm:col-span-3">
            <Button size="sm" onClick={save}>
              Save address
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setEdit(null)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setEdit({ label: "Home", line: "", area: "" })}
        >
          <Plus /> Add address
        </Button>
      )}
    </div>
  );
}
