import { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Users, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useFamilyMembers, type FamilyMember } from "@/context/FamilyMembersContext";
import { useExpenses } from "@/context/ExpensesContext";
import { useCurrency } from "@/context/CurrencyContext";
import { FamilyMemberDialog } from "@/components/family/FamilyMemberDialog";
import { toast } from "sonner";

const FamilyMembers = () => {
  const { members, deleteMember, loading } = useFamilyMembers();
  const { expenses } = useExpenses();
  const { format: fmt } = useCurrency();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<FamilyMember | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Per-member totals
  const totals = useMemo(() => {
    const map = new Map<string, { count: number; sum: number }>();
    expenses.forEach((e) => {
      const key = e.member_id ?? "__unassigned__";
      const t = map.get(key) ?? { count: 0, sum: 0 };
      t.count += 1;
      t.sum += e.amount;
      map.set(key, t);
    });
    return map;
  }, [expenses]);

  const familyTotal = expenses.reduce((s, e) => s + e.amount, 0);
  const unassigned = totals.get("__unassigned__");

  const initials = (n: string) =>
    n.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  const onAdd = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const onEdit = (m: FamilyMember) => {
    setEditing(m);
    setDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!deletingId) return;
    try {
      await deleteMember(deletingId);
      toast.success("Member removed");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-10 max-w-[1500px] mx-auto">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Family members</h1>
          <p className="mt-1 text-muted-foreground">
            Add the people you share finances with, then tag expenses to see who spends what.
          </p>
        </div>
        <Button onClick={onAdd} className="bg-gradient-primary shadow-elegant rounded-xl h-11 gap-2">
          <Plus className="h-4 w-4" />
          Add member
        </Button>
      </div>

      {/* Combined family total */}
      <div className="mt-6 glass-card rounded-2xl p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-elegant">
            <Users className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Combined family expenses
            </p>
            <p className="font-display text-3xl font-bold tracking-tight">{fmt(familyTotal)}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Across {expenses.length} transactions and {members.length} member{members.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>
      </div>

      {/* Members grid */}
      {loading ? (
        <p className="mt-8 text-center text-sm text-muted-foreground">Loading…</p>
      ) : members.length === 0 ? (
        <div className="mt-6 glass-card rounded-2xl p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
            <Users className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="mt-4 font-display text-lg font-semibold">No family members yet</h3>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Add your spouse, kids, parents, or anyone whose expenses you want to track together.
          </p>
          <Button onClick={onAdd} className="mt-6 bg-gradient-primary shadow-elegant rounded-xl gap-2">
            <Plus className="h-4 w-4" />
            Add your first member
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {members.map((m) => {
            const t = totals.get(m.id);
            const sum = t?.sum ?? 0;
            const count = t?.count ?? 0;
            const sharePct = familyTotal > 0 ? (sum / familyTotal) * 100 : 0;
            return (
              <div key={m.id} className="glass-card rounded-2xl p-5 transition-all hover:shadow-elegant">
                <div className="flex items-start gap-3">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-base font-semibold"
                    style={{ background: `hsl(${m.color} / 0.15)`, color: `hsl(${m.color})` }}
                  >
                    {initials(m.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-lg font-semibold">{m.name}</p>
                    {m.relation && (
                      <p className="truncate text-xs text-muted-foreground">{m.relation}</p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => onEdit(m)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => setDeletingId(m.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="mt-5">
                  <div className="flex items-baseline justify-between">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Total spent
                    </p>
                    <p className="text-xs text-muted-foreground">{count} txn{count === 1 ? "" : "s"}</p>
                  </div>
                  <p className="mt-1 font-mono text-2xl font-bold">{fmt(sum)}</p>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${sharePct}%`, background: `hsl(${m.color})` }}
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {sharePct.toFixed(1)}% of family spending
                  </p>
                </div>
              </div>
            );
          })}

          {unassigned && unassigned.sum > 0 && (
            <div className="glass-card rounded-2xl border-dashed p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                  <Receipt className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg font-semibold">Unassigned</p>
                  <p className="text-xs text-muted-foreground">Expenses not tagged to a member</p>
                </div>
              </div>
              <p className="mt-5 font-mono text-2xl font-bold">{fmt(unassigned.sum)}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {unassigned.count} transaction{unassigned.count === 1 ? "" : "s"}
              </p>
            </div>
          )}
        </div>
      )}

      <FamilyMemberDialog open={dialogOpen} onOpenChange={setDialogOpen} initial={editing} />

      <AlertDialog open={!!deletingId} onOpenChange={(o) => !o && setDeletingId(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this family member?</AlertDialogTitle>
            <AlertDialogDescription>
              Their expenses will stay, but will become unassigned. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default FamilyMembers;
