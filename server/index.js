// Classic MERN-shape API: Vite/React client + this Express server.
// Run locally with `npm run server` (port 4000). In production on Vercel,
// the same logic runs as serverless functions under api/ — see README.
import express from 'express';
import { addWish, healthPayload, listWishes, rateLimited, validateWish } from './guestbookCore.js';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '16kb' }));

// CORS for the local Vite dev server only; production is same-origin.
app.use((req, res, next) => {
  const origin = req.headers.origin || '';
  if (/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.get('/api/health', (req, res) => res.json(healthPayload()));

app.get('/api/guestbook', async (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 200);
  res.json(await listWishes(limit));
});

app.post('/api/guestbook', async (req, res) => {
  if (rateLimited(req.ip || 'unknown')) {
    return res.status(429).json({ error: 'Too many wishes from here — give it a few minutes.' });
  }
  const { error, value } = validateWish(req.body);
  if (error) return res.status(400).json({ error });
  const result = await addWish(value);
  res.status(201).json(result);
});

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`[museum-of-us] API listening on http://localhost:${port}`));
