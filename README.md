# PropertyFinder - Singapore Property Listing Platform

[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-5.22-2D3748?style=flat-square&logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=flat-square&logo=postgresql)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

A full-stack property listing website inspired by PropertyGuru Singapore, built with Next.js 14, TypeScript, Prisma, and PostgreSQL.

**🚀 Live Demo:** [https://propertyfinder-sg.netlify.app](https://propertyfinder-sg.netlify.app)

![PropertyFinder Screenshot](https://via.placeholder.com/800x400?text=PropertyFinder+Screenshot)

## Features

- **Property Search**: Advanced search with filters for location, price, property type, bedrooms, bathrooms, and more
- **Property Listings**: Grid/list view with property cards showing key details
- **Property Details**: Comprehensive property pages with image gallery, amenities, nearby places, and agent info
- **User Authentication**: Email/password and Google OAuth login
- **Favorites**: Save properties to your watchlist
- **Admin Panel**: Manage properties, users, and agents
- **Responsive Design**: Mobile-first, works on all devices
- **SEO Optimized**: Server-side rendering with metadata and structured data

## Tech Stack

| Category | Technology |
|----------|------------|
| Frontend | Next.js 14 (App Router), React 18, TypeScript |
| Styling | Tailwind CSS, Radix UI components |
| State | React Query (TanStack), Zustand |
| Backend | Next.js API Routes |
| Database | PostgreSQL with Prisma ORM |
| Auth | NextAuth.js (Google OAuth + Credentials) |
| Maps | Mapbox GL JS |
| Images | Cloudinary |

## Prerequisites

- Node.js 18+ or 20+
- pnpm (recommended) or npm
- PostgreSQL database
- Docker (optional, for local development)

## Getting Started

### 1. Clone and Install

```bash
git clone <repository-url>
cd propertyfinder
pnpm install
```

### 2. Environment Setup

Copy the example environment file and fill in your values:

```bash
cp .env.example .env
```

Required environment variables:

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/propertyfinder"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"

# Google OAuth (optional)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Mapbox
NEXT_PUBLIC_MAPBOX_TOKEN="your-mapbox-token"

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

### 3. Database Setup

**Option A: Using Docker (Recommended)**

```bash
docker-compose up -d
```

**Option B: Local PostgreSQL**

Create a PostgreSQL database and update `DATABASE_URL` in `.env`.

### 4. Initialize Database

```bash
# Generate Prisma client
pnpm db:generate

# Run migrations
pnpm db:push

# Seed with sample data (120+ properties)
pnpm db:seed
```

### 5. Run Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
propertyfinder/
├── app/                    # Next.js App Router pages
│   ├── (auth)/             # Auth pages (login, register)
│   ├── (main)/             # Main pages (home, search, properties)
│   ├── admin/              # Admin dashboard
│   └── api/                # API routes
├── components/             # React components
│   ├── ui/                 # Base UI components
│   ├── layout/             # Layout components
│   ├── property/           # Property components
│   ├── search/             # Search components
│   └── map/                # Map components
├── lib/                    # Utility functions and configs
├── hooks/                  # Custom React hooks
├── stores/                 # Zustand stores
├── types/                  # TypeScript types
├── prisma/                 # Database schema and seeds
└── public/                 # Static assets
```

## Available Scripts

```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint
pnpm db:generate  # Generate Prisma client
pnpm db:push      # Push schema to database
pnpm db:migrate   # Run migrations
pnpm db:seed      # Seed database
pnpm db:studio    # Open Prisma Studio
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/[...nextauth]` - NextAuth handlers

### Properties
- `GET /api/properties` - List properties
- `GET /api/properties/[id]` - Get property details
- `POST /api/properties` - Create property (Agent/Admin)
- `PUT /api/properties/[id]` - Update property
- `DELETE /api/properties/[id]` - Delete property

### Search
- `GET /api/search` - Search properties with filters

### Favorites
- `GET /api/favorites` - Get user's favorites
- `POST /api/favorites` - Add to favorites
- `DELETE /api/favorites?propertyId=xxx` - Remove from favorites

## Test Accounts

After running the seed script:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@propertyfinder.sg | admin123 |
| Agent | (various) | agent123 |
| User | (various) | user123 |

## Deployment

### Netlify (Current)

The app is deployed on Netlify with:
- Automatic builds from GitHub
- Serverless functions for API routes
- Edge caching for static assets

### Vercel (Alternative)

1. Push to GitHub
2. Connect to Vercel
3. Add environment variables
4. Deploy

### Docker

```bash
docker build -t propertyfinder .
docker run -p 3000:3000 propertyfinder
```

## Architecture

```
┌─────────────────────────────────────────────────┐
│                   Netlify                        │
│  ┌─────────────────┐  ┌─────────────────────┐   │
│  │  Next.js SSR    │  │  API Routes         │   │
│  │  (Edge/Node)    │  │  (Serverless)       │   │
│  └─────────────────┘  └──────────┬──────────┘   │
└──────────────────────────────────┼──────────────┘
                                   │
           ┌───────────────────────┼───────────────────────┐
           │                       │                       │
    ┌──────▼──────┐        ┌───────▼───────┐       ┌──────▼──────┐
    │  PostgreSQL │        │    Redis      │       │ Cloudinary  │
    │   (Neon)    │        │   (optional)  │       │  (Images)   │
    └─────────────┘        └───────────────┘       └─────────────┘
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details.
