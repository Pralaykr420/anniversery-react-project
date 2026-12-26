// Vercel serverless equivalent of the Express guestbook routes.
// Without MONGODB_URI, wishes live in this function instance's memory
// (they reset on cold start) — set MONGODB_URI for persistence.
import { addWish, listWishes, rateLimited, validateWish } from '../server/guestbookCore.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    const limit = Math.min(Math.max(parseInt(req.query?.limit, 10) || 50, 1), 200);
    return res.status(200).json(await listWishes(limit));
  }
  if (req.method === 'POST') {
    const key = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
    if (rateLimited(key)) return res.status(429).json({ error: 'Too many wishes from here — give it a few minutes.' });
    let body = req.body;
    if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
    const { error, value } = validateWish(body);
    if (error) return res.status(400).json({ error });
    return res.status(201).json(await addWish(value));
  }
  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed.' });
}
