import { Router, Request, Response } from 'express';
import { SavedQueue } from '../models/SavedQueue';

const router = Router();

// GET /api/queues
router.get('/', async (_req: Request, res: Response) => {
  try {
    const queues = await SavedQueue.find().populate('trackIds').sort({ createdAt: -1 });
    res.json(queues);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch saved queues' });
  }
});

// POST /api/queues
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, mode, trackIds } = req.body;
    if (!name || !mode || !Array.isArray(trackIds)) {
      return res.status(400).json({ message: 'Name, mode, and trackIds are required' });
    }
    const created = await SavedQueue.create({ name, mode, trackIds });
    const populated = await created.populate('trackIds');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: 'Failed to save queue' });
  }
});

// DELETE /api/queues/:id
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    await SavedQueue.findByIdAndDelete(String(req.params.id));
    res.json({ message: 'Queue deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete queue' });
  }
});

export default router;
