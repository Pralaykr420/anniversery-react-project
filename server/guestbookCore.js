// Shared guestbook core — used by the Express server (server/index.js)
// and the Vercel serverless functions (api/*.js) so both behave identically.
//
// Storage: in-memory by default (per process / per serverless instance).
// If MONGODB_URI is set, wishes persist in MongoDB via Mongoose
// (optional dependency, loaded lazily). Any Mongo failure falls back
// to memory instead of breaking the guestbook — no account required.

const MAX_WISHES = 200;
const memory = [
  { id: 'seed-1', name: 'The Museum', message: 'Welcome in. Leave a wish on the wall before you go.', createdAt: new Date('2026-02-14T00:00:00Z').toISOString() },
];

// --- tiny rate-limit guard: max 5 posts / 10 min / key (IP) ---
const hits = new Map();
export function rateLimited(key) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (list.length >= 5) { hits.set(key, list); return true; }
  list.push(now);
  hits.set(key, list);
  return false;
}

// --- validation (server is the gate; client validation is only UX) ---
export function validateWish(body) {
  if (!body || typeof body !== 'object') return { error: 'Send a JSON body with name and message.' };
  const name = String(body.name ?? '').trim().replace(/\s+/g, ' ');
  const message = String(body.message ?? '').trim().replace(/\s+/g, ' ');
  if (name.length < 1 || name.length > 40) return { error: 'Name must be 1–40 characters.' };
  if (message.length < 1 || message.length > 280) return { error: 'Message must be 1–280 characters.' };
  if (/https?:\/\//i.test(message) || /<[^>]+>/.test(name + message)) return { error: 'Links and HTML are not allowed in wishes.' };
  return { value: { name, message } };
}

// --- optional Mongo layer ---
let mongoPromise = null;
async function mongoModel() {
  if (!process.env.MONGODB_URI) return null;
  if (!mongoPromise) {
    mongoPromise = (async () => {
      const mongoose = (await import('mongoose')).default;
      if (mongoose.connection.readyState === 0) {
        await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 4000 });
      }
      const schema = new mongoose.Schema(
        { name: { type: String, required: true, maxlength: 40 }, message: { type: String, required: true, maxlength: 280 } },
        { timestamps: true },
      );
      return mongoose.models.Wish || mongoose.model('Wish', schema);
    })().catch((err) => { mongoPromise = null; throw err; });
  }
  return mongoPromise;
}

export async function listWishes(limit = 50) {
  try {
    const Wish = await mongoModel();
    if (Wish) {
      const docs = await Wish.find().sort({ createdAt: -1 }).limit(Math.min(limit, MAX_WISHES)).lean();
      return { wishes: docs.map((d) => ({ id: String(d._id), name: d.name, message: d.message, createdAt: d.createdAt })), storage: 'mongodb' };
    }
  } catch { /* fall through to memory */ }
  return { wishes: [...memory].reverse().slice(0, limit), storage: 'memory' };
}

export async function addWish({ name, message }) {
  const wish = { id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name, message, createdAt: new Date().toISOString() };
  try {
    const Wish = await mongoModel();
    if (Wish) {
      const doc = await Wish.create({ name, message });
      return { wish: { id: String(doc._id), name: doc.name, message: doc.message, createdAt: doc.createdAt }, storage: 'mongodb' };
    }
  } catch { /* fall through to memory */ }
  memory.push(wish);
  if (memory.length > MAX_WISHES) memory.splice(0, memory.length - MAX_WISHES);
  return { wish, storage: 'memory' };
}

export function healthPayload() {
  return {
    ok: true,
    service: 'museum-of-us-api',
    storage: process.env.MONGODB_URI ? 'mongodb (with memory fallback)' : 'memory',
    time: new Date().toISOString(),
  };
}
