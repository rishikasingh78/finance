import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useExpenses } from "@/context/ExpensesContext";
import { useTheme } from "@/context/ThemeContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { User, DollarSign, Palette } from "lucide-react";

const Settings = () => {
  const { user } = useAuth();
  const { income, setIncome, budget, setBudget } = useExpenses();
  const { theme, toggle } = useTheme();
  const [incomeDraft, setIncomeDraft] = useState(income.toString());
  const [budgetDraft, setBudgetDraft] = useState(budget.toString());

  useEffect(() => {
    setIncomeDraft(income.toString());
  }, [income]);
  useEffect(() => {
    setBudgetDraft(budget.toString());
  }, [budget]);


  const save = async () => {
    const i = parseFloat(incomeDraft);
    const b = parseFloat(budgetDraft);
    try {
      if (!isNaN(i) && i >= 0) await setIncome(i);
      if (!isNaN(b) && b >= 0) await setBudget(b);
      toast.success("Settings saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save");
    }
  };

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-10 max-w-3xl mx-auto">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Settings</h1>
        <p className="mt-1 text-muted-foreground">Personalize your finance dashboard.</p>
      </div>

      <div className="mt-8 space-y-4">
        <section className="glass-card rounded-2xl p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground">
              <User className="h-4 w-4" />
            </div>
            <h2 className="font-display text-lg font-semibold">Profile</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input value={user?.name ?? ""} disabled className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={user?.email ?? ""} disabled className="h-10 rounded-xl" />
            </div>
          </div>
        </section>

        <section className="glass-card rounded-2xl p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-secondary text-secondary-foreground">
              <DollarSign className="h-4 w-4" />
            </div>
            <h2 className="font-display text-lg font-semibold">Finances</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="income">Monthly income (₹ INR)</Label>
              <Input id="income" type="number" value={incomeDraft} onChange={(e) => setIncomeDraft(e.target.value)} className="h-10 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="budget">Monthly budget (₹ INR)</Label>
              <Input id="budget" type="number" value={budgetDraft} onChange={(e) => setBudgetDraft(e.target.value)} className="h-10 rounded-xl" />
            </div>
          </div>
          <Button onClick={save} className="mt-5 bg-gradient-primary shadow-elegant rounded-xl">
            Save changes
          </Button>
        </section>

        <section className="glass-card rounded-2xl p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Palette className="h-4 w-4" />
            </div>
            <h2 className="font-display text-lg font-semibold">Appearance</h2>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-border/60 p-4">
            <div>
              <p className="font-medium">Dark mode</p>
              <p className="text-sm text-muted-foreground">Easier on the eyes at night.</p>
            </div>
            <Switch checked={theme === "dark"} onCheckedChange={toggle} />
          </div>
        </section>
      </div>
    </div>
  );
};

export default Settings;
