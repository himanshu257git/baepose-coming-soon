# BaePose coming soon

React and Vite landing page with an Express waitlist, campaign reporting and PostgreSQL storage. See [photo credits](PHOTO_CREDITS.md).

## Local setup

Use Node.js 24 and a dedicated empty PostgreSQL database. Copy .env.example to .env, set DATABASE_URL and generate a private BAEPOSE_LAUNCH_KEY with at least 32 random characters. Never commit credentials or signup records.

1. Run npm ci then npm run db:generate.
2. Run npm run db:migrate on your new database.
3. Run npm run dev and open the local Vite URL. Visit /admin/launch with the key to review signups.

## Deployment

The included Render blueprint targets main. Set the environment variables on the host, run npm ci --include=dev, npm run db:generate and npm run build, then npm run db:migrate and npm start. Serve over HTTPS and configure rate limits and backups. The free database plan is temporary. Static hosting alone cannot collect registrations.

The waitlist records unique addresses and campaign attribution. It does not verify email ownership or send launch notifications.
