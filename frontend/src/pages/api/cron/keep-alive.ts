import type { APIRoute } from 'astro';
import { getDb } from '../../../backend/db';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const cronSecret =
    (typeof process !== 'undefined' ? process.env.CRON_SECRET : undefined) ||
    import.meta.env?.CRON_SECRET;

  if (cronSecret && request.headers.get('authorization') !== `Bearer ${cronSecret}`) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), {
      status: 401,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      },
    });
  }

  const startedAt = Date.now();
  try {
    const sql = getDb();
    const rows = await sql`SELECT 1 AS alive, NOW() AS db_time`;
    const latencyMs = Date.now() - startedAt;

    return new Response(
      JSON.stringify({
        ok: true,
        database: 'connected',
        alive: rows[0]?.alive === 1,
        db_time: rows[0]?.db_time ?? null,
        latency_ms: latencyMs,
        timestamp: new Date().toISOString(),
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (err: any) {
    console.error('[Keep-Alive] PostgreSQL ping failed:', err);
    return new Response(
      JSON.stringify({
        ok: false,
        database: 'degraded',
        error: err?.message || 'Database ping failed',
        latency_ms: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
      }),
      {
        status: 503,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store',
        },
      }
    );
  }
};
