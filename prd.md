Sneaker Price Monitoring System - MVP
Overview
A minimal viable product to monitor sneaker prices on StockX and GOAT with basic arbitrage detection. Scope is intentionally limited to validate the idea in 3-4 weeks.

Platforms: StockX + GOAT (both via sneaks-api)
Timeline: 3-4 weeks
Cost: ~$50/month (database + hosting only)

Tech Stack
Layer	Technology	Rationale
Backend	NestJS + TypeScript	Modular, built-in scheduling
Frontend	Next.js 15 + Tailwind + shadcn/ui	Fast development, SSR
Database	PostgreSQL (Supabase free tier)	Reliable, free for MVP
Queue	BullMQ + Redis (Upstash free tier)	Job scheduling
Data Source	sneaks-api (npm)	Free, provides StockX + GOAT + FlightClub
Architecture (Simplified)

┌─────────────────────────────────────────────────────────────┐
│                 FRONTEND (Next.js 15)                       │
│  Dashboard │ Search │ Price Comparison │ Arbitrage View    │
└─────────────────────────────┬───────────────────────────────┘
                              │ REST API
┌─────────────────────────────┴───────────────────────────────┐
│                    BACKEND (NestJS)                          │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐    │
│  │   Sneaker   │ │    Price    │ │     Arbitrage       │    │
│  │   Service   │ │   Service   │ │      Service        │    │
│  └─────────────┘ └─────────────┘ └─────────────────────┘    │
│                              │                               │
│  ┌───────────────────────────┴───────────────────────────┐  │
│  │              Data Collector (BullMQ)                   │  │
│  │    sneaks-api → StockX + GOAT + FlightClub prices     │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
┌─────────────────────────────┴───────────────────────────────┐
│  PostgreSQL (Supabase)  │  Redis (Upstash)                  │
└─────────────────────────────────────────────────────────────┘
Database Schema (MVP)

// prisma/schema.prisma

model Sneaker {
  id          String   @id @default(uuid())
  styleId     String   @unique  // Nike style ID (e.g., "DH6927-061")
  brand       String
  name        String
  colorway    String?
  retailPrice Decimal?
  imageUrl    String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  prices      Price[]
}

model Price {
  id          String   @id @default(uuid())
  sneakerId   String
  sneaker     Sneaker  @relation(fields: [sneakerId], references: [id])

  platform    String   // "stockx", "goat", "flightclub"
  size        String   // "US 9", "US 10.5", or "ALL" for average

  lowestAsk   Decimal?
  highestBid  Decimal?
  lastSale    Decimal?

  recordedAt  DateTime @default(now())

  @@index([sneakerId, platform, recordedAt])
}
Project Structure

/Users/admin/Projects/playground/sneaker/
├── apps/
│   ├── api/                      # NestJS backend
│   │   ├── src/
│   │   │   ├── main.ts
│   │   │   ├── app.module.ts
│   │   │   ├── sneakers/
│   │   │   │   ├── sneakers.module.ts
│   │   │   │   ├── sneakers.service.ts
│   │   │   │   ├── sneakers.controller.ts
│   │   │   │   └── dto/
│   │   │   ├── prices/
│   │   │   │   ├── prices.module.ts
│   │   │   │   ├── prices.service.ts
│   │   │   │   └── prices.controller.ts
│   │   │   ├── collector/
│   │   │   │   ├── collector.module.ts
│   │   │   │   ├── collector.service.ts  # sneaks-api wrapper
│   │   │   │   └── collector.processor.ts # BullMQ job processor
│   │   │   └── arbitrage/
│   │   │       ├── arbitrage.module.ts
│   │   │       └── arbitrage.service.ts
│   │   └── package.json
│   │
│   └── web/                      # Next.js frontend
│       ├── src/
│       │   └── app/
│       │       ├── page.tsx              # Dashboard
│       │       ├── search/page.tsx       # Search sneakers
│       │       ├── sneakers/[id]/page.tsx # Detail view
│       │       └── components/
│       │           ├── PriceTable.tsx
│       │           ├── PriceChart.tsx
│       │           └── ArbitrageCard.tsx
│       └── package.json
│
├── packages/
│   └── database/                 # Prisma schema (shared)
│       ├── prisma/schema.prisma
│       └── package.json
│
├── package.json                  # Workspace root
├── turbo.json
└── docker-compose.yml            # Local dev (Postgres + Redis)
Core Features (MVP)
1. Sneaker Search
Search by name, style ID, or brand
Display matching sneakers from sneaks-api
Save searched sneakers to database for tracking
2. Price Comparison Table

