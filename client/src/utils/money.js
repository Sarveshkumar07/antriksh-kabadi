const fmt = new Intl.NumberFormat('en-IN');

// Whole rupees, Indian grouping: 1299 -> ₹1,299, 12499 -> ₹12,499, 125000 -> ₹1,25,000
export const inr = (n) => `₹${fmt.format(Math.round(n))}`;

export const discountPct = (price, mrp) => Math.round(((mrp - price) / mrp) * 100);
