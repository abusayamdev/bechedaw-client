const priceFormatter = new Intl.NumberFormat("en-BD", {
  maximumFractionDigits: 0,
});

/**
 * Format a price for display: 30000 -> "৳ 30,000" for BDT (the common
 * local shorthand used across listing cards). Display only.
 */
export function formatPrice(value: number, currency = "BDT"): string {
  const symbol = currency === "BDT" ? "৳" : currency;
  return `${symbol} ${priceFormatter.format(value)}`;
}
