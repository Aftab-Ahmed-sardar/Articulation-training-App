import { Router } from 'express';
import { authenticate } from '../../shared/middleware/authenticate';
import { validate } from '../../shared/middleware/validate';
import { audioUpload } from '../../shared/middleware/upload';
import { articulationController } from './articulation.controller';
import { attemptSchema, startSessionSchema } from './articulation.dto';

const router = Router();

router.use(authenticate);

router.get('/categories', articulationController.listCategories);
router.get('/categories/:id/items', articulationController.listItems);
router.post('/sessions', validate(startSessionSchema), articulationController.start);
router.get('/sessions/:id', articulationController.getSession);
router.post('/sessions/:id/attempts', validate(attemptSchema), articulationController.attempt);
router.post(
  '/sessions/:id/attempts-audio',
  audioUpload.single('audio'),
  articulationController.attemptAudio,
);
router.post('/sessions/:id/replay', articulationController.replay);
router.post('/sessions/:id/end', articulationController.end);

export default router;
