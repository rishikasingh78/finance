import { memo, useMemo } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useCurrency } from "@/context/CurrencyContext";

interface Props {
  /** Values are in base currency (INR). */
  data: { name: string; value: number; color: string }[];
}

export const CategoryChart = memo(({ data }: Props) => {
  const { convert, format: fmt } = useCurrency();

  const converted = useMemo(
    () => data.map((d) => ({ ...d, value: Math.round(convert(d.value) * 100) / 100, base: d.value })),
    [data, convert]
  );

  const total = converted.reduce((s, d) => s + d.value, 0);
  const totalBase = data.reduce((s, d) => s + d.value, 0);

  return (
    <div className="glass-card rounded-2xl p-6">
      <div className="mb-5">
        <h3 className="font-display text-lg font-semibold">By category</h3>
        <p className="text-sm text-muted-foreground">This month</p>
      </div>

      {converted.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
          No spending yet this month.
        </div>
      ) : (
        <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[1fr_1.2fr]">
          <div className="relative h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={converted}
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  {converted.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "12px",
                    fontSize: "13px",
                  }}
                  formatter={(_value: number, _name, item) => {
                    const base = (item?.payload as { base?: number })?.base ?? 0;
                    return fmt(base);
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="font-display text-xl font-bold">{fmt(totalBase)}</p>
            </div>
          </div>

          <div className="space-y-2">
            {converted.map((d) => {
              const pct = total > 0 ? (d.value / total) * 100 : 0;
              return (
                <div key={d.name} className="flex items-center gap-3">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: d.color }} />
                  <span className="flex-1 text-sm font-medium">{d.name}</span>
                  <span className="text-sm font-mono text-muted-foreground">{pct.toFixed(0)}%</span>
                  <span className="w-24 text-right text-sm font-mono">{fmt(d.base)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
});
CategoryChart.displayName = "CategoryChart";
