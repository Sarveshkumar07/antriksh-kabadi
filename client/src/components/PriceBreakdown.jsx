import { inr } from '../utils/money.js';

export default function PriceBreakdown({ totals, couponCode }) {
  return (
    <dl className="breakdown">
      <div><dt>Total MRP</dt><dd>{inr(totals.totalMRP)}</dd></div>
      <div className="save"><dt>Discount on MRP</dt><dd>− {inr(totals.productDiscount)}</dd></div>
      <div className="save">
        <dt>Coupon discount{couponCode ? ` (${couponCode})` : ''}</dt>
        <dd>{totals.couponDiscount ? `− ${inr(totals.couponDiscount)}` : inr(0)}</dd>
      </div>
      <div><dt>Delivery fee</dt><dd>{totals.delivery ? inr(totals.delivery) : 'Free'}</dd></div>
      <div className="total"><dt>Amount payable</dt><dd>{inr(totals.payable)}</dd></div>
    </dl>
  );
}
