import { useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useStore } from '../store/StoreContext.jsx';
import PriceBreakdown from '../components/PriceBreakdown.jsx';
import { COD_LIMIT } from '../utils/pricing.js';
import { inr } from '../utils/money.js';
import {
  cardNumberError, cvvError, detectBrand, expiryError, formatCardNumber, formatExpiry,
  nameError, onlyDigits, phoneError, pinError, upiError,
} from '../utils/payment.js';

const METHODS = [
  { id: 'upi', label: 'UPI' },
  { id: 'card', label: 'Card' },
  { id: 'netbanking', label: 'Net banking' },
  { id: 'cod', label: 'Cash on delivery' },
];
const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm'];
const QUICK_BANKS = ['HDFC Bank', 'SBI', 'ICICI Bank', 'Axis Bank', 'Kotak Bank', 'Bank of Baroda'];
const ALL_BANKS = [...QUICK_BANKS, 'Punjab National Bank', 'Canara Bank', 'Union Bank', 'IDFC First Bank', 'Yes Bank', 'IndusInd Bank', 'Federal Bank', 'Bank of India', 'Indian Bank', 'UCO Bank'].sort();
const SLOTS = ['Tomorrow, 9 AM to 1 PM', 'Tomorrow, 2 PM to 7 PM', 'Day after, 9 AM to 1 PM', 'Day after, 2 PM to 7 PM'];
const SAVED_ADDRESS = { id: 'a1', name: 'Aarav Sharma', phone: '9876543210', line: '12, Boring Road, near the Old Clock Tower', city: 'Patna', pin: '800001' };
const SAVED_CARD = { last4: '4242', brand: 'Visa', name: 'Aarav Sharma' };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function Field({ id, label, error, children, hint }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error && <span className="hint">{hint}</span>}
      {error && <span className="error" id={`${id}-err`} role="alert">{error}</span>}
    </div>
  );
}

