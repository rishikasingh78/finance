import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { fetchExchangeRates, clearRatesCache, type RatesResponse } from "@/services/exchangeRates";

export const BASE_CURRENCY = "INR";

export interface CurrencyOption {
  code: string;
  symbol: string;
  label: string;
}

// Curated list shown in the selector. Rates for any other code in API are still available via convert().
export const CURRENCIES: CurrencyOption[] = [
  { code: "INR", symbol: "₹", label: "Indian Rupee" },
  { code: "USD", symbol: "$", label: "US Dollar" },
  { code: "EUR", symbol: "€", label: "Euro" },
  { code: "GBP", symbol: "£", label: "British Pound" },
  { code: "JPY", symbol: "¥", label: "Japanese Yen" },
  { code: "AUD", symbol: "A$", label: "Australian Dollar" },
  { code: "CAD", symbol: "C$", label: "Canadian Dollar" },
  { code: "AED", symbol: "د.إ", label: "UAE Dirham" },
  { code: "SGD", symbol: "S$", label: "Singapore Dollar" },
  { code: "CHF", symbol: "Fr", label: "Swiss Franc" },
];

export const getCurrency = (code: string): CurrencyOption =>
  CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];

interface CurrencyCtx {
  currency: CurrencyOption;
  setCurrency: (code: string) => void;
  rates: Record<string, number>;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  /** Convert an amount from BASE_CURRENCY (INR) into the currently selected currency. */
  convert: (amountInBase: number) => number;
  /** Format an amount (in base currency) using the active currency. */
  format: (amountInBase: number) => string;
  lastUpdated: number | null;
}

const CurrencyContext = createContext<CurrencyCtx | null>(null);
const SELECTED_KEY = "pf-currency-selected";

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
  const [code, setCode] = useState<string>(() => {
    try {
      return localStorage.getItem(SELECTED_KEY) || BASE_CURRENCY;
    } catch {
      return BASE_CURRENCY;
    }
  });
  const [rates, setRates] = useState<Record<string, number>>({ [BASE_CURRENCY]: 1 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);

  const load = useCallback(async (force = false) => {
    setLoading(true);
    setError(null);
    try {
      if (force) clearRatesCache();
      const data: RatesResponse = await fetchExchangeRates(BASE_CURRENCY);
      setRates(data.rates);
      setLastUpdated(data.fetchedAt);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load exchange rates");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const setCurrency = useCallback((c: string) => {
    setCode(c);
    try {
      localStorage.setItem(SELECTED_KEY, c);
    } catch {
      /* ignore */
    }
  }, []);

  const currency = useMemo(() => getCurrency(code), [code]);

  const convert = useCallback(
    (amountInBase: number) => {
      const rate = rates[currency.code];
      if (!rate || !isFinite(rate)) return amountInBase;
      return amountInBase * rate;
    },
    [rates, currency.code]
  );

  const format = useCallback(
    (amountInBase: number) => {
      const value = convert(amountInBase);
      try {
        return new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: currency.code,
          maximumFractionDigits: value % 1 === 0 ? 0 : 2,
        }).format(value);
      } catch {
        // Fallback for unusual codes
        return `${currency.symbol}${value.toFixed(2)}`;
      }
    },
    [convert, currency]
  );

  const value = useMemo(
    () => ({
      currency,
      setCurrency,
      rates,
      loading,
      error,
      refresh: () => load(true),
      convert,
      format,
      lastUpdated,
    }),
    [currency, setCurrency, rates, loading, error, load, convert, format, lastUpdated]
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
};

export const useCurrency = () => {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used within CurrencyProvider");
  return ctx;
};
