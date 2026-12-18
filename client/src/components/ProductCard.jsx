import ProductArt from './ProductArt.jsx';
import { discountPct, inr } from '../utils/money.js';

export default function ProductCard({ product: p, wished, onWish, onAdd }) {
  return (
    <article className="card">
      <div className="card-img">
        <ProductArt art={p.art} colors={p.colors} title={`${p.name}, illustration`} />
        <span className="sticker">{discountPct(p.price, p.mrp)}% off</span>
        <button
          className="heart"
          aria-pressed={wished}
          aria-label={wished ? `Remove ${p.name} from wishlist` : `Save ${p.name} to wishlist`}
          onClick={() => onWish(p.id)}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill={wished ? '#FF6A2B' : 'none'} stroke="#10131F" strokeWidth="2.2">
            <path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.4-7 10-7 10Z" />
          </svg>
        </button>
      </div>
      <div className="card-body">
        <p className="brand">{p.brand}</p>
        <h3 className="card-name">{p.name}</h3>
        <p className="price-row">
          <strong className="price">{inr(p.price)}</strong>
          <s className="mrp" aria-label={`MRP ${inr(p.mrp)}`}>{inr(p.mrp)}</s>
          <span className="off">{discountPct(p.price, p.mrp)}% off</span>
        </p>
        <button className="btn btn-block" onClick={() => onAdd(p)}>Add to bag</button>
      </div>
    </article>
  );
}
