import { memo } from "react";
import { type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  trend?: { value: number; positive?: boolean };
  accent?: "primary" | "secondary" | "warning" | "destructive";
}

const accentMap = {
  primary: "from-primary/20 to-primary/5 text-primary",
  secondary: "from-secondary/20 to-secondary/5 text-secondary",
  warning: "from-warning/20 to-warning/5 text-warning",
  destructive: "from-destructive/20 to-destructive/5 text-destructive",
};

export const StatCard = memo(({ label, value, hint, icon: Icon, trend, accent = "primary" }: StatCardProps) => {
  return (
    <div className="glass-card relative overflow-hidden rounded-2xl p-6 transition-all hover:shadow-elegant">
      <div className={cn("absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br opacity-60 blur-2xl", accentMap[accent])} />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 font-display text-3xl font-bold tracking-tight">{value}</p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        <div className={cn("flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br", accentMap[accent])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      {trend && (
        <div className="relative mt-4 flex items-center gap-2">
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-xs font-semibold",
              trend.positive ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"
            )}
          >
            {trend.positive ? "+" : ""}
            {trend.value.toFixed(1)}%
          </span>
          <span className="text-xs text-muted-foreground">vs. last month</span>
        </div>
      )}
    </div>
  );
});
StatCard.displayName = "StatCard";
