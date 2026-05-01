import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  useFamilyMembers,
  MEMBER_COLORS,
  type FamilyMember,
} from "@/context/FamilyMembersContext";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial?: FamilyMember | null;
}

export const FamilyMemberDialog = ({ open, onOpenChange, initial }: Props) => {
  const { addMember, updateMember } = useFamilyMembers();
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [color, setColor] = useState(MEMBER_COLORS[0]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(initial?.name ?? "");
      setRelation(initial?.relation ?? "");
      setColor(initial?.color ?? MEMBER_COLORS[0]);
    }
  }, [open, initial]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Please enter a name");
    setSaving(true);
    try {
      const payload = { name: name.trim(), relation: relation.trim() || null, color };
      if (initial) {
        await updateMember(initial.id, payload);
        toast.success("Member updated");
      } else {
        await addMember(payload);
        toast.success("Member added");
      }
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            {initial ? "Edit family member" : "Add family member"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fm-name">Name</Label>
            <Input
              id="fm-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Priya"
              maxLength={60}
              autoFocus
              className="h-10 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fm-relation">
              Relation <span className="text-xs text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="fm-relation"
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              placeholder="e.g. Spouse, Child, Parent"
              maxLength={40}
              className="h-10 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label>Color tag</Label>
            <div className="flex flex-wrap gap-2">
              {MEMBER_COLORS.map((c) => {
                const selected = c === color;
                return (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setColor(c)}
                    aria-label={`Select color ${c}`}
                    className={`h-9 w-9 rounded-full border-2 transition-all ${
                      selected ? "border-foreground scale-110 shadow-md" : "border-transparent hover:scale-105"
                    }`}
                    style={{ background: `hsl(${c})` }}
                  />
                );
              })}
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving} className="bg-gradient-primary shadow-elegant">
              {initial ? "Save changes" : "Add member"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
