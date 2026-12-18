import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { fetchCoupons, fetchProducts } from '../api';
import { MAX_QTY, computeTotals, validateCoupon } from '../utils/pricing';

const STORAGE_KEY = 'orbit-kabaad-v1';
const initial = { items: [], couponCode: null, wishlist: [], lastMethod: 'upi', order: null };
export const lineKey = (id, variant) => `${id}__${variant}`;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...initial, ...JSON.parse(raw) } : initial;
  } catch {
    return initial;
  }
}

function reducer(state, a) {
  switch (a.type) {
    case 'add': {
      const key = lineKey(a.id, a.variant);
      const found = state.items.find((i) => i.key === key);
      const items = found
        ? state.items.map((i) => (i.key === key ? { ...i, qty: Math.min(MAX_QTY, i.qty + 1) } : i))
        : [...state.items, { key, id: a.id, variant: a.variant, qty: 1 }];
      return { ...state, items };
    }
    case 'qty':
      return {
        ...state,
        items: state.items.map((i) => (i.key === a.key ? { ...i, qty: Math.max(1, Math.min(MAX_QTY, a.qty)) } : i)),
      };
    case 'remove':
      return { ...state, items: state.items.filter((i) => i.key !== a.key) };
    case 'restore': {
      const items = [...state.items];
      items.splice(Math.min(a.index, items.length), 0, a.item);
      return { ...state, items };
    }
    case 'variant': {
      const item = state.items.find((i) => i.key === a.key);
      if (!item || item.variant === a.variant) return state;
      const newKey = lineKey(item.id, a.variant);
      const twin = state.items.find((i) => i.key === newKey);
      // Switching to a variant that is already in the bag merges the two lines.
      const items = twin
        ? state.items
            .filter((i) => i.key !== a.key)
            .map((i) => (i.key === newKey ? { ...i, qty: Math.min(MAX_QTY, i.qty + item.qty) } : i))
        : state.items.map((i) => (i.key === a.key ? { ...i, key: newKey, variant: a.variant } : i));
      return { ...state, items };
    }
    case 'coupon':
      return { ...state, couponCode: a.code };
    case 'wish':
      return {
        ...state,
        wishlist: state.wishlist.includes(a.id) ? state.wishlist.filter((w) => w !== a.id) : [...state.wishlist, a.id],
      };
    case 'wishAdd':
      return state.wishlist.includes(a.id) ? state : { ...state, wishlist: [...state.wishlist, a.id] };
    case 'method':
      return { ...state, lastMethod: a.method };
    case 'order':
      return { ...state, order: a.order };
    case 'finish':
      return { ...state, items: [], couponCode: null, order: null };
    default:
      return state;
  }
}

const StoreContext = createContext(null);
export const useStore = () => useContext(StoreContext);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);
  const [catalog, setCatalog] = useState({ status: 'loading', products: [], coupons: [] });
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  // persist on every change so the bag survives refresh
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: the app still works for this session */
    }
  }, [state]);

  useEffect(() => {
    let alive = true;
    Promise.all([fetchProducts(), fetchCoupons()])
      .then(([products, coupons]) => alive && setCatalog({ status: 'ready', products, coupons }))
      .catch(() => alive && setCatalog({ status: 'error', products: [], coupons: [] }));
    return () => {
      alive = false;
    };
  }, []);

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback(
    (message, action) => {
      const id = ++toastId.current;
      setToasts((t) => [...t.slice(-2), { id, message, action }]);
      setTimeout(() => dismiss(id), action ? 6000 : 3200);
    },
    [dismiss]
  );

  const ready = catalog.status === 'ready';
  const byId = useMemo(() => Object.fromEntries(catalog.products.map((p) => [p.id, p])), [catalog.products]);
  const lines = useMemo(
    () => state.items.map((i) => ({ ...i, product: byId[i.id] })).filter((l) => l.product),
    [state.items, byId]
  );

  const baseTotals = useMemo(() => computeTotals(lines, null), [lines]);
  const coupon = useMemo(() => {
    const c = ready && catalog.coupons.find((x) => x.code === state.couponCode);
    return c && validateCoupon(c, baseTotals.subtotal).ok ? c : null;
  }, [ready, catalog.coupons, state.couponCode, baseTotals.subtotal]);
  const totals = useMemo(() => computeTotals(lines, coupon), [lines, coupon]);

  // If the bag changes and the coupon no longer qualifies, drop it and say why.
  useEffect(() => {
    if (!ready || !state.couponCode || coupon) return;
    const c = catalog.coupons.find((x) => x.code === state.couponCode);
    const why = c ? validateCoupon(c, baseTotals.subtotal).reason : 'It is no longer available';
    dispatch({ type: 'coupon', code: null });
    toast(`${state.couponCode} was removed. ${why}.`);
  }, [ready, state.couponCode, coupon, catalog.coupons, baseTotals.subtotal, toast]);

  const api = {
    state,
    dispatch,
    catalog,
    ready,
    lines,
    totals,
    coupon,
    toasts,
    dismiss,
    toast,
    addToBag(product, variant) {
      dispatch({ type: 'add', id: product.id, variant });
      toast(`${product.name} (${variant}) is in your bag.`);
    },
    removeLine(key) {
      const index = state.items.findIndex((i) => i.key === key);
      const item = state.items[index];
      if (!item) return;
      dispatch({ type: 'remove', key });
      const name = byId[item.id]?.name ?? 'Item';
      toast(`${name} removed.`, { label: 'Undo', run: () => dispatch({ type: 'restore', item, index }) });
    },
    moveToWishlist(key) {
      const item = state.items.find((i) => i.key === key);
      if (!item) return;
      dispatch({ type: 'wishAdd', id: item.id });
      dispatch({ type: 'remove', key });
      toast(`${byId[item.id]?.name ?? 'Item'} moved to your wishlist.`);
    },
    applyCoupon(rawCode) {
      const code = rawCode.trim().toUpperCase();
      if (!code) return { ok: false, error: 'Enter a coupon code.' };
      const c = catalog.coupons.find((x) => x.code === code);
      if (!c) return { ok: false, error: `"${code}" is not a valid code. Check the spelling.` };
      const check = validateCoupon(c, baseTotals.subtotal);
      if (!check.ok) return { ok: false, error: `${code}: ${check.reason}.` };
      dispatch({ type: 'coupon', code });
      return { ok: true, coupon: c };
    },
    removeCoupon() {
      dispatch({ type: 'coupon', code: null });
      toast('Coupon removed.');
    },
    bagCount: totals.count,
  };

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}
