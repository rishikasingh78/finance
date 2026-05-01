// Service for fetching real-time exchange rates.
// Uses open.er-api.com (free, no key required). Base currency: INR.

export interface RatesResponse {
  base: string;
  rates: Record<string, number>;
  fetchedAt: number;
}

const CACHE_KEY = "pf-fx-cache-v1";
const CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours

export const fetchExchangeRates = async (base = "INR"): Promise<RatesResponse> => {
  // Try cache first
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const cached: RatesResponse = JSON.parse(raw);
      if (
        cached.base === base &&
        Date.now() - cached.fetchedAt < CACHE_TTL_MS &&
        cached.rates &&
        Object.keys(cached.rates).length > 0
      ) {
        return cached;
      }
    }
  } catch {
    /* ignore */
  }

  const res = await fetch(`https://open.er-api.com/v6/latest/${base}`);
  if (!res.ok) throw new Error(`Failed to fetch exchange rates (${res.status})`);
  const data = await res.json();
  if (data.result !== "success" || !data.rates) {
    throw new Error("Invalid exchange rate response");
  }

  const payload: RatesResponse = {
    base,
    rates: data.rates,
    fetchedAt: Date.now(),
  };

  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    /* ignore quota errors */
  }

  return payload;
};

export const clearRatesCache = () => {
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch {
    /* ignore */
  }
};
