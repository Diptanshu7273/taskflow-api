/**
 * Runs a paginated, sorted query and returns { data, meta }.
 */
export const paginate = async (Model, filter, { page = 1, limit = 10, sort = '-createdAt', populate } = {}) => {
  const skip = (page - 1) * limit;
  let query = Model.find(filter).sort(sort).skip(skip).limit(limit);
  if (populate) query = query.populate(populate);
  const [data, total] = await Promise.all([query, Model.countDocuments(filter)]);
  return {
    data,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  };
};
