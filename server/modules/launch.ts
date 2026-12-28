import { z } from 'zod';
import { AppError, success, type Context, type Input } from '../core/action.ts';

const tag = z.string().trim().max(80).regex(/^[\p{L}\p{N} ._+~-]*$/u).default('');
const attribution = z.object({
  source: tag, medium: tag, campaign: tag,
  referrer: z.string().max(200).regex(/^[a-z0-9.-]*$/).default('')
});

function origin(input: z.infer<typeof attribution>) {
  const { referrer, campaign } = input;
  return {
    source: input.source.toLowerCase() || referrer || 'direct',
    medium: input.medium.toLowerCase() || (input.source ? 'untagged' : referrer ? 'referral' : 'none'),
    campaign, referrer
  };
}

export async function view({ db }: Context, req: Input) {
  const parsed = attribution.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, 'Invalid campaign details.');
  const day = new Date();
  day.setUTCHours(0, 0, 0, 0);
  const key = { day, ...origin(parsed.data) };
  await db.launch_traffic.upsert({
    where: { day_source_medium_campaign_referrer: key },
    create: { ...key, views: 1 }, update: { views: { increment: 1 } }
  });
  return success({ ok: true });
}

const signup = attribution.extend({
  email: z.string().trim().email().max(254).toLowerCase(),
  website: z.string().max(0).optional()
});

export async function join({ db }: Context, req: Input) {
  const parsed = signup.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, 'Enter a valid email address.');
  await db.waitlist.createMany({
    data: [{ email: parsed.data.email, ...origin(parsed.data) }], skipDuplicates: true
  });
  return success({ ok: true });
}

export async function report({ db }: Context, req: Input) {
  const params = z.object({
    days: z.enum(['7','30','all']).default('all'),
    page: z.coerce.number().int().min(1).max(1000000).default(1)
  }).safeParse(req.query);
  if (!params.success) throw new AppError(400, 'Invalid reporting period.');
  const { days, page } = params.data;
  const since = new Date();
  since.setUTCHours(0,0,0,0);
  if (days !== 'all') since.setUTCDate(since.getUTCDate() - Number(days) + 1);
  const range = days === 'all' ? undefined : { gte: since };
  const groups = ['source','medium','campaign','referrer'] as const;
  const traffic = await db.launch_traffic.groupBy({
    by: [...groups], where: { day: range }, _sum: { views: true }
  });
  const joins = await db.waitlist.groupBy({
    by: [...groups], where: { created_at: range }, _count: { _all: true }
  });
  const emails = await db.waitlist.findMany({
    where: { created_at: range }, orderBy: [{ created_at: 'desc' }, { email: 'asc' }],
    take: 25, skip: (page - 1) * 25
  });
  type Row = Record<typeof groups[number], string> & { views: number; signups: number };
  const totals = new Map<string, Row>();
  function row({ source, medium, campaign, referrer }: Omit<Row,'views'|'signups'>) {
    const key = JSON.stringify([source, medium, campaign, referrer]);
    if (!totals.has(key)) totals.set(key, { source, medium, campaign, referrer, views: 0, signups: 0 });
    return totals.get(key)!;
  }
  for (const group of traffic) row(group).views = group._sum.views ?? 0;
  for (const group of joins) row(group).signups = group._count._all;
  return success({ rows: [...totals.values()].sort((a,b) => b.views - a.views), emails });
}
