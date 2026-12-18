import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store/StoreContext.jsx';
import { couponValue, fmtDate, validateCoupon } from '../utils/pricing.js';
import { inr } from '../utils/money.js';

function CouponCard({ c, check, best, applied, saves, onApply, onCopy }) {
  const ok = check.ok;
  return (
    <li className={`coupon ${ok ? '' : 'locked'}`}>
      <div className="coupon-top">
        <div>
          {best && <span className="badge">Best offer</span>}
          <h3 className="coupon-title">{c.title}</h3>
        </div>
        <button className="code" onClick={() => onCopy(c.code)} aria-label={`Copy code ${c.code}`}>{c.code}</button>
      </div>
      <p>{c.description}</p>
      <p className="muted">Min order {inr(c.minOrder)} · Valid till {fmtDate(`${c.expiry}T00:00:00`)}</p>
      {ok ? (
        <p className="unlock ok">You save {inr(saves)} with this</p>
      ) : (
        <p className="unlock">{check.reason}</p>
      )}
      <details className="terms">
        <summary>Terms</summary>
        <ul>{c.terms.map((t) => <li key={t}>{t}</li>)}</ul>
      </details>
      <button className="btn" disabled={!ok || applied} onClick={() => onApply(c.code)}>
        {applied ? 'Applied' : ok ? 'Apply coupon' : 'Not available'}
      </button>
    </li>
  );
}

export default function Coupons() {
  const { ready, catalog, totals, coupon, applyCoupon, toast } = useStore();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const subtotal = totals.subtotal;
  const rows = useMemo(
    () => catalog.coupons.map((c) => ({ c, check: validateCoupon(c, subtotal), saves: couponValue(c, subtotal) })),
    [catalog.coupons, subtotal]
  );
  const available = rows.filter((r) => r.check.ok).sort((a, b) => b.saves - a.saves);
  const unavailable = rows.filter((r) => !r.check.ok);
  const bestCode = available[0]?.c.code;

  const apply = (value) => {
    const res = applyCoupon(value);
    if (!res.ok) return setError(res.error);
    setError('');
    toast(`${res.coupon.code} applied. Totals updated.`);
    navigate('/bag');
  };

  const copy = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      toast(`Copied ${value}`);
    } catch {
      toast(`Couldn't copy. The code is ${value}.`);
    }
  };

  return (
    <>
      <Link to="/bag" className="link small">‹ Back to bag</Link>
      <h1 className="page-title">Coupons</h1>
      <p className="muted">Bag value right now: {inr(subtotal)}. One coupon at a time{coupon ? `, and ${coupon.code} is on.` : '.'}</p>

      <form className="code-form" onSubmit={(e) => { e.preventDefault(); apply(code); }} noValidate>
        <div className="field grow">
          <label htmlFor="code">Have a code?</label>
          <input id="code" value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(''); }} placeholder="Type it here" autoComplete="off" aria-invalid={Boolean(error)} aria-describedby={error ? 'code-err' : undefined} />
        </div>
        <button className="btn" type="submit">Apply</button>
        {error && <p id="code-err" className="error" role="alert">{error}</p>}
      </form>

      {!ready ? <p className="count">Loading coupons…</p> : (
        <>
          <h2 className="section-title">Available ({available.length})</h2>
          {available.length === 0 && <p className="muted">Nothing unlocked yet. The locked ones below show what to add.</p>}
          <ul className="coupon-list">
            {available.map(({ c, check, saves }) => (
              <CouponCard key={c.code} c={c} check={check} saves={saves} best={c.code === bestCode} applied={coupon?.code === c.code} onApply={apply} onCopy={copy} />
            ))}
          </ul>
          <h2 className="section-title">Unavailable ({unavailable.length})</h2>
          <ul className="coupon-list">
            {unavailable.map(({ c, check, saves }) => (
              <CouponCard key={c.code} c={c} check={check} saves={saves} onApply={apply} onCopy={copy} />
            ))}
          </ul>
        </>
      )}
    </>
  );
}
