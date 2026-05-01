import { useState } from "react";
import { useExpenses } from "@/context/ExpensesContext";
import { useCurrency } from "@/context/CurrencyContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Target, AlertTriangle, Pencil, Check, X } from "lucide-react";
import type { DashboardStats } from "@/hooks/useDashboardStats";

interface Props {
  stats: DashboardStats;
}

export const BudgetCard = ({ stats }: Props) => {
  const { budget, setBudget } = useExpenses();
  const { format: fmt, currency } = useCurrency();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(budget.toString());

  const save = () => {
    const n = parseFloat(draft);
    if (!isNaN(n) && n >= 0) setBudget(n);
    setEditing(false);
  };

  const overBudget = stats.monthExpenses > budget;
  const nearLimit = stats.budgetUsedPct >= 80;

  return (
    <div className="glass-card rounded-2xl p-6">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground">
            <Target className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold">Monthly budget</h3>
            <p className="text-xs text-muted-foreground">Set your spending limit</p>
          </div>
        </div>

        {!editing ? (
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setDraft(budget.toString()); setEditing(true); }}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
        ) : (
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-success" onClick={save}>
              <Check className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={() => setEditing(false)}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {editing ? (
        <div className="mt-4 space-y-2">
          <Label htmlFor="budget" className="text-xs">Budget amount (in {currency.code} — base INR)</Label>
          <Input
            id="budget"
            type="number"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            className="h-10 rounded-xl"
            autoFocus
            onKeyDown={(e) => e.key === "Enter" && save()}
          />
        </div>
      ) : (
        <>
          <div className="mt-5 flex items-baseline justify-between">
            <p className="font-display text-3xl font-bold">{fmt(stats.monthExpenses)}</p>
            <p className="text-sm text-muted-foreground font-mono">of {fmt(budget)}</p>
          </div>

          <Progress
            value={stats.budgetUsedPct}
            className={`mt-3 h-2.5 ${overBudget ? "[&>div]:bg-destructive" : nearLimit ? "[&>div]:bg-warning" : "[&>div]:bg-gradient-primary"}`}
          />

          <div className="mt-3 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{stats.budgetUsedPct.toFixed(0)}% used</span>
            <span className={`font-medium ${overBudget ? "text-destructive" : "text-foreground"}`}>
              {overBudget ? `${fmt(Math.abs(stats.remainingBudget))} over` : `${fmt(stats.remainingBudget)} left`}
            </span>
          </div>

          {overBudget && (
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-destructive/10 p-3 text-sm text-destructive">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>You've exceeded your monthly budget. Consider reviewing recent expenses.</span>
            </div>
          )}
          {!overBudget && nearLimit && (
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-warning/15 p-3 text-sm">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
              <span>You're close to your monthly budget limit.</span>
            </div>
          )}
        </>
      )}
    </div>
  );
};
