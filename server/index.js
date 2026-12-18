// Tiny mock API. No database: the assignment says "no backend, mock it",
// so this only serves the same JSON the client already bundles.
import express from 'express';
import cors from 'cors';
import { readFileSync } from 'node:fs';

const read = (name) => JSON.parse(readFileSync(new URL(`./data/${name}.json`, import.meta.url), 'utf8'));
const app = express();
app.use(cors());

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.get('/api/products', (req, res) => {
  const { category } = req.query;
  const all = read('products');
  res.json(category ? all.filter((p) => p.category === category) : all);
});
app.get('/api/coupons', (_req, res) => res.json(read('coupons')));

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Mock API on :${port}`));