┌─────────────────────────────────────────────────────────────┐
│  Jordan 4 Retro "Bred Reimagined" (DH6927-061)              │
│  Size: [US 10 ▼]                                            │
├─────────────┬──────────────┬──────────────┬─────────────────┤
│   Platform  │  Lowest Ask  │  Last Sale   │   Difference    │
├─────────────┼──────────────┼──────────────┼─────────────────┤
│   StockX    │    $285      │    $278      │    baseline     │
│   GOAT      │    $290      │    $275      │    +$5 (+1.7%)  │
│   FlightClub│    $310      │    $295      │    +$25 (+8.8%) │
└─────────────┴──────────────┴──────────────┴─────────────────┘
3. Basic Price History
Store daily prices for tracked sneakers
Simple line chart showing price trend (7D, 30D)
4. Arbitrage Detection
Compare prices across StockX, GOAT, FlightClub
Calculate potential profit (accounting for platform fees)
Display opportunities sorted by profit margin
Platform Fees (hardcoded for MVP):

StockX: 10% seller fee + 3% payment processing
GOAT: 9.5% seller fee + 2.9% cashout fee
FlightClub: 9.5% seller fee
Implementation Plan
Week 1: Foundation
Files to create:

 apps/api/ - NestJS scaffolding with modules
 apps/web/ - Next.js scaffolding with Tailwind
 packages/database/prisma/schema.prisma - Database schema
 docker-compose.yml - Local Postgres + Redis
 turbo.json - Monorepo configuration
Tasks:

 Initialize monorepo with Turborepo
 Set up NestJS with Prisma
 Set up Next.js with Tailwind + shadcn/ui
 Create docker-compose for local development
 Implement sneaker search using sneaks-api
 Basic API endpoint: GET /api/sneakers/search?q=jordan+4
Week 2: Data Collection & Storage
Files to create:

 apps/api/src/collector/collector.service.ts
 apps/api/src/collector/collector.processor.ts
 apps/api/src/prices/prices.service.ts
Tasks:

 Wrap sneaks-api in collector service
 Set up BullMQ for scheduled price fetching
 Store prices in database with timestamp
 API endpoint: GET /api/sneakers/:styleId/prices
 Schedule daily price collection (2 AM UTC)
Week 3: Frontend Dashboard
Files to create:

 apps/web/src/app/page.tsx - Dashboard
 apps/web/src/app/search/page.tsx - Search page
 apps/web/src/app/sneakers/[id]/page.tsx - Detail page
 apps/web/src/components/PriceTable.tsx
 apps/web/src/components/PriceChart.tsx
Tasks:

 Dashboard showing tracked sneakers
 Search page with live results
 Sneaker detail page with price comparison table
 Price history chart using Recharts
 Mobile-responsive design
Week 4: Arbitrage & Polish
Files to create:

 apps/api/src/arbitrage/arbitrage.service.ts
 apps/web/src/components/ArbitrageCard.tsx
Tasks:

 Arbitrage detection algorithm
 Arbitrage opportunities page
 Profit calculation with platform fees
 Error handling and loading states
 Deploy to Railway (API) + Vercel (Web)
API Endpoints

GET  /api/sneakers/search?q={query}     # Search sneakers via sneaks-api
GET  /api/sneakers/:styleId             # Get sneaker details
GET  /api/sneakers/:styleId/prices      # Get price history
POST /api/sneakers/:styleId/track       # Add sneaker to tracking list
GET  /api/arbitrage                     # Get current arbitrage opportunities
POST /api/collector/run                 # Manually trigger price collection
Key Dependencies

{
  "dependencies": {
    "sneaks-api": "^1.2.4",
    "@nestjs/core": "^10.x",
    "@nestjs/bull": "^10.x",
    "bullmq": "^5.x",
    "@prisma/client": "^5.x",
    "ioredis": "^5.x",
    "next": "^15.x",
    "recharts": "^2.x",
    "@tanstack/react-query": "^5.x"
  }
}
Estimated Costs (MVP)
Service	Tier	Cost
Supabase (PostgreSQL)	Free	$0
Upstash (Redis)	Free	$0
Railway (API)	Hobby	$5
Vercel (Frontend)	Hobby	$0
Total		~$5/month
Verification Plan
Manual Testing:

Search for "Jordan 4 Bred" → results appear
Click sneaker → prices from StockX, GOAT, FlightClub display
Check arbitrage page → opportunities with profit calculations
Price Collection:

Add 5 sneakers to tracking
Run collector manually
Verify prices stored in database
Check price chart shows data points
End-to-End Flow:

Search → Track → Wait for daily collection → View price history
Future Enhancements (Post-MVP)
User accounts and watchlists
Price drop alerts
Dewu + Amazon integration
More detailed arbitrage analysis
Historical price analytics