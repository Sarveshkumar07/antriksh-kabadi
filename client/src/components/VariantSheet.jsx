import { useEffect, useRef, useState } from 'react';
import ProductArt from './ProductArt.jsx';
import { inr } from '../utils/money.js';

export default function VariantSheet({ product: p, onClose, onConfirm }) {
  const [variant, setVariant] = useState(p.variants[0]);
  const first = useRef(null);

  useEffect(() => {
    const prev = document.activeElement;
    first.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      prev?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
        <div className="sheet-head">
          <div className="sheet-thumb"><ProductArt art={p.art} colors={p.colors} title="" /></div>
          <div>
            <p className="brand">{p.brand}</p>
            <h2 id="sheet-title" className="sheet-title">{p.name}</h2>
            <p><strong>{inr(p.price)}</strong> <s className="mrp">{inr(p.mrp)}</s></p>
          </div>
        </div>
        <fieldset className="chips">
          <legend>{p.variantLabel}</legend>
          {p.variants.map((v, i) => (
            <label key={v} className="chip">
              <input ref={i === 0 ? first : null} type="radio" name="variant" value={v} checked={variant === v} onChange={() => setVariant(v)} />
              <span>{v}</span>
            </label>
          ))}
        </fieldset>
        <div className="sheet-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn" onClick={() => onConfirm(p, variant)}>Add to bag</button>
        </div>
      </div>
    </div>
  );
}
