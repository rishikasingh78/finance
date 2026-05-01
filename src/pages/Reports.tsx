import { useDashboardStats } from "@/hooks/useDashboardStats";
import { TrendsChart } from "@/components/dashboard/TrendsChart";
import { CategoryChart } from "@/components/dashboard/CategoryChart";
import { InsightsCard } from "@/components/dashboard/InsightsCard";
import { useExpenses } from "@/context/ExpensesContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useMemo } from "react";
import { CATEGORIES, getCategory } from "@/lib/categories";

const Reports = () => {
  const stats = useDashboardStats();
  const { expenses } = useExpenses();
  const { format: fmt } = useCurrency();

  const allTimeByCat = useMemo(() => {
    const totals = new Map<string, number>();
    expenses.forEach((e) => totals.set(e.category, (totals.get(e.category) ?? 0) + e.amount));
    return CATEGORIES.map((c) => ({
      key: c.key,
      total: totals.get(c.key) ?? 0,
      color: c.color,
    }))
      .filter((x) => x.total > 0)
      .sort((a, b) => b.total - a.total);
  }, [expenses]);

  const grandTotal = allTimeByCat.reduce((s, c) => s + c.total, 0);

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-10 max-w-[1500px] mx-auto">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Reports</h1>
        <p className="mt-1 text-muted-foreground">Deep dive into your spending patterns.</p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TrendsChart data={stats.byMonth} />
        </div>
        <InsightsCard stats={stats} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <CategoryChart data={stats.byCategory} />

        <div className="glass-card rounded-2xl p-6">
          <div className="mb-5">
            <h3 className="font-display text-lg font-semibold">All-time leaderboard</h3>
            <p className="text-sm text-muted-foreground">Total spent per category</p>
          </div>

          {allTimeByCat.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No data yet.</p>
          ) : (
            <ul className="space-y-4">
              {allTimeByCat.map((c) => {
                const meta = getCategory(c.key);
                const Icon = meta.icon;
                const pct = grandTotal > 0 ? (c.total / grandTotal) * 100 : 0;
                return (
                  <li key={c.key}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 font-medium">
                        <Icon className="h-3.5 w-3.5" style={{ color: `hsl(${c.color})` }} />
                        {c.key}
                      </span>
                      <span className="font-mono">{fmt(c.total)}</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, background: `hsl(${c.color})` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;
