// Cloudflare Pages Function: /api/enquiries
// Public POST submits user enquiry/feedback; Admin GET & PATCH manage inbox.
import { verifyAdminToken } from './admin-auth';

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run(): Promise<unknown>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface Env {
  DB?: D1Database;
  ADMIN_TOKEN_SECRET?: string;
}

export const onRequestPost = async (context: { request: Request; env: Env }): Promise<Response> => {
  const { request, env } = context;
  if (!env.DB) return Response.json({ ok: false, error: 'DB not configured' }, { status: 500 });

  try {
    const body = (await request.json()) as {
      name?: string;
      phone?: string;
      email?: string;
      productInterest?: string;
      message?: string;
    };

    const name = (body.name ?? '').trim().slice(0, 80);
    const phone = (body.phone ?? '').trim().slice(0, 25);
    const email = (body.email ?? '').trim().slice(0, 100);
    const productInterest = (body.productInterest ?? 'General').trim().slice(0, 80);
    const message = (body.message ?? '').trim().slice(0, 1000);

    if (!name || !phone || !message) {
      return Response.json({ ok: false, error: 'Name, phone, and message are required.' }, { status: 400 });
    }

    await env.DB.prepare(
      `INSERT INTO enquiries (name, phone, email, product_interest, message, status, created_at)
       VALUES (?, ?, ?, ?, ?, 'new', ?)`
    )
      .bind(name, phone, email, productInterest, message, new Date().toISOString())
      .run();

    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: 'Failed to submit enquiry' }, { status: 400 });
  }
};

export const onRequestGet = async (context: { request: Request; env: Env }): Promise<Response> => {
  const { request, env } = context;
  if (!env.DB || !env.ADMIN_TOKEN_SECRET) {
    return Response.json({ ok: false, error: 'Not configured' }, { status: 500 });
  }

  const token = (request.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '').trim();
  if (!(await verifyAdminToken(token, env.ADMIN_TOKEN_SECRET))) {
    return Response.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const res = await env.DB.prepare(
      `SELECT id, name, phone, email, product_interest, message, status, created_at
       FROM enquiries ORDER BY id DESC LIMIT 100`
    ).all();
    return Response.json({ ok: true, enquiries: res.results }, { status: 200 });
  } catch {
    return Response.json({ ok: false, error: 'Failed to fetch enquiries' }, { status: 500 });
  }
};

export const onRequestPatch = async (context: { request: Request; env: Env }): Promise<Response> => {
  const { request, env } = context;
  if (!env.DB || !env.ADMIN_TOKEN_SECRET) {
    return Response.json({ ok: false, error: 'Not configured' }, { status: 500 });
  }

  const token = (request.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '').trim();
  if (!(await verifyAdminToken(token, env.ADMIN_TOKEN_SECRET))) {
    return Response.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { id?: number; status?: 'new' | 'contacted' | 'resolved' };
    if (!body.id || !body.status) {
      return Response.json({ ok: false, error: 'Missing id or status' }, { status: 400 });
    }
    await env.DB.prepare(`UPDATE enquiries SET status = ? WHERE id = ?`)
      .bind(body.status, body.id)
      .run();
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false, error: 'Update failed' }, { status: 400 });
  }
};
