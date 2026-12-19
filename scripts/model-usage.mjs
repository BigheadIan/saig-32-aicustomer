// Run with the host's Prisma client and a read-only connection.
// Returns aggregate counts only; it never queries chat messages.
import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();
try {
  const rows = await db.aiUsageLog.groupBy({
    by: ['provider', 'model', 'feature'],
    where: {
      tenantId: 'cs_bagong', success: true,
      createdAt: { gte: new Date('2026-12-18T00:00:00+08:00'), lt: new Date('2026-12-19T10:00:00+08:00') },
      OR: [{ feature: { startsWith: 'bagong_' } }, { feature: { startsWith: 'tester:bagong_' } }]
    },
    _sum: { requestCount: true }
  });
  const sum = list => list.reduce((n, row) => n + row._sum.requestCount, 0);
  for (const [scope, list] of [
    ['without tester tag', rows.filter(row => !row.feature.startsWith('tester:'))],
    ['all including tester', rows]
  ]) {
    const counts = { model: new Map(), feature: new Map() };
    const total = sum(list);
    for (const row of list) {
      for (const [group, key] of [
        ['model', row.provider + '/' + row.model],
        ['feature', row.feature.replace(/^tester:/, '')]
      ]) {
        const bucket = counts[group];
        bucket.set(key, (bucket.get(key) || 0) + row._sum.requestCount);
      }
    }
    console.log(scope, total);
    for (const [group, bucket] of Object.entries(counts)) {
      for (const [key, n] of bucket) {
        console.log(group, key, n, total ? (100 * n / total).toFixed(2) + '%' : 'n/a');
      }
    }
  }
} finally {
  await db.$disconnect();
}
