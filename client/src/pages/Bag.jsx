import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store/StoreContext.jsx';
import ProductArt from '../components/ProductArt.jsx';
import PriceBreakdown from '../components/PriceBreakdown.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { MAX_QTY, FREE_DELIVERY_ABOVE } from '../utils/pricing.js';
import { inr } from '../utils/money.js';

export default function Bag() {
  const { ready, state, lines, totals, coupon, dispatch, removeLine, moveToWishlist, removeCoupon } = useStore();
  const navigate = useNavigate();

  if (!ready && state.items.length) return <p className="count">Loading your bag…</p>;

  if (lines.length === 0) {
    return (
      <EmptyState title="Your bag is empty" text="Nothing here yet. The good stuff is one tap away.">
        <Link className="btn" to="/">Back to shopping</Link>
      </EmptyState>
    );
  }

  const pct = Math.min(100, Math.round((totals.subtotal / (FREE_DELIVERY_ABOVE + 1)) * 100));

  return (
    <>
      <h1 className="page-title">Your bag <span className="muted">({totals.count})</span></h1>
      <div className="two-col">
        <section aria-label="Items in your bag">
          <div className="ship-meter">
            {totals.toFreeDelivery > 0 ? (
              <p>Add <strong>{inr(totals.toFreeDelivery)}</strong> more for free delivery</p>
            ) : (
              <p>You've unlocked <strong>free delivery</strong>.</p>
            )}
            <div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Progress to free delivery">
              <span style={{ width: `${pct}%` }} />
            </div>
          </div>

          <ul className="lines">
            {lines.map((l) => (
              <li key={l.key} className="line">
                <div className="line-img"><ProductArt art={l.product.art} colors={l.product.colors} title="" /></div>
                <div className="line-main">
                  <p className="brand">{l.product.brand}</p>
                  <h2 className="line-name">{l.product.name}</h2>
                  <div className="field inline">
                    <label htmlFor={`v-${l.key}`}>{l.product.variantLabel}</label>
                    <select id={`v-${l.key}`} value={l.variant} onChange={(e) => dispatch({ type: 'variant', key: l.key, variant: e.target.value })}>
                      {l.product.variants.map((v) => <option key={v}>{v}</option>)}
                    </select>
                  </div>
                  <p className="price-row">
                    <strong className="price">{inr(l.product.price * l.qty)}</strong>
                    <s className="mrp">{inr(l.product.mrp * l.qty)}</s>
                    {l.qty > 1 && <span className="muted">{inr(l.product.price)} each</span>}
                  </p>
                  <div className="line-actions">
                    <div className="stepper" role="group" aria-label={`Quantity for ${l.product.name}`}>
                      <button aria-label="Decrease quantity" disabled={l.qty <= 1} onClick={() => dispatch({ type: 'qty', key: l.key, qty: l.qty - 1 })}>−</button>
                      <output aria-live="polite">{l.qty}</output>
                      <button aria-label="Increase quantity" disabled={l.qty >= MAX_QTY} onClick={() => dispatch({ type: 'qty', key: l.key, qty: l.qty + 1 })}>+</button>
                    </div>
                    <button className="link" onClick={() => moveToWishlist(l.key)}>Move to wishlist</button>
                    <button className="link danger" onClick={() => removeLine(l.key)}>Remove</button>
                  </div>
                  {l.qty >= MAX_QTY && <p className="hint">Max {MAX_QTY} per item.</p>}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <aside className="panel" aria-label="Price details">
          {coupon ? (
            <div className="coupon-on">
              <div>
                <strong>{coupon.code}</strong> applied
                <p className="muted">You get {inr(totals.couponDiscount)} off</p>
              </div>
              <button className="link danger" onClick={removeCoupon}>Remove</button>
            </div>
          ) : (
            <Link to="/coupons" className="coupon-row">
              <span>Apply a coupon</span>
              <span aria-hidden="true">›</span>
            </Link>
          )}
          {coupon && <Link to="/coupons" className="link small">Try a different coupon</Link>}

          <h2 className="panel-title">Price details</h2>
          <PriceBreakdown totals={totals} couponCode={coupon?.code} />
          <p className="saving-banner">You're saving {inr(totals.savings)} on this order</p>
          <button className="btn btn-block btn-lg" onClick={() => navigate('/checkout')}>Checkout · {inr(totals.payable)}</button>
          <Link to="/" className="link small center">Keep shopping</Link>
        </aside>
      </div>
    </>
  );
}
