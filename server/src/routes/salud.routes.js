import { Router } from 'express';
import { baseConectada } from '../config/db.js';

const router = Router();

router.get('/', (req, res) => {
  const base = baseConectada();
  res.status(base ? 200 : 503).json({ api: true, base });
});

export default router;