export default function Checkout() {
  const { ready, state, lines, totals, coupon, dispatch } = useStore();
  const navigate = useNavigate();
  const lock = useRef(false);

  const [addresses, setAddresses] = useState([SAVED_ADDRESS]);
  const [addrId, setAddrId] = useState(SAVED_ADDRESS.id);
  const [addrMode, setAddrMode] = useState('list'); // list | new
  const [draft, setDraft] = useState({ name: '', phone: '', line: '', city: '', pin: '' });
  const [draftTouched, setDraftTouched] = useState(false);
  const [slot, setSlot] = useState(SLOTS[0]);

  const codAllowed = totals.payable < COD_LIMIT;
  const [method, setMethod] = useState(state.lastMethod === 'cod' && !codAllowed ? 'upi' : state.lastMethod);
  const [upiMode, setUpiMode] = useState('app');
  const [upiApp, setUpiApp] = useState('');
  const [upiId, setUpiId] = useState('');
  const [useSaved, setUseSaved] = useState(false);
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [bank, setBank] = useState('');

  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle'); // idle | processing | failed
  const [failMsg, setFailMsg] = useState('');

  const touch = (k) => setTouched((t) => ({ ...t, [k]: true }));
  const brand = detectBrand(card.number);

  const errors = useMemo(() => ({
    upiId: upiError(upiId),
    number: cardNumberError(card.number),
    expiry: expiryError(card.expiry),
    cvv: cvvError(card.cvv),
    cname: nameError(card.name),
  }), [upiId, card]);

  const draftErrors = {
    name: nameError(draft.name), phone: phoneError(draft.phone), line: draft.line.trim().length < 5 ? 'Enter the full address.' : '',
    city: draft.city.trim() ? '' : 'Enter the city.', pin: pinError(draft.pin),
  };
  const draftValid = Object.values(draftErrors).every((e) => !e);

  let methodValid = false;
  if (method === 'upi') methodValid = upiMode === 'app' ? Boolean(upiApp) : !errors.upiId;
  if (method === 'card') methodValid = useSaved ? !errors.cvv : !errors.number && !errors.expiry && !errors.cvv && !errors.cname;
  if (method === 'netbanking') methodValid = Boolean(bank);
  if (method === 'cod') methodValid = codAllowed;
  const canPay = methodValid && addrMode === 'list' && Boolean(addrId) && status !== 'processing' && lines.length > 0;

  if (ready && lines.length === 0 && status === 'idle') return <Navigate to="/bag" replace />;
  if (!ready) return <p className="count">Loading checkout…</p>;

  const methodLabel = () => {
    if (method === 'upi') return upiMode === 'app' ? `UPI (${upiApp})` : `UPI (${upiId.trim()})`;
    if (method === 'card') return useSaved ? `Visa •••• ${SAVED_CARD.last4}` : `${brand ?? 'Card'} •••• ${onlyDigits(card.number).slice(-4)}`;
    if (method === 'netbanking') return `Net banking (${bank})`;
    return 'Cash on delivery';
  };

  const shouldFail = () =>
    (method === 'upi' && upiMode === 'id' && upiId.trim().toLowerCase() === 'fail@upi') ||
    (method === 'card' && card.cvv === '000') ||
    (method === 'card' && useSaved && card.cvv === '000');

  async function pay() {
    if (!canPay || lock.current) return; // lock blocks double taps even before React re-renders
    lock.current = true;
    setStatus('processing');
    setFailMsg('');
    await wait(2200);
    if (shouldFail()) {
      setStatus('failed');
      setFailMsg(method === 'card' ? 'Your bank declined this card. Try another card or a different method.' : 'The UPI payment failed. No money was taken. Retry or pick another method.');
      lock.current = false;
      return;
    }
    const address = addresses.find((a) => a.id === addrId);
    const placedAt = new Date();
    const eta = new Date(placedAt.getTime() + (slot.startsWith('Tomorrow') ? 1 : 2) * 86400000);
    dispatch({ type: 'method', method });
    dispatch({
      type: 'order',
      order: {
        id: `OK-${Date.now().toString(36).toUpperCase()}`,
        placedAt: placedAt.toISOString(),
        eta: eta.toISOString(),
        amount: totals.payable,
        method: methodLabel(),
        slot,
        address,
        couponCode: coupon?.code ?? null,
        totals,
        items: lines.map((l) => ({ name: l.product.name, brand: l.product.brand, variant: l.variant, qty: l.qty, price: l.product.price, art: l.product.art, colors: l.product.colors })),
      },
    });
    lock.current = false;
    navigate('/success', { replace: true });
  }

  const saveAddress = (e) => {
    e.preventDefault();
    setDraftTouched(true);
    if (!draftValid) return;
    const a = { id: `a${Date.now()}`, ...draft, name: draft.name.trim(), line: draft.line.trim(), city: draft.city.trim() };
    setAddresses((list) => [...list, a]);
    setAddrId(a.id);
    setAddrMode('list');
    setDraft({ name: '', phone: '', line: '', city: '', pin: '' });
    setDraftTouched(false);
  };
  const dErr = (k) => (draftTouched ? draftErrors[k] : '');
  const showErr = (k) => (touched[k] ? errors[k] : '');

  return (
    <>
      <h1 className="page-title">Checkout</h1>
      <p className="secure">Payments here are a demo. Nothing is charged and no card details are stored.</p>
      <div className="two-col">
        <div className="stack">
          <section className="box" aria-labelledby="h-addr">
            <h2 id="h-addr" className="box-title">Delivery address</h2>
            {addrMode === 'list' ? (
              <>
                <div role="radiogroup" aria-labelledby="h-addr" className="opts">
                  {addresses.map((a) => (
                    <label key={a.id} className="opt">
                      <input type="radio" name="addr" checked={addrId === a.id} onChange={() => setAddrId(a.id)} />
                      <span><strong>{a.name}</strong> · {a.phone}<br />{a.line}, {a.city} {a.pin}</span>
                    </label>
                  ))}
                </div>
                <button className="link" onClick={() => setAddrMode('new')}>Add a new address</button>
              </>
            ) : (
              <form onSubmit={saveAddress} noValidate className="form-grid">
                <Field id="a-name" label="Full name" error={dErr('name')}><input id="a-name" autoComplete="name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} aria-invalid={Boolean(dErr('name'))} /></Field>
                <Field id="a-phone" label="Mobile number" error={dErr('phone')}><input id="a-phone" inputMode="numeric" autoComplete="tel-national" maxLength={10} value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: onlyDigits(e.target.value) })} aria-invalid={Boolean(dErr('phone'))} /></Field>
                <Field id="a-line" label="Address" error={dErr('line')}><input id="a-line" autoComplete="street-address" value={draft.line} onChange={(e) => setDraft({ ...draft, line: e.target.value })} aria-invalid={Boolean(dErr('line'))} /></Field>
                <Field id="a-city" label="City" error={dErr('city')}><input id="a-city" autoComplete="address-level2" value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} aria-invalid={Boolean(dErr('city'))} /></Field>
                <Field id="a-pin" label="PIN code" error={dErr('pin')}><input id="a-pin" inputMode="numeric" autoComplete="postal-code" maxLength={6} value={draft.pin} onChange={(e) => setDraft({ ...draft, pin: onlyDigits(e.target.value) })} aria-invalid={Boolean(dErr('pin'))} /></Field>
                <div className="row-btns">
                  <button className="btn" type="submit">Deliver here</button>
                  <button className="btn btn-ghost" type="button" onClick={() => setAddrMode('list')}>Cancel</button>
                </div>
              </form>
            )}
          </section>

          <section className="box" aria-labelledby="h-slot">
            <h2 id="h-slot" className="box-title">Delivery slot</h2>
            <div role="radiogroup" aria-labelledby="h-slot" className="chips">
              {SLOTS.map((s) => (
                <label key={s} className="chip"><input type="radio" name="slot" checked={slot === s} onChange={() => setSlot(s)} /><span>{s}</span></label>
              ))}
            </div>
          </section>

          <section className="box" aria-labelledby="h-pay">
            <h2 id="h-pay" className="box-title">Payment</h2>
            <div className="tabs" role="radiogroup" aria-labelledby="h-pay">
              {METHODS.map((m) => {
                const off = m.id === 'cod' && !codAllowed;
                return (
                  <label key={m.id} className={`tab ${off ? 'off' : ''}`}>
                    <input type="radio" name="method" disabled={off} checked={method === m.id} onChange={() => { setMethod(m.id); setStatus('idle'); }} />
                    <span>{m.label}</span>
                  </label>
                );
              })}
            </div>
            {!codAllowed && <p className="hint">Cash on delivery is only for orders under {inr(COD_LIMIT)}.</p>}

            {method === 'upi' && (
              <div className="method">
                <div className="chips" role="radiogroup" aria-label="UPI app">
                  {UPI_APPS.map((a) => (
                    <label key={a} className="chip"><input type="radio" name="upiapp" checked={upiMode === 'app' && upiApp === a} onChange={() => { setUpiMode('app'); setUpiApp(a); }} /><span>{a}</span></label>
                  ))}
                </div>
                <p className="or">or pay with a UPI ID</p>
                <Field id="upi" label="UPI ID" hint="Example: name@okhdfcbank" error={upiMode === 'id' ? showErr('upiId') : ''}>
                  <input id="upi" autoComplete="off" autoCapitalize="none" value={upiId} onFocus={() => setUpiMode('id')} onBlur={() => touch('upiId')} onChange={(e) => { setUpiMode('id'); setUpiId(e.target.value); }} aria-invalid={Boolean(upiMode === 'id' && showErr('upiId'))} />
                </Field>
              </div>
            )}

            {method === 'card' && (
              <div className="method">
                <label className="opt">
                  <input type="checkbox" checked={useSaved} onChange={(e) => setUseSaved(e.target.checked)} />
                  <span>Use saved card: {SAVED_CARD.brand} •••• {SAVED_CARD.last4}</span>
                </label>
                <div className="form-grid">
                  {!useSaved && (
                    <>
                      <Field id="c-num" label={`Card number${brand ? ` · ${brand}` : ''}`} error={showErr('number')} hint="Visa, Mastercard or RuPay">
                        <input id="c-num" inputMode="numeric" autoComplete="cc-number" placeholder="1234 5678 9012 3456" value={card.number} onBlur={() => touch('number')} onChange={(e) => setCard({ ...card, number: formatCardNumber(e.target.value) })} aria-invalid={Boolean(showErr('number'))} />
                      </Field>
                      <Field id="c-name" label="Name on card" error={showErr('cname')}>
                        <input id="c-name" autoComplete="cc-name" value={card.name} onBlur={() => touch('cname')} onChange={(e) => setCard({ ...card, name: e.target.value })} aria-invalid={Boolean(showErr('cname'))} />
                      </Field>
                      <Field id="c-exp" label="Expiry (MM/YY)" error={showErr('expiry')}>
                        <input id="c-exp" inputMode="numeric" autoComplete="cc-exp" placeholder="08/29" value={card.expiry} onBlur={() => touch('expiry')} onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })} aria-invalid={Boolean(showErr('expiry'))} />
                      </Field>
                    </>
                  )}
                  <Field id="c-cvv" label="CVV" error={showErr('cvv')}>
                    <input id="c-cvv" type="password" inputMode="numeric" autoComplete="cc-csc" maxLength={3} value={card.cvv} onBlur={() => touch('cvv')} onChange={(e) => setCard({ ...card, cvv: onlyDigits(e.target.value) })} aria-invalid={Boolean(showErr('cvv'))} />
                  </Field>
                </div>
              </div>
            )}

            {method === 'netbanking' && (
              <div className="method">
                <div className="chips" role="radiogroup" aria-label="Popular banks">
                  {QUICK_BANKS.map((b) => (
                    <label key={b} className="chip"><input type="radio" name="bank" checked={bank === b} onChange={() => setBank(b)} /><span>{b}</span></label>
                  ))}
                </div>
                <Field id="bank" label="Or choose another bank">
                  <select id="bank" value={bank} onChange={(e) => setBank(e.target.value)}>
                    <option value="">Select your bank</option>
                    {ALL_BANKS.map((b) => <option key={b}>{b}</option>)}
                  </select>
                </Field>
              </div>
            )}

            {method === 'cod' && (
              <div className="method"><p>Pay {inr(totals.payable)} in cash or UPI when your order arrives. Keep exact change handy.</p></div>
            )}

            {status === 'failed' && (
              <div className="fail" role="alert">
                <strong>Payment failed.</strong> {failMsg}
                <button className="btn btn-small" onClick={pay}>Retry payment</button>
              </div>
            )}
          </section>
        </div>

        <aside className="panel summary" aria-label="Order summary">
          <h2 className="panel-title">Order summary</h2>
          <ul className="mini">
            {lines.map((l) => (
              <li key={l.key}><span>{l.product.name} <span className="muted">· {l.variant} × {l.qty}</span></span><span>{inr(l.product.price * l.qty)}</span></li>
            ))}
          </ul>
          <PriceBreakdown totals={totals} couponCode={coupon?.code} />
          <div className="paywrap">
            <button className="btn btn-block btn-lg" disabled={!canPay} aria-disabled={!canPay} onClick={pay}>
              {status === 'processing' ? 'Processing…' : method === 'cod' ? `Place order · ${inr(totals.payable)}` : `Pay ${inr(totals.payable)}`}
            </button>
          </div>
        </aside>
      </div>

      {status === 'processing' && (
        <div className="scrim center" role="status" aria-live="assertive">
          <div className="processing"><span className="spinner" aria-hidden="true" /><p>Processing your payment…</p><p className="muted">Please don't close or refresh this page.</p></div>
        </div>
      )}
    </>
  );
}
