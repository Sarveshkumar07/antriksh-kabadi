# Thought process

## Design direction
The brief said to build something that doesn't look like every other store, so I picked a funny but specific idea: a kabadiwala who sells salvage from space. The name "Antriksh Kabadi" is that joke in two words.

The look comes from cargo tags and shipping paperwork. I used thick black outlines, hard offset shadows, flat blue and orange on a cool grey background. Headings use Bricolage Grotesque and body text uses Instrument Sans. The product cards are the one loud part: each is a little drawn object with a tilted discount sticker. I kept everything else quiet so prices and totals are easy to read.

I drew the products as SVGs instead of using stock photos. That keeps the store looking consistent, loads instantly, and an image link can never break.

## Decisions I made
- **One place for money maths.** `computeTotals` and `validateCoupon` in `utils/pricing.js` feed every screen. This was the main thing I wanted right, since the brief says totals must add up everywhere.
- **Coupons are re-checked, not trusted.** If you apply a coupon and then remove an item so the bag falls below the minimum, the coupon is removed and a message explains why.
- **Delivery ignores the coupon.** If the coupon counted, applying it could suddenly add a ₹49 fee, which would feel wrong.
- **One Pay button, in the order summary.** It shows the exact amount and sits in the side panel on desktop and a fixed bar on mobile.
- **Double taps are blocked twice.** The button is disabled while processing, and I also use a ref lock, because state updates are not instant.
- **Express is optional.** The brief said no backend, so the data is bundled in the client. The Express server is there as a bonus, and the app falls back to the bundled data if it is not running.

## Trade-offs
- I have not written automated tests. The pricing and payment helpers are plain functions, so they are the first thing I would test.
- The saved address and saved card are fixed mock data and are not stored.
- The receipt is a text file, not a PDF.
- Variants do not change the price.

## With more time
- Unit tests for pricing and card validation, and an end-to-end test of the whole flow.
- A PDF receipt, delivery slots based on real dates, and editing of saved addresses.
- Swipeable product images and a proper focus trap in the variant sheet.