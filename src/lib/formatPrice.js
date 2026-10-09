// Formats a number as Kenyan shillings, e.g. 15000 -> "KSh 15,000"
export function formatPrice(value) {
  const amount = Number(value) || 0;
  return "KSh " + amount.toLocaleString("en-KE");
}