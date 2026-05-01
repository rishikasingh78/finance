import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { CategoryKey } from "@/lib/categories";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./AuthContext";

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: CategoryKey;
  date: string; // ISO
  member_id?: string | null;
}

interface ExpensesCtx {
  expenses: Expense[];
  income: number;
  budget: number;
  loading: boolean;
  addExpense: (e: Omit<Expense, "id">) => Promise<void>;
  updateExpense: (id: string, e: Omit<Expense, "id">) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  setIncome: (n: number) => Promise<void>;
  setBudget: (n: number) => Promise<void>;
  refresh: () => Promise<void>;
}

const ExpensesContext = createContext<ExpensesCtx | null>(null);

const mapRow = (row: any): Expense => ({
  id: row.id,
  title: row.title,
  amount: Number(row.amount),
  category: row.category as CategoryKey,
  date: row.date,
  member_id: row.member_id,
});

export const ExpensesProvider = ({ children }: { children: ReactNode }) => {
  const { user, profile, updateProfile } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setExpenses([]);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from("expenses")
      .select("*")
      .eq("user_id", user.id)
      .order("date", { ascending: false });
    if (!error && data) setExpenses(data.map(mapRow));
    setLoading(false);
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addExpense = useCallback(
    async (e: Omit<Expense, "id">) => {
      if (!user) throw new Error("Not authenticated");
      const { data, error } = await supabase
        .from("expenses")
        .insert({
          user_id: user.id,
          title: e.title,
          amount: e.amount,
          category: e.category,
          date: e.date,
          member_id: e.member_id ?? null,
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      if (data) setExpenses((prev) => [mapRow(data), ...prev]);
    },
    [user]
  );

  const updateExpense = useCallback(
    async (id: string, e: Omit<Expense, "id">) => {
      const { data, error } = await supabase
        .from("expenses")
        .update({
          title: e.title,
          amount: e.amount,
          category: e.category,
          date: e.date,
          member_id: e.member_id ?? null,
        })
        .eq("id", id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      if (data) {
        const updated = mapRow(data);
        setExpenses((prev) => prev.map((x) => (x.id === id ? updated : x)));
      }
    },
    []
  );

  const deleteExpense = useCallback(async (id: string) => {
    const { error } = await supabase.from("expenses").delete().eq("id", id);
    if (error) throw new Error(error.message);
    setExpenses((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const setIncome = useCallback(
    async (n: number) => {
      await updateProfile({ monthly_income: n });
    },
    [updateProfile]
  );

  const setBudget = useCallback(
    async (n: number) => {
      await updateProfile({ monthly_budget: n });
    },
    [updateProfile]
  );

  const value = useMemo(
    () => ({
      expenses,
      income: profile?.monthly_income ?? 0,
      budget: profile?.monthly_budget ?? 0,
      loading,
      addExpense,
      updateExpense,
      deleteExpense,
      setIncome,
      setBudget,
      refresh,
    }),
    [expenses, profile?.monthly_income, profile?.monthly_budget, loading, addExpense, updateExpense, deleteExpense, setIncome, setBudget, refresh]
  );

  return <ExpensesContext.Provider value={value}>{children}</ExpensesContext.Provider>;
};

export const useExpenses = () => {
  const ctx = useContext(ExpensesContext);
  if (!ctx) throw new Error("useExpenses must be used within ExpensesProvider");
  return ctx;
};
