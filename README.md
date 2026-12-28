# BaePose coming soon

React and Vite landing page with an Express waitlist, campaign reporting and PostgreSQL storage. See [photo credits](PHOTO_CREDITS.md).

## Local setup

Use Node.js 24 and a dedicated empty PostgreSQL database. Copy .env.example to .env, set DATABASE_URL and generate a private BAEPOSE_LAUNCH_KEY with at least 32 random characters. Never commit credentials or signup records.

1. Run npm ci then npm run db:generate.
2. Run npm run db:migrate on your new database.
3. Run npm run dev and open the local Vite URL. Visit /admin/launch with the key to review signups.

## Render Static Site with Google Sheets

Production builds default to the BaePose Google Sheets endpoint on every hostname. If you fork this repository, set VITE_GOOGLE_SCRIPT_URL to your own deployment before collecting submissions. For an Express deployment set VITE_WAITLIST_PROVIDER=node at build time. Netlify uses its own configuration.

1. In a new [Apps Script project](https://script.google.com/home/projects/create), replace Code.gs with [Waitlist.gs](google/Waitlist.gs). Save, select **setup**, and run it once. Review Google's permission request. The execution log links to your private spreadsheet. Keep the spreadsheet and script editor restricted.
2. Choose **Deploy → New deployment → Web app**. Execute as yourself and allow **Anyone** to submit, including signed-out visitors. Use the web app URL ending in **/exec**. The public endpoint accepts writes and returns a status only. Do not use a spreadsheet link or a secret.
3. In Render, set **VITE_GOOGLE_SCRIPT_URL** to that public endpoint under Environment. Save, rebuild and deploy using **npm ci --include=dev && npm run build** and **dist**. Vite embeds this URL in public JavaScript.
4. Test an address you own from the deployed site and check for one row after submitting twice. In Sheets, use File → Download → Microsoft Excel or CSV.

This mode stores new emails and campaign tags, without sending emails or migrating earlier records. Public endpoints can attract spam and are subject to Apps Script quotas. Deploy a new version of the web app after editing its script.

## Netlify

Import the main branch on Netlify. The included netlify.toml selects the static site and Netlify Forms. Enable form detection under Forms and redeploy. Confirm that the waitlist form appears, submit a test address, and check verified submissions before sharing the site.

Only project members should have access to the list. In Forms, open waitlist and select Download as CSV to open the entries in Excel or Google Sheets. The CSV is a snapshot. Deduplicate by email before sending a campaign. No database or launch key is required for this mode. The Node traffic report and /admin/launch are unavailable on the static site.

## Node and PostgreSQL deployment

The included Render blueprint targets main. Set the environment variables on the host, run npm ci --include=dev, npm run db:generate and npm run build, then npm run db:migrate and npm start. Serve over HTTPS and configure rate limits and backups. The free database plan is temporary. Static hosting alone cannot collect registrations.

The waitlist records unique addresses and campaign attribution. It does not verify email ownership or send launch notifications.
