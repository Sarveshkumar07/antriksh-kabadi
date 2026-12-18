import { Link, NavLink } from 'react-router-dom';
import { useStore } from '../store/StoreContext.jsx';
import { STORE_NAME } from '../config.js';

export default function Header() {
  const { bagCount, state } = useStore();
  return (
    <header className="top">
      <div className="wrap top-in">
        <Link to="/" className="logo" aria-label={`${STORE_NAME}, home`}>
          <svg width="30" height="30" viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="18" cy="22" r="13" fill="#2B3CF5" stroke="#10131F" strokeWidth="2.5" />
            <circle cx="32" cy="9" r="5" fill="#FF6A2B" stroke="#10131F" strokeWidth="2.5" />
          </svg>
          <span>{STORE_NAME}</span>
        </Link>
        <nav className="top-nav" aria-label="Main">
          <NavLink to="/" end className="navlink">Shop</NavLink>
          <Link to="/" state={{ saved: true }} className="navlink" aria-label={`Wishlist, ${state.wishlist.length} saved`}>
            Saved <span className="muted">({state.wishlist.length})</span>
          </Link>
          <NavLink to="/bag" className="bag-btn" aria-label={`Bag, ${bagCount} ${bagCount === 1 ? 'item' : 'items'}`}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M5 8h14l-1 12H6L5 8Z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            <span className="bag-count" data-empty={bagCount === 0}>{bagCount}</span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
