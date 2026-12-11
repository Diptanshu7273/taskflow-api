import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

export const notFound = (req, _res, next) => next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));

export const errorHandler = (err, _req, res, _next) => {
  let error = err;

  if (err instanceof mongoose.Error.CastError) error = ApiError.badRequest(`Invalid ${err.path}`);
  else if (err instanceof mongoose.Error.ValidationError) {
    error = ApiError.badRequest(
      'Validation failed',
      Object.values(err.errors).map((e) => ({ field: e.path, message: e.message })),
    );
  } else if (err?.code === 11000) {
    error = ApiError.conflict(`${Object.keys(err.keyValue ?? {}).join(', ') || 'Field'} already exists`);
  } else if (err?.type === 'entity.parse.failed') error = ApiError.badRequest('Malformed JSON body');
  else if (!(err instanceof ApiError)) error = new ApiError(500, 'Internal server error');

  if (error.statusCode >= 500 && !env.isTest) console.error(err);

  res.status(error.statusCode).json({
    success: false,
    error: {
      message: error.message,
      ...(error.details && { details: error.details }),
      ...(!env.isProd && error.statusCode >= 500 && { stack: err.stack }),
    },
  });
};
