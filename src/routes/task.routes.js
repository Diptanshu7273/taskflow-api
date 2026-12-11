import { Router } from 'express';
import * as tasks from '../controllers/task.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createTaskSchema, idParamSchema, listTasksQuerySchema, updateTaskSchema } from '../validators/task.validator.js';

const router = Router();

router.use(authenticate);

router.get('/stats', tasks.taskStats);
router
  .route('/')
  .get(validate(listTasksQuerySchema, 'query'), tasks.listTasks)
  .post(validate(createTaskSchema), tasks.createTask);
router
  .route('/:id')
  .all(validate(idParamSchema, 'params'))
  .get(tasks.getTask)
  .patch(validate(updateTaskSchema), tasks.updateTask)
  .delete(tasks.deleteTask);

export default router;
