export const FREE_DELIVERY_ABOVE = 999;
export const DELIVERY_FEE = 49;
export const COD_LIMIT = 5000; // COD only when payable is under this
export const MAX_QTY = 10;

// How much a coupon takes off a given subtotal (selling price total, before delivery).
export function couponValue(coupon, subtotal) {
  if (!coupon) return 0;
  if (coupon.type === 'flat') return Math.min(coupon.value, subtotal);
  const raw = Math.floor((subtotal * coupon.value) / 100);
  return Math.min(raw, coupon.cap ?? raw, subtotal);
}

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// Returns { ok: true } or { ok: false, reason }
export function validateCoupon(coupon, subtotal, now = new Date()) {
  const end = new Date(`${coupon.expiry}T23:59:59`);
  if (now > end) return { ok: false, reason: `Expired on ${fmtDate(end)}` };
  if (subtotal < coupon.minOrder) {
    const gap = coupon.minOrder - subtotal;
    return { ok: false, reason: `Add ₹${new Intl.NumberFormat('en-IN').format(gap)} more to unlock` };
  }
  return { ok: true };
}

// lines: [{ qty, product: { price, mrp } }]
export function computeTotals(lines, coupon) {
  const totalMRP = lines.reduce((s, l) => s + l.product.mrp * l.qty, 0);
  const subtotal = lines.reduce((s, l) => s + l.product.price * l.qty, 0);
  const productDiscount = totalMRP - subtotal;
  const couponDiscount = couponValue(coupon, subtotal);
  // Delivery depends on the bag value before the coupon, so applying a coupon never changes it.
  const delivery = lines.length === 0 || subtotal > FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
  const payable = subtotal - couponDiscount + delivery;
  const toFreeDelivery = lines.length && subtotal <= FREE_DELIVERY_ABOVE ? FREE_DELIVERY_ABOVE + 1 - subtotal : 0;
  return {
    totalMRP,
    subtotal,
    productDiscount,
    couponDiscount,
    delivery,
    payable,
    savings: productDiscount + couponDiscount,
    toFreeDelivery,
    count: lines.reduce((s, l) => s + l.qty, 0),
  };
}
