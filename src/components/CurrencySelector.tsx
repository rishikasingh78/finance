import { Check, ChevronsUpDown, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CURRENCIES, useCurrency } from "@/context/CurrencyContext";
import { cn } from "@/lib/utils";

interface Props {
  className?: string;
  align?: "start" | "center" | "end";
}

export const CurrencySelector = ({ className, align = "end" }: Props) => {
  const { currency, setCurrency, loading, error, refresh, lastUpdated } = useCurrency();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn("h-10 gap-2 rounded-xl px-3 font-medium", className)}
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          ) : (
            <span className="font-mono text-base leading-none">{currency.symbol}</span>
          )}
          <span className="text-sm">{currency.code}</span>
          <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="w-60 rounded-xl">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Display currency</span>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              refresh();
            }}
            className="inline-flex items-center gap-1 text-xs font-normal text-muted-foreground hover:text-foreground"
            disabled={loading}
          >
            <RefreshCw className={cn("h-3 w-3", loading && "animate-spin")} />
            Refresh
          </button>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="max-h-72 overflow-y-auto">
          {CURRENCIES.map((c) => (
            <DropdownMenuItem
              key={c.code}
              onSelect={() => setCurrency(c.code)}
              className="flex cursor-pointer items-center gap-3 rounded-lg"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-muted font-mono text-sm">
                {c.symbol}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium leading-tight">{c.code}</p>
                <p className="truncate text-xs text-muted-foreground">{c.label}</p>
              </div>
              {currency.code === c.code && <Check className="h-4 w-4 text-primary" />}
            </DropdownMenuItem>
          ))}
        </div>
        <DropdownMenuSeparator />
        <div className="px-2 pb-2 pt-1 text-[11px] leading-snug text-muted-foreground">
          {error ? (
            <span className="text-destructive">{error}</span>
          ) : lastUpdated ? (
            <>Rates updated {new Date(lastUpdated).toLocaleString()}. Base: INR.</>
          ) : (
            <>Loading live exchange rates…</>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
