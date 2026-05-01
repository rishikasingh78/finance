import { Sparkles, TrendingDown, TrendingUp, Target } from "lucide-react";
import type { DashboardStats } from "@/hooks/useDashboardStats";
import { useCurrency } from "@/context/CurrencyContext";

interface Props {
  stats: DashboardStats;
}

export const InsightsCard = ({ stats }: Props) => {
  const { format: fmt } = useCurrency();
  const insights: { icon: typeof Sparkles; text: string; tone: "info" | "good" | "warn" }[] = [];

  if (stats.topCategory) {
    insights.push({
      icon: Sparkles,
      text: `You spent the most on ${stats.topCategory.key} this month — ${fmt(stats.topCategory.amount)}.`,
      tone: "info",
    });
  }

  if (stats.prevMonthExpenses > 0) {
    if (stats.monthChangePct > 0) {
      insights.push({
        icon: TrendingUp,
        text: `Your expenses are up ${stats.monthChangePct.toFixed(1)}% compared to last month.`,
        tone: "warn",
      });
    } else if (stats.monthChangePct < 0) {
      insights.push({
        icon: TrendingDown,
        text: `Nice — spending dropped ${Math.abs(stats.monthChangePct).toFixed(1)}% from last month.`,
        tone: "good",
      });
    }
  }

  if (stats.budgetUsedPct >= 90) {
    insights.push({
      icon: Target,
      text: `Heads up: you've used ${stats.budgetUsedPct.toFixed(0)}% of your monthly budget.`,
      tone: "warn",
    });
  } else if (stats.budgetUsedPct < 60 && stats.monthExpenses > 0) {
    insights.push({
      icon: Target,
      text: `You're well within budget — only ${stats.budgetUsedPct.toFixed(0)}% used so far.`,
      tone: "good",
    });
  }

  if (insights.length === 0) {
    insights.push({ icon: Sparkles, text: "Add a few expenses to start seeing insights.", tone: "info" });
  }

  const toneClass = {
    info: "bg-accent text-accent-foreground",
    good: "bg-success/15 text-success",
    warn: "bg-warning/20 text-warning-foreground",
  };

  return (
    <div className="glass-card rounded-2xl p-6">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-secondary text-secondary-foreground">
          <Sparkles className="h-4 w-4" />
        </div>
        <h3 className="font-display text-lg font-semibold">Insights</h3>
      </div>
      <ul className="space-y-3">
        {insights.map((ins, i) => (
          <li key={i} className="flex items-start gap-3 rounded-xl border border-border/50 p-3">
            <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${toneClass[ins.tone]}`}>
              <ins.icon className="h-3.5 w-3.5" />
            </div>
            <p className="text-sm leading-relaxed">{ins.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};
