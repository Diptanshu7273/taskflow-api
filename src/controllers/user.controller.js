import { User } from '../models/User.js';
import { paginate } from '../utils/paginate.js';

export const listUsers = async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
  const result = await paginate(User, {}, { page, limit });
  res.json({ success: true, ...result });
};
