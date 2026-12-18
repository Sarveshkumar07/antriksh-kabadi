# Antriksh Kabadi

A five-screen shopping flow for a make-believe store that sells salvaged space junk: product listing, bag, coupons, checkout and order success. I built it for the Quickeee engineering assignment.

Live link: _add your Vercel link here_

## Stack

| Layer | Choice |
| --- | --- |
| UI | React 18 + Vite, React Router 6 |
| State | `useReducer` + Context, saved to `localStorage` |
| Styling | Plain CSS with variables, no UI kit |
| Mock API | Optional Express server in `server/` that serves the same JSON the client already bundles |

There is no database and no real payment. The brief said "no backend, mock it", so I kept MongoDB out on purpose. The frontend works completely on its own.

## Run it

You only need the frontend:

```bash
cd client
npm install
npm run dev
```

It opens at http://localhost:5173.

If you also want the mock API:

```bash
cd server
npm install
npm start
```

Then create `client/.env` with `VITE_API_URL=http://localhost:5000/api`. If the server is off, the app quietly uses its bundled data.

To check the production build: `cd client && npm run build`.

## Project layout

```
client/src
  api/          mock fetch layer (bundled JSON, optional Express)
  components/   Header, ProductCard, VariantSheet, PriceBreakdown, ...
  pages/        Listing, Bag, Coupons, Checkout, Success
  store/        reducer + context (bag, coupon, wishlist, order)
  utils/        money (₹ Indian format), pricing rules, payment validators
  data/         products.json, coupons.json
server/         small Express mock API
```

All the money rules live in `utils/pricing.js`. Every screen reads the same `totals` object from the store, so the numbers can't differ between screens.

## Rules I followed

- Delivery is free above ₹999, otherwise ₹49. I check this on the item total before the coupon, so applying a coupon never changes the delivery fee.
- One coupon at a time, flat or percentage (with a cap). Coupons that don't apply show why, like "Add ₹240 more to unlock" or "Expired on 30 Nov 2026". If the bag changes and the coupon no longer qualifies, it is removed and a message says so.
- Cash on delivery only works when the amount payable is under ₹5,000.
- Maximum 10 of one item. If you change a variant to one that is already in the bag, the two lines merge.
- The bag, coupon, wishlist, last payment method and last order stay after a refresh.
- "Continue shopping" on the success screen empties the bag.

## Test data

| What | Value |
| --- | --- |
| Valid UPI ID | `anything@okhdfcbank` |
| UPI failure | `fail@upi` |
| Visa | `4111 1111 1111 1111` |
| Mastercard | `5555 5555 5555 4444` |
| RuPay | `6521 1234 5678 9012` |
| Card expiry / CVV | any future `MM/YY` / any 3 digits |
| Card failure | CVV `000` |
| Saved card | tick "Use saved card" and enter any CVV |
| Coupons | `WELCOME200`, `ORBIT10`, `SAVE15`, `LAUNCHPAD`, `FLAT500`, `OLDMOON` (expired) |

## Accessibility

Every input has a label, focus is clearly visible, tap targets are at least 44px, toasts and counts are announced to screen readers, the variant dialog closes with Esc, there is a skip link, and animations are reduced if the device asks for it.

