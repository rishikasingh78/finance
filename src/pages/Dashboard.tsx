import { Wallet, TrendingDown, TrendingUp, PiggyBank, Plus } from "lucide-react";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import { StatCard } from "@/components/dashboard/StatCard";
import { TrendsChart } from "@/components/dashboard/TrendsChart";
import { CategoryChart } from "@/components/dashboard/CategoryChart";
import { InsightsCard } from "@/components/dashboard/InsightsCard";
import { BudgetCard } from "@/components/dashboard/BudgetCard";
import { FamilyBreakdownCard } from "@/components/dashboard/FamilyBreakdownCard";
import { useAuth } from "@/context/AuthContext";
import { useExpenses } from "@/context/ExpensesContext";
import { useCurrency } from "@/context/CurrencyContext";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { ExpenseDialog } from "@/components/expenses/ExpenseDialog";
import { format } from "date-fns";
import { getCategory } from "@/lib/categories";

const Dashboard = () => {
  const { user } = useAuth();
  const { income } = useExpenses();
  const stats = useDashboardStats();
  const { format: fmt } = useCurrency();
  const [dialogOpen, setDialogOpen] = useState(false);

  const recent = stats.monthExpensesList.slice(0, 5);
  const savings = income - stats.monthExpenses;

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-10 max-w-[1500px] mx-auto">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{format(new Date(), "EEEE, MMMM d")}</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Hi, {user?.name?.split(" ")[0] ?? "there"} <span className="gradient-text">👋</span>
          </h1>
          <p className="mt-1 text-muted-foreground">Here's a snapshot of your finances this month.</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="bg-gradient-primary shadow-elegant rounded-xl h-11 gap-2">
          <Plus className="h-4 w-4" />
          Add expense
        </Button>
      </div>

      {/* KPI cards */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Income" value={fmt(income)} hint="Monthly" icon={TrendingUp} accent="primary" />
        <StatCard
          label="Expenses"
          value={fmt(stats.monthExpenses)}
          hint="This month"
          icon={TrendingDown}
          accent="secondary"
          trend={stats.prevMonthExpenses > 0 ? { value: stats.monthChangePct, positive: stats.monthChangePct < 0 } : undefined}
        />
        <StatCard label="Net savings" value={fmt(savings)} hint={savings >= 0 ? "On track" : "Over spending"} icon={PiggyBank} accent={savings >= 0 ? "primary" : "destructive"} />
        <StatCard label="All-time spent" value={fmt(stats.totalExpenses)} hint={`${stats.monthExpensesList.length} txns this month`} icon={Wallet} accent="warning" />
      </div>

      {/* Charts row */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TrendsChart data={stats.byMonth} />
        </div>
        <BudgetCard stats={stats} />
      </div>

      {/* Pie + insights + family breakdown */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <CategoryChart data={stats.byCategory} />
        <InsightsCard stats={stats} />
        <FamilyBreakdownCard />
      </div>

      {/* Recent transactions */}
      <div className="mt-6 glass-card rounded-2xl p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold">Recent activity</h3>
            <p className="text-sm text-muted-foreground">Your latest expenses</p>
          </div>
        </div>

        {recent.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No expenses this month yet.</p>
        ) : (
          <ul className="divide-y divide-border/60">
            {recent.map((e) => {
              const cat = getCategory(e.category);
              const Icon = cat.icon;
              return (
                <li key={e.id} className="flex items-center gap-4 py-3">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                    style={{ background: `hsl(${cat.color} / 0.15)`, color: `hsl(${cat.color})` }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{e.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {cat.key} · {format(new Date(e.date), "MMM d")}
                    </p>
                  </div>
                  <p className="font-mono text-sm font-semibold">-{fmt(e.amount)}</p>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <ExpenseDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
};

export default Dashboard;
