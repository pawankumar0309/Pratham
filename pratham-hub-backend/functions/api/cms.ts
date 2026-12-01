// Cloudflare Pages Function: /api/cms
// Public GET returns site settings & products; Admin POST updates settings or products.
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

export const onRequestGet = async (context: { request: Request; env: Env }): Promise<Response> => {
  const { request, env } = context;
  if (!env.DB) {
    return Response.json({ ok: false, error: 'DB not bound' }, { status: 500 });
  }

  const includeHidden = new URL(request.url).searchParams.get('all') === '1';

  try {
    const settingsRes = await env.DB.prepare(
      `SELECT brand_name, hero_title, hero_subtitle, mission_badge, contact_phone, contact_email, footer_note, updated_at
       FROM site_settings WHERE id = 1`
    ).all();

    const productsQuery = includeHidden
      ? `SELECT id, slug, name, tagline, description, url, category, status, sort_order, is_visible FROM products ORDER BY sort_order ASC, id ASC`
      : `SELECT id, slug, name, tagline, description, url, category, status, sort_order, is_visible FROM products WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC`;

    const productsRes = await env.DB.prepare(productsQuery).all();

    return Response.json(
      { ok: true, settings: settingsRes.results[0] ?? null, products: productsRes.results },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch {
    return Response.json({ ok: false, error: 'Failed to load CMS data' }, { status: 500 });
  }
};

export const onRequestPost = async (context: { request: Request; env: Env }): Promise<Response> => {
  const { request, env } = context;
  if (!env.DB || !env.ADMIN_TOKEN_SECRET) {
    return Response.json({ ok: false, error: 'Auth or DB not configured' }, { status: 500 });
  }

  const token = (request.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '').trim();
  if (!(await verifyAdminToken(token, env.ADMIN_TOKEN_SECRET))) {
    return Response.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      type?: 'settings' | 'upsert_product' | 'delete_product';
      settings?: {
        brand_name: string;
        hero_title: string;
        hero_subtitle: string;
        mission_badge: string;
        contact_phone: string;
        contact_email: string;
        footer_note: string;
      };
      product?: {
        id?: number;
        slug: string;
        name: string;
        tagline: string;
        description: string;
        url: string;
        category: string;
        status: 'LIVE' | 'COMING_SOON';
        sort_order: number;
        is_visible: number;
      };
      productId?: number;
    };

    if (body.type === 'settings' && body.settings) {
      const s = body.settings;
      await env.DB.prepare(
        `UPDATE site_settings
         SET brand_name = ?, hero_title = ?, hero_subtitle = ?, mission_badge = ?,
             contact_phone = ?, contact_email = ?, footer_note = ?, updated_at = ?
         WHERE id = 1`
      )
        .bind(
          s.brand_name.trim(),
          s.hero_title.trim(),
          s.hero_subtitle.trim(),
          s.mission_badge.trim(),
          s.contact_phone.trim(),
          s.contact_email.trim(),
          s.footer_note.trim(),
          new Date().toISOString()
        )
        .run();
      return Response.json({ ok: true });
    }

    if (body.type === 'upsert_product' && body.product) {
      const p = body.product;
      if (p.id) {
        await env.DB.prepare(
          `UPDATE products
           SET slug = ?, name = ?, tagline = ?, description = ?, url = ?, category = ?, status = ?, sort_order = ?, is_visible = ?
           WHERE id = ?`
        )
          .bind(
            p.slug.trim(),
            p.name.trim(),
            p.tagline.trim(),
            p.description.trim(),
            p.url.trim(),
            p.category.trim(),
            p.status,
            p.sort_order,
            p.is_visible ? 1 : 0,
            p.id
          )
          .run();
      } else {
        await env.DB.prepare(
          `INSERT INTO products (slug, name, tagline, description, url, category, status, sort_order, is_visible)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(
            p.slug.trim(),
            p.name.trim(),
            p.tagline.trim(),
            p.description.trim(),
            p.url.trim(),
            p.category.trim(),
            p.status,
            p.sort_order,
            p.is_visible ? 1 : 0
          )
          .run();
      }
      return Response.json({ ok: true });
    }

    if (body.type === 'delete_product' && body.productId) {
      await env.DB.prepare(`DELETE FROM products WHERE id = ?`).bind(body.productId).run();
      return Response.json({ ok: true });
    }

    return Response.json({ ok: false, error: 'Invalid CMS payload' }, { status: 400 });
  } catch {
    return Response.json({ ok: false, error: 'Failed to update CMS' }, { status: 400 });
  }
};
