import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';

const API_URL = 'http://localhost:3001/api/v1';

/**
 * Default MSW handlers for tests.
 * Override in individual tests with server.use(...).
 */
export const handlers = [
  http.get(`${API_URL}/courses`, () =>
    HttpResponse.json({
      success: true,
      data: { items: [], total: 0, page: 1, limit: 20, totalPages: 0 },
    }),
  ),

  http.get(`${API_URL}/categories`, () =>
    HttpResponse.json({
      success: true,
      data: { items: [], total: 0, page: 1, limit: 100, totalPages: 0 },
    }),
  ),

  http.get(`${API_URL}/trainers`, () =>
    HttpResponse.json({
      success: true,
      data: { items: [], total: 0, page: 1, limit: 50, totalPages: 0 },
    }),
  ),

  http.post(`${API_URL}/applications`, () =>
    HttpResponse.json(
      { success: true, data: { id: 'app-1', status: 'PENDING', createdAt: new Date().toISOString() } },
      { status: 201 },
    ),
  ),

  http.post(`${API_URL}/contact`, () =>
    HttpResponse.json(
      { success: true, data: { id: 'msg-1', createdAt: new Date().toISOString() } },
      { status: 201 },
    ),
  ),
];

export const server = setupServer(...handlers);
