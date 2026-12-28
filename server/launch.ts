import { openDatabase } from './db.ts';
import { launchApp } from './launchApp.ts';

const db = openDatabase();
await db.$connect();
if ((process.env.BAEPOSE_LAUNCH_KEY?.length ?? 0) < 32)
  console.warn('Launch reporting disabled. Set BAEPOSE_LAUNCH_KEY to a random key of at least 32 characters.');
const port = Number(process.env.PORT || 4000);
const server = launchApp(db).listen(port, () => console.log('BaePose launch server on port ' + port));
function shutdown() { server.close(() => db.$disconnect()); }
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
