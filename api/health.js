import { healthPayload } from '../server/guestbookCore.js';

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json(healthPayload());
}
