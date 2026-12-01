// Cloudflare Pages Function: /api/admin-auth (Pratham Hub CMS)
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
  SUPER_ADMIN_RECOVERY_KEY?: string;
}

interface AdminRow {
  id: number;
  username: string;
  password_hash: string;
  role: string;
  failed_attempts: number;
  locked_until_epoch: number;
}

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function fromBase64(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function hashPassword(password: string, existingSaltB64?: string): Promise<string> {
  const salt = existingSaltB64
    ? fromBase64(existingSaltB64)
    : crypto.getRandomValues(new Uint8Array(16));
  const keyMat = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    keyMat,
    256
  );
  return `pbkdf2$100000$${toBase64(salt)}$${toBase64(new Uint8Array(bits))}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const computed = await hashPassword(password, parts[2]);
  return safeEqual(computed, stored);
}

async function signToken(username: string, role: string, secret: string): Promise<string> {
  const payload = toBase64(
    new TextEncoder().encode(
      JSON.stringify({ u: username, r: role, exp: Date.now() + 8 * 3600 * 1000 })
    )
  );
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return `${payload}.${toBase64(new Uint8Array(sig))}`;
}

export async function verifyAdminToken(token: string, secret: string): Promise<boolean> {
  try {
    const [payload, sig] = token.split('.');
    if (!payload || !sig) return false;
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      fromBase64(sig),
      new TextEncoder().encode(payload)
    );
    if (!valid) return false;
    const data = JSON.parse(new TextDecoder().decode(fromBase64(payload))) as { exp?: number };
    return typeof data.exp === 'number' && data.exp > Date.now();
  } catch {
    return false;
  }
}

export const onRequestPost = async (context: { request: Request; env: Env }): Promise<Response> => {
  const { request, env } = context;
  if (!env.DB || !env.ADMIN_TOKEN_SECRET) {
    return Response.json({ ok: false, error: 'DB or ADMIN_TOKEN_SECRET missing' }, { status: 500 });
  }

  try {
    const body = (await request.json()) as {
      action?: string;
      username?: string;
      password?: string;
      currentPassword?: string;
      newPassword?: string;
      recoveryKey?: string;
    };

    const action = body.action ?? 'login';
    const username = (body.username ?? '').trim();
    const nowSec = Math.floor(Date.now() / 1000);

    if (action === 'login') {
      const res = await env.DB.prepare(
        `SELECT id, username, password_hash, role, failed_attempts, locked_until_epoch
         FROM admin_users WHERE username = ?`
      )
        .bind(username)
        .all<AdminRow>();
      const user = res.results[0];
      if (!user) return Response.json({ ok: false, error: 'Invalid credentials.' }, { status: 401 });
      if (user.locked_until_epoch > nowSec) {
        return Response.json({ ok: false, error: 'Account locked. Try again later.' }, { status: 423 });
      }
      const ok = await verifyPassword(body.password ?? '', user.password_hash);
      if (!ok) {
        const nextFails = user.failed_attempts + 1;
        const lockUntil = nextFails >= 5 ? nowSec + 900 : 0;
        await env.DB.prepare(
          `UPDATE admin_users SET failed_attempts = ?, locked_until_epoch = ? WHERE id = ?`
        )
          .bind(nextFails, lockUntil, user.id)
          .run();
        return Response.json({ ok: false, error: 'Invalid credentials.' }, { status: 401 });
      }
      await env.DB.prepare(
        `UPDATE admin_users SET failed_attempts = 0, locked_until_epoch = 0 WHERE id = ?`
      )
        .bind(user.id)
        .run();
      const token = await signToken(user.username, user.role, env.ADMIN_TOKEN_SECRET);
      return Response.json({ ok: true, token, username: user.username, role: user.role });
    }

    if (action === 'recovery_reset') {
      if (!env.SUPER_ADMIN_RECOVERY_KEY || !safeEqual(body.recoveryKey ?? '', env.SUPER_ADMIN_RECOVERY_KEY)) {
        return Response.json({ ok: false, error: 'Invalid recovery key.' }, { status: 401 });
      }
      const newHash = await hashPassword(body.newPassword ?? '');
      await env.DB.prepare(
        `UPDATE admin_users SET password_hash = ?, failed_attempts = 0, locked_until_epoch = 0, updated_at = ? WHERE username = ?`
      )
        .bind(newHash, new Date().toISOString(), username)
        .run();
      return Response.json({ ok: true });
    }

    if (action === 'change_password') {
      const token = (request.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '').trim();
      const valid = await verifyAdminToken(token, env.ADMIN_TOKEN_SECRET);
      if (!valid) return Response.json({ ok: false, error: 'Unauthorized.' }, { status: 401 });
      const res = await env.DB.prepare(`SELECT id, password_hash FROM admin_users WHERE username = ?`)
        .bind(username)
        .all<AdminRow>();
      const user = res.results[0];
      if (!user || !(await verifyPassword(body.currentPassword ?? '', user.password_hash))) {
        return Response.json({ ok: false, error: 'Current password is incorrect.' }, { status: 401 });
      }
      const newHash = await hashPassword(body.newPassword ?? '');
      await env.DB.prepare(`UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?`)
        .bind(newHash, new Date().toISOString(), user.id)
        .run();
      return Response.json({ ok: true });
    }

    return Response.json({ ok: false, error: 'Unsupported action.' }, { status: 400 });
  } catch {
    return Response.json({ ok: false, error: 'Invalid request.' }, { status: 400 });
  }
};
