const priceFormatter = new Intl.NumberFormat("en-BD", {
  maximumFractionDigits: 0,
});

/** Format a marketplace price for display, e.g. 30000 -> "BDT 30,000". Display only. */
export function formatPrice(value: number, currency = "BDT"): string {
  return `${currency} ${priceFormatter.format(value)}`;
}
