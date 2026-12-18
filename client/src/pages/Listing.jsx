import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useStore } from '../store/StoreContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import VariantSheet from '../components/VariantSheet.jsx';
import CardSkeleton from '../components/Skeleton.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { discountPct } from '../utils/money.js';

const PRICE_BANDS = [
  { id: 'all', label: 'Any price', test: () => true },
  { id: 'u500', label: 'Under ₹500', test: (p) => p.price < 500 },
  { id: '500-1500', label: '₹500 to ₹1,500', test: (p) => p.price >= 500 && p.price <= 1500 },
  { id: '1500+', label: 'Above ₹1,500', test: (p) => p.price > 1500 },
];

const SORTS = {
  relevance: { label: 'Featured', fn: () => 0 },
  'price-asc': { label: 'Price: low to high', fn: (a, b) => a.price - b.price },
  'price-desc': { label: 'Price: high to low', fn: (a, b) => b.price - a.price },
  discount: { label: 'Biggest discount', fn: (a, b) => discountPct(b.price, b.mrp) - discountPct(a.price, a.mrp) },
};

export default function Listing() {
  const { catalog, ready, state, dispatch, addToBag } = useStore();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [band, setBand] = useState('all');
  const [sort, setSort] = useState('relevance');
  const [savedOnly, setSavedOnly] = useState(false);
  const [picking, setPicking] = useState(null);
  const closeSheet = useCallback(() => setPicking(null), []);

  // header "Saved" link lands here with state
  useEffect(() => {
    setSavedOnly(Boolean(location.state?.saved));
  }, [location.state, location.key]);

  const categories = useMemo(() => ['All', ...new Set(catalog.products.map((p) => p.category))], [catalog.products]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const bandTest = PRICE_BANDS.find((b) => b.id === band).test;
    return catalog.products
      .filter((p) => category === 'All' || p.category === category)
      .filter(bandTest)
      .filter((p) => !savedOnly || state.wishlist.includes(p.id))
      .filter((p) => !q || `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q))
      .sort(SORTS[sort].fn);
  }, [catalog.products, category, band, sort, query, savedOnly, state.wishlist]);

  const filtersOn = query || category !== 'All' || band !== 'all' || savedOnly;
  const reset = () => {
    setQuery('');
    setCategory('All');
    setBand('all');
    setSavedOnly(false);
  };

  return (
    <>
      <section className="hero">
        <h1>Space junk,<br />shelf-worthy.</h1>
        <p>Best Antariksh Kabadi wala in the world .</p>
      </section>

      <section className="controls" aria-label="Search, filter and sort">
        <div className="field grow">
          <label htmlFor="q">Search</label>
          <input id="q" type="search" placeholder="Try “bolt” or “Tankhouse”" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="band">Price</label>
          <select id="band" value={band} onChange={(e) => setBand(e.target.value)}>
            {PRICE_BANDS.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="sort">Sort by</label>
          <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)}>
            {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
      </section>

      <div className="pills" role="group" aria-label="Category">
        {categories.map((c) => (
          <button key={c} className="pill" aria-pressed={category === c && !savedOnly} onClick={() => { setCategory(c); setSavedOnly(false); }}>
            {c}
          </button>
        ))}
        <button className="pill" aria-pressed={savedOnly} onClick={() => setSavedOnly((v) => !v)}>
          Saved ({state.wishlist.length})
        </button>
      </div>

      {catalog.status === 'error' && (
        <EmptyState title="The catalogue didn't load" text="We couldn't reach the store. Check your connection and try again.">
          <button className="btn" onClick={() => window.location.reload()}>Reload</button>
        </EmptyState>
      )}

      {catalog.status !== 'error' && (
        <>
          <p className="count" aria-live="polite">{ready ? `${shown.length} ${shown.length === 1 ? 'piece' : 'pieces'}` : 'Loading the catalogue…'}</p>
          {!ready && (
            <div className="grid">{Array.from({ length: 8 }, (_, i) => <CardSkeleton key={i} />)}</div>
          )}
          {ready && shown.length > 0 && (
            <div className="grid">
              {shown.map((p) => (
                <ProductCard key={p.id} product={p} wished={state.wishlist.includes(p.id)} onWish={(id) => dispatch({ type: 'wish', id })} onAdd={setPicking} />
              ))}
            </div>
          )}
          {ready && shown.length === 0 && (
            <EmptyState
              title={savedOnly && !state.wishlist.length ? 'Nothing saved yet' : 'No pieces match'}
              text={savedOnly && !state.wishlist.length ? 'Tap the heart on anything you like and it will wait for you here.' : 'Try a different word, or loosen the filters.'}
            >
              {filtersOn && <button className="btn" onClick={reset}>Clear filters</button>}
            </EmptyState>
          )}
        </>
      )}

      {picking && (
        <VariantSheet
          product={picking}
          onClose={closeSheet}
          onConfirm={(p, v) => {
            addToBag(p, v);
            setPicking(null);
          }}
        />
      )}
    </>
  );
}
