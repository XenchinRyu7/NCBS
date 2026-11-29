import type { APIRoute } from 'astro';
import { checkDatabaseHealth, checkRedisHealth } from '../backend/db';
import { BankingService } from '../backend/service';

export const prerender = false;

export const GET: APIRoute = async () => {
  const [pgStatus, redisStatus, tb] = await Promise.all([
    checkDatabaseHealth(),
    checkRedisHealth(),
    BankingService.getTrialBalance(),
  ]);

  return new Response(
    JSON.stringify({
      status: 'healthy',
      service: 'nusantara-core-banking-system',
      runtime: 'Astro Serverless',
      database: pgStatus === 'ONLINE_CONNECTED' ? 'connected' : 'degraded',
      cache: redisStatus === 'ONLINE_CONNECTED' ? 'connected' : 'degraded',
      ledger_integrity: {
        is_balanced: tb.is_balanced,
        discrepancy: tb.discrepancy,
        total_debit_postings: tb.total_debit_postings,
        total_credit_postings: tb.total_credit_postings,
        total_ledger_entries: tb.total_ledger_entries,
        checked_at: tb.checked_at,
      },
      timestamp: new Date().toISOString(),
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'X-CBS-Environment': 'production',
      },
    }
  );
};
