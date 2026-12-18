import products from '../data/products.json';
import coupons from '../data/coupons.json';

// If VITE_API_URL is set we try the Express mock server first.
// If it is down (or not set) we silently fall back to the bundled JSON,
// so the deployed frontend never breaks because a free server is asleep.
const BASE = import.meta.env.VITE_API_URL;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function load(path, local) {
  if (BASE) {
    try {
      const res = await fetch(`${BASE}/${path}`);
      if (res.ok) return await res.json();
    } catch {
      /* fall through to local data */
    }
  }
  await wait(700); // pretend the network exists so the skeletons get seen
  return local;
}

export const fetchProducts = () => load('products', products);
export const fetchCoupons = () => load('coupons', coupons);
