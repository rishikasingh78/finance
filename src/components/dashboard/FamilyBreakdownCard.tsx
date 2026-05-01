import { useMemo } from "react";
import { Users } from "lucide-react";
import { useFamilyMembers } from "@/context/FamilyMembersContext";
import { useExpenses } from "@/context/ExpensesContext";
import { useCurrency } from "@/context/CurrencyContext";
import { Link } from "react-router-dom";

export const FamilyBreakdownCard = () => {
  const { members } = useFamilyMembers();
  const { expenses } = useExpenses();
  const { format: fmt } = useCurrency();

  const breakdown = useMemo(() => {
    const map = new Map<string, number>();
    expenses.forEach((e) => {
      const key = e.member_id ?? "__unassigned__";
      map.set(key, (map.get(key) ?? 0) + e.amount);
    });
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    const rows = members.map((m) => ({
      id: m.id,
      name: m.name,
      color: m.color,
      amount: map.get(m.id) ?? 0,
    }));
    const unassigned = map.get("__unassigned__") ?? 0;
    if (unassigned > 0) {
      rows.push({
        id: "__unassigned__",
        name: "Unassigned",
        color: "240 5% 50%",
        amount: unassigned,
      });
    }
    return { rows: rows.sort((a, b) => b.amount - a.amount), total };
  }, [members, expenses]);

  return (
    <div className="glass-card rounded-2xl p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-display text-lg font-semibold flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            Family breakdown
          </h3>
          <p className="text-sm text-muted-foreground">Spend per person, all-time</p>
        </div>
        <Link to="/family" className="text-xs font-medium text-primary hover:underline">
          Manage
        </Link>
      </div>

      {members.length === 0 && breakdown.rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/20 p-6 text-center">
          <p className="text-sm text-muted-foreground">
            Add family members to see per-person spending.
          </p>
          <Link
            to="/family"
            className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
          >
            + Add family member
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {breakdown.rows.map((r) => {
            const pct = breakdown.total > 0 ? (r.amount / breakdown.total) * 100 : 0;
            return (
              <li key={r.id}>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: `hsl(${r.color})` }} />
                    {r.name}
                  </span>
                  <span className="font-mono">{fmt(r.amount)}</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${pct}%`, background: `hsl(${r.color})` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
