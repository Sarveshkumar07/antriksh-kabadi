import { Navigate, useNavigate } from 'react-router-dom';
import { useStore } from '../store/StoreContext.jsx';
import ProductArt from '../components/ProductArt.jsx';
import { inr } from '../utils/money.js';
import { fmtDate } from '../utils/pricing.js';
import { STORE_NAME } from '../config.js';

export default function Success() {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const o = state.order;
  if (!o) return <Navigate to="/" replace />;

  const placed = new Date(o.placedAt);
  const when = `${fmtDate(placed)}, ${placed.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;

  const downloadReceipt = () => {
    const rows = o.items.map((i) => `${i.name} (${i.variant}) x${i.qty}  ${inr(i.price * i.qty)}`);
    const text = [
      `${STORE_NAME} - Receipt`, `Order ID: ${o.id}`, `Date: ${when}`, '',
      ...rows, '',
      `Total MRP: ${inr(o.totals.totalMRP)}`,
      `Discount on MRP: -${inr(o.totals.productDiscount)}`,
      `Coupon${o.couponCode ? ` (${o.couponCode})` : ''}: -${inr(o.totals.couponDiscount)}`,
      `Delivery: ${o.totals.delivery ? inr(o.totals.delivery) : 'Free'}`,
      `Amount paid: ${inr(o.amount)}`, `Method: ${o.method}`, '',
      `Deliver to: ${o.address.name}, ${o.address.line}, ${o.address.city} ${o.address.pin}`,
      `Estimated delivery: ${fmtDate(o.eta)}`,
    ].join('\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `${o.id}-receipt.txt` });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="success" aria-labelledby="done">
      <div className="tick" aria-hidden="true">
        <svg viewBox="0 0 80 80" width="96" height="96">
          <circle className="tick-ring" cx="40" cy="40" r="34" fill="#BFF0D4" stroke="#10131F" strokeWidth="4" />
          <path className="tick-mark" d="M24 41l11 11 21-24" fill="none" stroke="#10131F" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h1 id="done" className="page-title" tabIndex={-1}>Order placed. It's on its way.</h1>
      <p className="muted">Estimated delivery by {fmtDate(o.eta)}, {o.slot.split(', ')[1]}.</p>

      <dl className="receipt">
        <div><dt>Order ID</dt><dd>{o.id}</dd></div>
        <div><dt>Amount paid</dt><dd>{inr(o.amount)}</dd></div>
        <div><dt>Payment method</dt><dd>{o.method}</dd></div>
        <div><dt>Placed on</dt><dd>{when}</dd></div>
        <div><dt>Delivering to</dt><dd>{o.address.name}, {o.address.line}, {o.address.city} {o.address.pin}</dd></div>
      </dl>

      <h2 className="section-title">What's in the box</h2>
      <ul className="lines compact">
        {o.items.map((i) => (
          <li key={`${i.name}${i.variant}`} className="line">
            <div className="line-img sm"><ProductArt art={i.art} colors={i.colors} title="" /></div>
            <div className="line-main">
              <p className="brand">{i.brand}</p>
              <p className="line-name">{i.name}</p>
              <p className="muted">{i.variant} · Qty {i.qty}</p>
            </div>
            <strong>{inr(i.price * i.qty)}</strong>
          </li>
        ))}
      </ul>

      <div className="row-btns">
        <button className="btn" onClick={() => { dispatch({ type: 'finish' }); navigate('/', { replace: true }); }}>Continue shopping</button>
        <button className="btn btn-ghost" onClick={downloadReceipt}>Download receipt</button>
      </div>
    </section>
  );
}
