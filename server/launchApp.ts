import express from 'express';
import { timingSafeEqual } from 'node:crypto';
import path from 'node:path';
import type { PrismaClient } from '@prisma/client';
import { AppError, type Action } from './core/action.ts';
import { view, join, report } from './modules/launch.ts';

export function launchApp(db: PrismaClient, key = process.env.BAEPOSE_LAUNCH_KEY) {
  const app = express();
  const query = (action: Action): express.RequestHandler => async (req, res) => {
    const result = await action({db}, {query:req.query, body:req.body});
    res.status(result.status).json(result.body);
  };
  app.disable('x-powered-by');
  app.use('/api', express.json({ limit: '4kb' }), (_req,res,next) => {
    res.set('Cache-Control','no-store');
    next();
  });
  app.get('/api/health', (_req,res) => res.json({ ok:true }));
  // Both public writes are single, atomic database statements.
  app.post('/api/launch/view', query(view));
  app.post('/api/launch/waitlist', query(join));
  app.get('/api/launch/report', (req,res,next) => {
    const supplied = Buffer.from(req.get('Authorization') ?? '');
    const expected = Buffer.from('Bearer ' + key);
    if (!key || key.length < 32 || supplied.length !== expected.length || !timingSafeEqual(supplied,expected)) {
      res.status(403).json({ error: 'Launch report access denied.' });
      return;
    }
    next();
  }, query(report));
  app.use('/api', (_req,res) => res.status(404).json({ error: 'Unknown API route' }));
  app.use(express.static('dist'));
  app.get('/{*splat}', (_req,res) => res.sendFile(path.resolve('dist/index.html')));
  const errors: express.ErrorRequestHandler = (error,_req,res,_next) => {
    if (error instanceof AppError) res.status(error.status).json({ error: error.message });
    else if (error.type === 'entity.parse.failed' || error.type === 'entity.too.large')
      res.status(400).json({ error: 'Invalid request.' });
    else {
      console.error('Launch request failed', error.code ?? error.name);
      res.status(500).json({ error: 'Could not save your request. Please try again.' });
    }
  };
  app.use(errors);
  return app;
}
