import { z } from 'zod';
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');

export const idParamSchema = z.object({ id: objectId });

export const createTaskSchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(2000).optional(),
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  dueDate: z.coerce.date().optional(),
  tags: z.array(z.string().trim().min(1).max(30)).max(10).optional(),
});

export const updateTaskSchema = createTaskSchema
  .partial()
  .refine((body) => Object.keys(body).length > 0, 'Provide at least one field to update');

export const listTasksQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  tag: z.string().trim().toLowerCase().optional(),
  search: z.string().trim().min(1).optional(),
  sort: z
    .enum(['createdAt', '-createdAt', 'dueDate', '-dueDate', 'priority', '-priority', 'title', '-title'])
    .default('-createdAt'),
});
