export const TAX_RATE = 0.18;
export const DELIVERY_FEE = 50;
export const FREE_DELIVERY_ABOVE = 299;

const whole = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** ₹30, or ₹30.50 when there are paise. */
export const rupees = (value: number) => `₹${Number.isInteger(value) ? whole.format(value) : exact.format(value)}`;

/** The same sum the server does (lib/pricing.js there), in paise so nothing drifts. */
export function priceOrder(lines: { price: number; units: number }[]) {
  const subtotal = lines.reduce((sum, line) => sum + Math.round(line.price * 100) * line.units, 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const deliveryFee = subtotal === 0 || subtotal > FREE_DELIVERY_ABOVE * 100 ? 0 : DELIVERY_FEE * 100;
  return { subtotal: subtotal / 100, tax: tax / 100, deliveryFee: deliveryFee / 100, total: (subtotal + tax + deliveryFee) / 100 };
}
