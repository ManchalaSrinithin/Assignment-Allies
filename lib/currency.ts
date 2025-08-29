export type Currency = "USD" | "GBP" | "INR"

// Exchange rates (in a real app, these would come from an API)
const EXCHANGE_RATES = {
  USD: { USD: 1, GBP: 0.79, INR: 83.3 },
  GBP: { USD: 1.27, GBP: 1, INR: 105.6 },
  INR: { USD: 0.012, GBP: 0.0095, INR: 1 },
}

export function convertCurrency(amount: number, from: Currency, to: Currency): number {
  if (from === to) return amount
  return amount * EXCHANGE_RATES[from][to]
}

export function formatCurrency(amount: number, currency: Currency): string {
  const formatters = {
    USD: new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }),
    GBP: new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }),
    INR: new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }),
  }
  return formatters[currency].format(amount)
}
