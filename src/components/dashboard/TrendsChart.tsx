import { memo, useMemo } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCompact } from "@/lib/format";
import { useCurrency } from "@/context/CurrencyContext";

interface Props {
  /** Amounts are in base currency (INR). */
  data: { month: string; amount: number }[];
}

export const TrendsChart = memo(({ data }: Props) => {
  const { convert, format: fmt, currency } = useCurrency();

  const converted = useMemo(
    () =>
      data.map((d) => ({
        month: d.month,
        amount: Math.round(convert(d.amount) * 100) / 100,
        base: d.amount,
      })),
    [data, convert]
  );

  return (
    <div className="glass-card rounded-2xl p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="font-display text-lg font-semibold">Monthly spending</h3>
          <p className="text-sm text-muted-foreground">Last 6 months · {currency.code}</p>
        </div>
      </div>
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={converted} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={1} />
                <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis
              stroke="hsl(var(--muted-foreground))"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${currency.symbol}${formatCompact(v)}`}
            />
            <Tooltip
              cursor={{ fill: "hsl(var(--muted) / 0.5)" }}
              contentStyle={{
                background: "hsl(var(--popover))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "12px",
                fontSize: "13px",
              }}
              formatter={(_value: number, _name, item) => {
                const base = (item?.payload as { base?: number })?.base ?? 0;
                return [fmt(base), "Spent"];
              }}
            />
            <Bar dataKey="amount" fill="url(#barGradient)" radius={[8, 8, 0, 0]} maxBarSize={60} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
});
TrendsChart.displayName = "TrendsChart";
