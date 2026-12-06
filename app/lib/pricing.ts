export const DELIVERY_FEE = 250;
export const FREE_DELIVERY_FROM = 15000;

export function formatPrice(value: number) {
  const amount = new Intl.NumberFormat("en-PK", { maximumFractionDigits: 0 }).format(value);
  return `Rs. ${amount}`;
}

export function lineTotal(price: number, quantity = 1) {
  return price * quantity;
}

export function deliveryFeeFor(subtotal: number) {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
}
