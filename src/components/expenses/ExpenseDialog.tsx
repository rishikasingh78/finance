import { useEffect, useState } from "react";
import { Info } from "lucide-react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORIES } from "@/lib/categories";
import type { Expense } from "@/context/ExpensesContext";
import { useExpenses } from "@/context/ExpensesContext";
import { useFamilyMembers } from "@/context/FamilyMembersContext";
import { useCurrency, BASE_CURRENCY } from "@/context/CurrencyContext";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial?: Expense | null;
}

const NO_MEMBER = "__none__";

export const ExpenseDialog = ({ open, onOpenChange, initial }: Props) => {
  const { addExpense, updateExpense } = useExpenses();
  const { members } = useFamilyMembers();
  const { currency, format: formatCurrency } = useCurrency();
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<string>("Food");
  const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [memberId, setMemberId] = useState<string>(NO_MEMBER);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setTitle(initial?.title ?? "");
      setAmount(initial ? initial.amount.toString() : "");
      setCategory(initial?.category ?? "Food");
      setDate(initial ? new Date(initial.date).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10));
      setMemberId(initial?.member_id ?? NO_MEMBER);
    }
  }, [open, initial]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!title.trim()) return toast.error("Please enter a title");
    if (isNaN(amt) || amt <= 0) return toast.error("Please enter a valid amount");

    const payload = {
      title: title.trim(),
      amount: amt,
      category: category as Expense["category"],
      date: new Date(date).toISOString(),
      member_id: memberId === NO_MEMBER ? null : memberId,
    };

    setSaving(true);
    try {
      if (initial) {
        await updateExpense(initial.id, payload);
        toast.success("Expense updated");
      } else {
        await addExpense(payload);
        toast.success("Expense added");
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
          <DialogTitle className="font-display text-xl">{initial ? "Edit expense" : "Add expense"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="flex items-start gap-2 rounded-xl border border-border/60 bg-muted/40 p-3 text-xs text-muted-foreground">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <p>
              Prices are stored in <span className="font-semibold text-foreground">₹ INR</span> (base currency).
              {currency.code !== BASE_CURRENCY && (
                <>
                  {" "}Your selected display currency is{" "}
                  <span className="font-semibold text-foreground">
                    {currency.symbol} {currency.code}
                  </span>
                  {amount && !isNaN(parseFloat(amount)) ? (
                    <> — ₹{amount} ≈ {formatCurrency(parseFloat(amount))}</>
                  ) : null}
                  .
                </>
              )}
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} className="h-10 rounded-xl" autoFocus maxLength={120} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount (₹ INR)</Label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground">
                  ₹
                </span>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="h-10 rounded-xl pl-7"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-10 rounded-xl" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="h-10 rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c.key} value={c.key}>
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: `hsl(${c.color})` }} />
                      {c.key}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Family member <span className="text-xs text-muted-foreground">(optional)</span></Label>
            <Select value={memberId} onValueChange={setMemberId}>
              <SelectTrigger className="h-10 rounded-xl">
                <SelectValue placeholder="Unassigned" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_MEMBER}>
                  <span className="text-muted-foreground">Unassigned</span>
                </SelectItem>
                {members.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: `hsl(${m.color})` }} />
                      {m.name}
                      {m.relation && <span className="text-xs text-muted-foreground">· {m.relation}</span>}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {members.length === 0 && (
              <p className="text-xs text-muted-foreground">
                No family members yet — add some on the Family page to track per-person spending.
              </p>
            )}
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving} className="bg-gradient-primary shadow-elegant">
              {initial ? "Save changes" : "Add expense"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
