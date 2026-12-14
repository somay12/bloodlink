import { Router } from 'express';

const router = Router();

router.get('/', (req, res) => {
  res.json({
    ok: true,
    success: true,
    data: { status: 'ok', service: 'BloodLink API' },
    message: 'API is healthy',
  });
});

export default router;
