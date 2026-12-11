const errorResponse = { $ref: '#/components/responses/Error' };
const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'string' }, example: '665f1c2e8b3e4a1d2c3b4a5f' };

export const openapiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'TaskFlow API',
    version: '1.0.0',
    description:
      'A production-ready task management REST API built with **Express 5**, **MongoDB/Mongoose**, **JWT** authentication, role-based access control, and **Zod** validation.\n\n' +
      '1. Call `POST /auth/register` or `POST /auth/login`\n2. Copy the `token`\n3. Click **Authorize** and paste it',
  },
  servers: [{ url: '/api/v1' }],
  tags: [{ name: 'Health' }, { name: 'Auth' }, { name: 'Tasks' }, { name: 'Users (admin)' }],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: {
      User: {
        type: 'object',
        properties: {
          _id: { type: 'string' }, name: { type: 'string' }, email: { type: 'string' },
          role: { type: 'string', enum: ['user', 'admin'] }, createdAt: { type: 'string', format: 'date-time' },
        },
      },
      Task: {
        type: 'object',
        properties: {
          _id: { type: 'string' }, title: { type: 'string' }, description: { type: 'string' },
          status: { type: 'string', enum: ['todo', 'in_progress', 'done'] },
          priority: { type: 'string', enum: ['low', 'medium', 'high'] },
          dueDate: { type: 'string', format: 'date-time' }, tags: { type: 'array', items: { type: 'string' } },
          owner: { type: 'string' }, createdAt: { type: 'string', format: 'date-time' }, updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      TaskInput: {
        type: 'object',
        required: ['title'],
        properties: {
          title: { type: 'string', example: 'Ship v1.0' }, description: { type: 'string', example: 'Final QA and deploy' },
          status: { type: 'string', enum: ['todo', 'in_progress', 'done'] },
          priority: { type: 'string', enum: ['low', 'medium', 'high'], example: 'high' },
          dueDate: { type: 'string', format: 'date-time' }, tags: { type: 'array', items: { type: 'string' }, example: ['release'] },
        },
      },
      Meta: { type: 'object', properties: { page: { type: 'integer' }, limit: { type: 'integer' }, total: { type: 'integer' }, totalPages: { type: 'integer' } } },
      AuthResult: {
        type: 'object',
        properties: { success: { type: 'boolean' }, data: { type: 'object', properties: { user: { $ref: '#/components/schemas/User' }, token: { type: 'string' } } } },
      },
    },
    responses: {
      Error: {
        description: 'Error',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                success: { type: 'boolean', example: false },
                error: {
                  type: 'object',
                  properties: {
                    message: { type: 'string' },
                    details: { type: 'array', items: { type: 'object', properties: { field: { type: 'string' }, message: { type: 'string' } } } },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  paths: {
    '/health': { get: { tags: ['Health'], summary: 'Health check', responses: { 200: { description: 'Service is healthy' } } } },
    '/auth/register': {
      post: {
        tags: ['Auth'], summary: 'Register a new user',
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['name', 'email', 'password'], properties: { name: { type: 'string', example: 'Jane Doe' }, email: { type: 'string', example: 'jane@example.com' }, password: { type: 'string', example: 'Secret123' } } } } } },
        responses: { 201: { description: 'Registered', content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResult' } } } }, 400: errorResponse, 409: errorResponse },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'], summary: 'Log in and receive a JWT',
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['email', 'password'], properties: { email: { type: 'string', example: 'demo@example.com' }, password: { type: 'string', example: 'Demo1234' } } } } } },
        responses: { 200: { description: 'Logged in', content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResult' } } } }, 401: errorResponse },
      },
    },
    '/auth/me': { get: { tags: ['Auth'], summary: 'Current user profile', security: [{ bearerAuth: [] }], responses: { 200: { description: 'OK' }, 401: errorResponse } } },
    '/tasks': {
      get: {
        tags: ['Tasks'], summary: 'List tasks (paginated, filterable, searchable)', security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10, maximum: 100 } },
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['todo', 'in_progress', 'done'] } },
          { name: 'priority', in: 'query', schema: { type: 'string', enum: ['low', 'medium', 'high'] } },
          { name: 'tag', in: 'query', schema: { type: 'string' } },
          { name: 'search', in: 'query', description: 'Full-text search on title & description', schema: { type: 'string' } },
          { name: 'sort', in: 'query', schema: { type: 'string', enum: ['createdAt', '-createdAt', 'dueDate', '-dueDate', 'priority', '-priority', 'title', '-title'], default: '-createdAt' } },
        ],
        responses: {
          200: { description: 'OK', content: { 'application/json': { schema: { type: 'object', properties: { success: { type: 'boolean' }, data: { type: 'array', items: { $ref: '#/components/schemas/Task' } }, meta: { $ref: '#/components/schemas/Meta' } } } } } },
          401: errorResponse,
        },
      },
      post: {
        tags: ['Tasks'], summary: 'Create a task', security: [{ bearerAuth: [] }],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/TaskInput' } } } },
        responses: { 201: { description: 'Created' }, 400: errorResponse, 401: errorResponse },
      },
    },
    '/tasks/stats': { get: { tags: ['Tasks'], summary: 'Task counts grouped by status', security: [{ bearerAuth: [] }], responses: { 200: { description: 'OK' } } } },
    '/tasks/{id}': {
      get: { tags: ['Tasks'], summary: 'Get a task', security: [{ bearerAuth: [] }], parameters: [idParam], responses: { 200: { description: 'OK' }, 404: errorResponse } },
      patch: {
        tags: ['Tasks'], summary: 'Update a task', security: [{ bearerAuth: [] }], parameters: [idParam],
        requestBody: { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/TaskInput' } } } },
        responses: { 200: { description: 'Updated' }, 400: errorResponse, 404: errorResponse },
      },
      delete: { tags: ['Tasks'], summary: 'Delete a task', security: [{ bearerAuth: [] }], parameters: [idParam], responses: { 204: { description: 'Deleted' }, 404: errorResponse } },
    },
    '/users': {
      get: {
        tags: ['Users (admin)'], summary: 'List all users (admin only)', security: [{ bearerAuth: [] }],
        parameters: [{ name: 'page', in: 'query', schema: { type: 'integer' } }, { name: 'limit', in: 'query', schema: { type: 'integer' } }],
        responses: { 200: { description: 'OK' }, 403: errorResponse },
      },
    },
  },
};
