import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../../shared/middleware/authenticate';
import { validate } from '../../shared/middleware/validate';
import { audioUpload } from '../../shared/middleware/upload';
import { interviewController } from './interview.controller';
import { createInterviewSchema } from './interview.dto';

const answerTextSchema = z.object({
  text: z.string().min(1).max(8000),
  audioUrl: z.string().max(512).optional(),
});

const router = Router();

router.use(authenticate);

router.post('/', validate(createInterviewSchema), interviewController.create);
router.get('/', interviewController.list);
router.get('/:id', interviewController.getOne);
router.post('/:id/answer', validate(answerTextSchema), interviewController.answer);
router.post('/:id/answer-audio', audioUpload.single('audio'), interviewController.answerAudio);
router.post('/:id/end', interviewController.end);

export default router;
