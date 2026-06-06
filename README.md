# StickerAI Studio

StickerAI Studio is a premium, production-ready AI SaaS platform designed to generate complete, character-consistent LINE Sticker Packs (40 stickers) automatically. The system integrates background removal, exact LINE formatting, ZIP compilation, a credit system, Stripe payments, and an Admin dashboard.

---

## Technical Stack
* **Frontend**: Next.js 15 (App Router), React, TypeScript, Tailwind CSS, Lucide Icons, Framer Motion
* **Backend**: Supabase Auth/Storage client, Prisma ORM, Node.js API Routes, Sharp image manipulation, Archiver zipping
* **Database**: PostgreSQL (Prisma-backed)
* **Queuing**: In-Memory async worker (development) / BullMQ (production option)
* **Billing**: Stripe Checkout & Webhooks

---

## File Structure
```
sticker-ai-studio/
├── prisma/
│   └── schema.prisma        # PostgreSQL Schema Models
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/        # Login/Register API Handlers
│   │   │   ├── billing/     # Stripe Linker & Mock Purchase Handlers
│   │   │   ├── projects/    # Concept Expansion & Project Controllers
│   │   │   └── stickers/    # Individual Sticker Regeneration Handlers
│   │   ├── dashboard/       # User project listing and stats
│   │   ├── generate/        # Wizard generator workspace
│   │   ├── projects/[id]/   # Sticker sheet editing & ZIP downloader
│   │   ├── billing/         # Subscription plans and boosters checkout
│   │   └── admin/           # Controls stats, costs and system logs
│   ├── components/
│   │   └── shared/          # Navigation, Sidebars, Global components
│   ├── lib/
│   │   ├── auth.ts          # Auth abstraction (Supabase + Local Mock)
│   │   ├── db.ts            # Prisma Singleton client
│   │   ├── queue.ts         # Async Queue Worker (with memory fallback)
│   │   └── supabase.ts      # Supabase client configurations
│   └── services/
│       ├── ai.ts            # OpenAI breakdown & DALL-E / Flux generators
│       ├── image.ts         # Sharp background removal & LINE resizer
│       ├── line.ts          # LINE ZIP packing engine
│       └── stripe.ts        # Stripe checkout session generator
```

---

## Getting Started

### 1. Prerequisites
Ensure you have Node.js 18+ and a local PostgreSQL instance (or a Supabase DB url).

### 2. Install Dependencies
```bash
npm install
```

### 3. Database Migration
Configure your `DATABASE_URL` in `.env` and run Prisma migrations:
```bash
npx prisma db push
npx prisma generate
```

### 4. Running Locally
Launch the Next.js development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Development Mode Features (Local Offline Testing)
To help you develop and test without configuring third-party accounts, we have built-in local fallback support:
* **Mock Login**: Enter any email/password on the Login screen, click "Click to fill Admin Credentials" to register/login instantly as an Admin.
* **Mock AI Generation**: If `OPENAI_API_KEY` is not set, the generator falls back to building funny Thai/English orange cat sticker sets using avatars.
* **Local Image Processing**: White backgrounds are removed locally via raw pixel color thresholding. Resizing and zipping are processed natively on the server.
* **Local Credit Checkout**: On the billing page, clicking checkout redirects to a local mock success handler that immediately deposits credits.

---

## Production Deployment

### Docker Deployment
Build and run the entire environment (App + PostgreSQL):
```bash
docker-compose up --build
```

### Vercel Deployment
Deploy to Vercel instantly by setting:
1. Environment variables matching `.env.example`.
2. Connect your PostgreSQL database connection string in `DATABASE_URL`.
3. Set your Stripe Webhook Secret URL to the path `/api/webhooks/stripe`.
