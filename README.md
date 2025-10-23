# NetWeave Pro - MLM Network Marketing Platform

A comprehensive Multi-Level Marketing (MLM) application built with Next.js, MongoDB, and TypeScript.

## Features

- Multi-level referral system (5 levels deep)
- Product catalog (digital & physical products)
- Commission tracking and distribution
- User dashboard with earnings analytics
- Withdrawal system (minimum $50)
- Admin panel for management
- Secure JWT authentication

## Quick Start

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables in `.env.local`:
```env
MONGODB_URI=mongodb://localhost:27017/netweave
JWT_SECRET=your-secret-key
```

3. Run development server:
```bash
npm run dev
```

4. Open http://localhost:3000

## Default Admin Credentials

After seeding the database:
- Email: admin@netweave.com
- Password: admin123

## Tech Stack

- Next.js 14 with App Router
- MongoDB with Mongoose
- TypeScript
- Tailwind CSS
- JWT Authentication

## Deployment

Deploy to Vercel:
```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-9dab31b3
```

## License

Proprietary - All rights reserved
