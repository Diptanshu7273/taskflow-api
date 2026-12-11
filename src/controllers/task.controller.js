import { Task } from '../models/Task.js';
import { ApiError } from '../utils/ApiError.js';
import { paginate } from '../utils/paginate.js';

// Admins can see/manage every task; regular users only their own.
const scope = (user) => (user.role === 'admin' ? {} : { owner: user._id });

const findTaskOr404 = async (id, user) => {
  const task = await Task.findOne({ _id: id, ...scope(user) });
  if (!task) throw ApiError.notFound('Task not found');
  return task;
};

export const listTasks = async (req, res) => {
  const { page, limit, sort, status, priority, tag, search } = req.validated.query;
  const filter = { ...scope(req.user) };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (tag) filter.tags = tag;
  if (search) filter.$text = { $search: search };

  const result = await paginate(Task, filter, { page, limit, sort });
  res.json({ success: true, ...result });
};

export const getTask = async (req, res) => {
  const task = await findTaskOr404(req.validated.params.id, req.user);
  res.json({ success: true, data: task });
};

export const createTask = async (req, res) => {
  const task = await Task.create({ ...req.validated.body, owner: req.user._id });
  res.status(201).json({ success: true, data: task });
};

export const updateTask = async (req, res) => {
  const task = await findTaskOr404(req.validated.params.id, req.user);
  Object.assign(task, req.validated.body);
  await task.save();
  res.json({ success: true, data: task });
};

export const deleteTask = async (req, res) => {
  const task = await findTaskOr404(req.validated.params.id, req.user);
  await task.deleteOne();
  res.status(204).send();
};

export const taskStats = async (req, res) => {
  const stats = await Task.aggregate([
    { $match: scope(req.user) },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  const byStatus = { todo: 0, in_progress: 0, done: 0 };
  for (const { _id, count } of stats) byStatus[_id] = count;
  const total = Object.values(byStatus).reduce((a, b) => a + b, 0);
  res.json({ success: true, data: { total, byStatus } });
};
