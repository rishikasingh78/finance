import { useMemo } from "react";
import { useExpenses, type Expense } from "@/context/ExpensesContext";
import { CATEGORIES, getCategory } from "@/lib/categories";
import { startOfMonth, endOfMonth, isWithinInterval, subMonths, format } from "date-fns";

export interface DashboardStats {
  totalExpenses: number;
  monthExpenses: number;
  prevMonthExpenses: number;
  monthChangePct: number;
  remainingBudget: number;
  budgetUsedPct: number;
  topCategory: { key: string; amount: number } | null;
  byCategory: { name: string; value: number; color: string }[];
  byMonth: { month: string; amount: number }[];
  monthExpensesList: Expense[];
}

export const useDashboardStats = (): DashboardStats => {
  const { expenses, budget } = useExpenses();

  return useMemo(() => {
    const now = new Date();
    const monthInterval = { start: startOfMonth(now), end: endOfMonth(now) };
    const prevMonth = subMonths(now, 1);
    const prevInterval = { start: startOfMonth(prevMonth), end: endOfMonth(prevMonth) };

    const monthExpensesList = expenses.filter((e) => isWithinInterval(new Date(e.date), monthInterval));
    const prevList = expenses.filter((e) => isWithinInterval(new Date(e.date), prevInterval));

    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const monthExpenses = monthExpensesList.reduce((s, e) => s + e.amount, 0);
    const prevMonthExpenses = prevList.reduce((s, e) => s + e.amount, 0);
    const monthChangePct =
      prevMonthExpenses > 0 ? ((monthExpenses - prevMonthExpenses) / prevMonthExpenses) * 100 : 0;

    const remainingBudget = budget - monthExpenses;
    const budgetUsedPct = budget > 0 ? Math.min(100, (monthExpenses / budget) * 100) : 0;

    // Category breakdown for current month
    const catTotals = new Map<string, number>();
    monthExpensesList.forEach((e) => catTotals.set(e.category, (catTotals.get(e.category) ?? 0) + e.amount));
    const byCategory = CATEGORIES.map((c) => ({
      name: c.key,
      value: Math.round((catTotals.get(c.key) ?? 0) * 100) / 100,
      color: `hsl(${c.color})`,
    })).filter((c) => c.value > 0);

    let topCategory: { key: string; amount: number } | null = null;
    catTotals.forEach((amount, key) => {
      if (!topCategory || amount > topCategory.amount) topCategory = { key, amount };
    });

    // Last 6 months trend
    const byMonth = Array.from({ length: 6 }).map((_, i) => {
      const d = subMonths(now, 5 - i);
      const interval = { start: startOfMonth(d), end: endOfMonth(d) };
      const amount = expenses
        .filter((e) => isWithinInterval(new Date(e.date), interval))
        .reduce((s, e) => s + e.amount, 0);
      return { month: format(d, "MMM"), amount: Math.round(amount * 100) / 100 };
    });

    return {
      totalExpenses,
      monthExpenses,
      prevMonthExpenses,
      monthChangePct,
      remainingBudget,
      budgetUsedPct,
      topCategory,
      byCategory,
      byMonth,
      monthExpensesList,
    };
  }, [expenses, budget]);
};

export { getCategory };
