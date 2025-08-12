# Booking System Setup Instructions

## Prerequisites
- Node.js installed
- Cloudflare account
- Stripe account
- Google Cloud account with Calendar API enabled

## Setup Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Login to Cloudflare
```bash
npx wrangler login
```

### 3. Create D1 Database
```bash
npx wrangler d1 create bookings
```
Copy the database ID and update it in `wrangler.toml`

### 4. Create KV Namespaces
```bash
npx wrangler kv:namespace create CACHE
npx wrangler kv:namespace create SESSIONS
```
Copy the IDs and update them in `wrangler.toml`

### 5. Initialize Database
```bash
npm run db:init
npm run db:seed
```

### 6. Set up Stripe
1. Get your API keys from Stripe Dashboard
2. Add products with `service_hours` metadata
3. Set up webhook endpoint: `https://your-domain.com/api/stripe-webhook`

### 7. Set up Google Calendar
1. Enable Calendar API in Google Cloud Console
2. Create OAuth2 credentials or Service Account
3. Get your Calendar ID from Google Calendar settings

### 8. Add Secrets
```bash
npx wrangler secret put STRIPE_SECRET_KEY
npx wrangler secret put STRIPE_WEBHOOK_SECRET
npx wrangler secret put GOOGLE_CLIENT_ID
npx wrangler secret put GOOGLE_CLIENT_SECRET
npx wrangler secret put GOOGLE_REFRESH_TOKEN
```

### 9. Update Configuration
Edit `wrangler.toml` and update:
- Database IDs
- KV Namespace IDs
- Public environment variables

### 10. Deploy
```bash
npm run deploy
npm run deploy:worker
```

## Local Development
```bash
npm run dev
```

## Project Structure
- `/frontend` - Static site (HTML, CSS, JS)
- `/workers` - Cloudflare Workers (API endpoints)
- `/database` - Database schema and seeds
- `/config` - Configuration files

## Environment Variables Needed
- `STRIPE_SECRET_KEY` - Your Stripe secret key
- `STRIPE_PUBLISHABLE_KEY` - Your Stripe publishable key
- `STRIPE_WEBHOOK_SECRET` - Stripe webhook signing secret
- `GOOGLE_CLIENT_ID` - Google OAuth2 client ID
- `GOOGLE_CLIENT_SECRET` - Google OAuth2 client secret
- `GOOGLE_REFRESH_TOKEN` - Google OAuth2 refresh token
- `GOOGLE_CALENDAR_ID` - Your Google Calendar ID

## Next Steps
1. Customize the frontend design
2. Add more sophisticated calendar UI (consider using libraries like FullCalendar)
3. Implement proper error handling
4. Add email notifications
5. Set up monitoring and logging
