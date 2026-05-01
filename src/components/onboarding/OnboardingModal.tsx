import { useState } from "react";
import { Loader2, Sparkles, Wallet } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { z } from "zod";

const incomeSchema = z
  .number({ invalid_type_error: "Please enter a valid number" })
  .finite()
  .nonnegative({ message: "Income must be zero or greater" })
  .max(99999999, { message: "That amount is too large" });

export const OnboardingModal = () => {
  const { profile, user, updateProfile } = useAuth();
  const [income, setIncome] = useState("");
  const [budget, setBudget] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const open = !!profile && !profile.onboarded;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsedIncome = incomeSchema.safeParse(parseFloat(income));
    if (!parsedIncome.success) {
      setError(parsedIncome.error.issues[0].message);
      return;
    }
    let parsedBudgetVal = 0;
    if (budget.trim() !== "") {
      const parsedBudget = incomeSchema.safeParse(parseFloat(budget));
      if (!parsedBudget.success) {
        setError("Please enter a valid budget");
        return;
      }
      parsedBudgetVal = parsedBudget.data;
    } else {
      parsedBudgetVal = Math.round(parsedIncome.data * 0.5);
    }

    setSaving(true);
    try {
      await updateProfile({
        monthly_income: parsedIncome.data,
        monthly_budget: parsedBudgetVal,
        onboarded: true,
      });
      toast.success("You're all set!");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not save income";
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open}>
      <DialogContent
        className="sm:max-w-md rounded-3xl p-0 overflow-hidden border-0 shadow-2xl"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        {/* Hide the close button — this is a blocking modal */}
        <style>{`[data-state="open"] > button[aria-label="Close"] { display: none; }`}</style>

        <div className="relative bg-gradient-primary px-6 pt-8 pb-12 text-primary-foreground">
          <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(at_top_right,white_0px,transparent_50%)]" />
          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md">
                <Wallet className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-widest opacity-80">Welcome</p>
                <h2 className="font-display text-2xl font-bold leading-tight">
                  Hi {user?.name?.split(" ")[0] ?? "there"} 👋
                </h2>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-primary-foreground/90">
              Let's get started. Tell Finware your monthly income so we can personalize your dashboard
              and help you stay on track.
            </p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="-mt-6 space-y-5 rounded-t-3xl bg-background px-6 pb-6 pt-6">
          <div className="space-y-2">
            <Label htmlFor="ob-income" className="text-sm font-medium">
              Monthly income (₹ INR) <span className="text-destructive">*</span>
            </Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-medium text-muted-foreground">
                ₹
              </span>
              <Input
                id="ob-income"
                type="number"
                step="0.01"
                inputMode="decimal"
                placeholder="50,000"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                required
                autoFocus
                className="h-12 rounded-xl pl-8 text-base"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ob-budget" className="text-sm font-medium">
              Monthly spending budget <span className="text-xs text-muted-foreground">(optional)</span>
            </Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-medium text-muted-foreground">
                ₹
              </span>
              <Input
                id="ob-budget"
                type="number"
                step="0.01"
                inputMode="decimal"
                placeholder="Defaults to 50% of income"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="h-12 rounded-xl pl-8 text-base"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm font-medium text-destructive">{error}</p>
          )}

          <div className="flex items-start gap-2 rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs text-muted-foreground">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <p>
              You can change these anytime in <span className="font-medium text-foreground">Settings</span>.
              Stored securely in your account.
            </p>
          </div>

          <Button
            type="submit"
            disabled={saving}
            className="h-12 w-full rounded-xl bg-gradient-primary text-base font-semibold shadow-elegant hover:opacity-95"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add Monthly Income"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
