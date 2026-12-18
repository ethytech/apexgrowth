# Apexgrowth

Website, booking system and admin dashboard for Apexgrowth, a digital creative studio.

## Stack

Next.js, TypeScript, Tailwind CSS, Supabase (database, auth, storage), deployed on Vercel.

## Run it locally

1. Install Node.js (LTS).
2. Install packages: `npm install`
3. Copy `.env.example` to `.env.local` and fill in your Supabase values.
4. Start: `npm run dev` and open http://localhost:3000

## Environment variables

| Name | What it is |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Your Supabase publishable (public) key |
| `NEXT_PUBLIC_SITE_URL` | The public address of the site |

Never put a secret or `service_role` key in this project.

## Admin

The dashboard is at `/admin`. Only users with the `admin` role in the `profiles` table can use it.

## Scripts

- `npm run dev` runs the development server
- `npm run build` builds for production
- `npm run start` runs the production build
- `npm run lint` checks the code