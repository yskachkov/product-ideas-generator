# Product Ideas Generator

A SaaS platform that helps beginner founders discover product ideas by analyzing Reddit discussions. The system monitors popular subreddits, extracts user pain points, and uses AI to generate viable product ideas with scoring.

## Features

- 🔍 **Reddit Integration**: Monitors popular subreddits where users discuss problems
- 🤖 **AI-Powered Analysis**: Uses OpenAI GPT to generate product ideas from discussions
- 📊 **Viability Scoring**: Scores ideas based on pain level, willingness to pay, competition, and TAM
- 📧 **Email Digests**: Daily email notifications with personalized idea recommendations
- 🎯 **Category Filtering**: Filter ideas by category (devtools, health, education, etc.)
- ⚡ **Background Jobs**: Automated data collection every 3 hours, daily email digests

## Tech Stack

### Frontend
- React 18 + TypeScript
- Vite
- TailwindCSS
- React Router
- TanStack Query (React Query)
- Zustand (state management)
- Supabase Client

### Backend
- NestJS
- TypeScript
- Prisma ORM
- PostgreSQL (Supabase)
- OpenAI API
- Reddit API (snoowrap)
- Resend (email service)

### Infrastructure
- Supabase (Auth + Database)
- Redis (optional, for background jobs)

## Prerequisites

### Option 1: Docker (Recommended - Easiest Setup)

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose
- See **[DOCKER_SETUP.md](./DOCKER_SETUP.md)** for quick Docker installation

### Option 2: Local Development

- Node.js >= 18.0.0
- pnpm >= 8.0.0
- PostgreSQL database (or Supabase account)
- Redis server (for background jobs)
- Reddit API credentials
- Gemini or OpenAI API key
- Resend API key (optional, for emails)
- Supabase account

## Project Structure

```
product-ideas-generator/
├── frontend/          # React + TypeScript frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── lib/      # API clients, utilities
│   │   ├── stores/   # Zustand stores
│   │   └── types/    # TypeScript types
│   └── package.json
├── backend/          # NestJS backend
│   ├── src/
│   │   ├── prisma/   # Database service
│   │   ├── auth/     # Supabase authentication
│   │   ├── reddit/   # Reddit API integration
│   │   ├── llm/      # OpenAI integration
│   │   ├── ideas/    # Product ideas logic
│   │   ├── email/    # Email service
│   │   ├── subscriptions/ # Email subscriptions
│   │   └── jobs/     # Background jobs
│   ├── prisma/       # Prisma schema & migrations
│   └── package.json
├── package.json      # Root package
└── pnpm-workspace.yaml
```

## Quick Start with Docker 🐳

**The easiest way to get started:**

```bash
# 1. Clone the repository
git clone <repository-url>
cd product-ideas-generator

# 2. Copy and configure environment variables
cp .env.example .env
# Edit .env and add your API keys

# 3. Start everything with one command
docker-compose up -d

# 4. Access the app
# Frontend: http://localhost:3000
# Backend: http://localhost:3001/api
```

That's it!

📖 **Documentation:**
- [DOCKER_SETUP.md](./DOCKER_SETUP.md) - Complete Docker guide
- [ENV_SETUP.md](./ENV_SETUP.md) - Environment variables explained

---

## Manual Setup Instructions (Local Development)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd product-ideas-generator
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Project Settings > API
3. Copy your Project URL and anon/public key
4. Go to Project Settings > Database and copy the connection string

### 4. Set Up Reddit API

1. Go to [reddit.com/prefs/apps](https://www.reddit.com/prefs/apps)
2. Create a new app (script type)
3. Note your client ID and secret

### 5. Get API Keys

- **OpenAI**: Get API key from [platform.openai.com](https://platform.openai.com)
- **Resend**: Get API key from [resend.com](https://resend.com)

### 6. Configure Environment Variables

#### Backend (.env)

Create `backend/.env`:

```env
# Database
DATABASE_URL="postgresql://postgres:password@db.xxx.supabase.co:5432/postgres?schema=public"

# Supabase
SUPABASE_URL="https://xxx.supabase.co"
SUPABASE_KEY="your-supabase-anon-key"
SUPABASE_JWT_SECRET="your-jwt-secret"

# Reddit API
REDDIT_CLIENT_ID="your-client-id"
REDDIT_CLIENT_SECRET="your-client-secret"
REDDIT_USERNAME="your-reddit-username"
REDDIT_PASSWORD="your-reddit-password"
REDDIT_USER_AGENT="ProductIdeasGenerator/1.0"

# OpenAI
OPENAI_API_KEY="sk-..."

# Resend Email
RESEND_API_KEY="re_..."
RESEND_FROM_EMAIL="noreply@yourdomain.com"

# Redis (optional)
REDIS_HOST="localhost"
REDIS_PORT="6379"

# Application
PORT=3001
NODE_ENV="development"
FRONTEND_URL="http://localhost:5173"
```

#### Frontend (.env)

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:3001/api
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 7. Set Up Database

```bash
cd backend
pnpm prisma generate
pnpm prisma migrate dev --name init
```

### 8. Run the Application

#### Development Mode (both frontend and backend)

From the root directory:

```bash
pnpm dev
```

Or run separately:

```bash
# Terminal 1 - Backend
pnpm dev:backend

# Terminal 2 - Frontend
pnpm dev:frontend
```

#### Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001/api
- API Health Check: http://localhost:3001/api/health

### 9. Build for Production

```bash
# Build both
pnpm build

# Or separately
pnpm build:frontend
pnpm build:backend
```

## API Endpoints

### Ideas
- `GET /api/ideas` - Get all product ideas (with optional category filter)
  - Query params: `category` (optional)

### Subscriptions
- `POST /api/subscriptions` - Create email subscription
- `PATCH /api/subscriptions` - Update subscription preferences
- `GET /api/subscriptions/me` - Get current user's subscription
- `DELETE /api/subscriptions/:token` - Unsubscribe via token

### Health
- `GET /api/health` - API health check

## Background Jobs

The system runs several automated jobs:

1. **Reddit Data Collection** - Every 3 hours at :00
2. **Idea Generation** - Every 3 hours at :15 (after data collection)
3. **Daily Email Digests** - Daily at 9 AM UTC
4. **Mark Old Ideas** - Daily at midnight UTC (removes "NEW" badge after 2 days)

## Database Schema

- **users** - User accounts (synced with Supabase Auth)
- **product_ideas** - Generated product ideas
- **email_subscriptions** - Email subscription preferences
- **reddit_posts** - Cached Reddit posts

## Development Tips

### Prisma Studio

View/edit database:

```bash
cd backend
pnpm prisma:studio
```

### Manual Job Triggers

You can manually trigger background jobs during development by calling the job service methods.

### Testing Email Templates

The email templates are HTML-based. Check the `email.service.ts` for the template structure.

## Deployment

### Backend

1. Set up PostgreSQL database (or use Supabase)
2. Set environment variables
3. Run migrations: `pnpm prisma migrate deploy`
4. Start: `pnpm start:prod`

### Frontend

1. Build: `pnpm build:frontend`
2. Serve the `frontend/dist` folder with any static hosting service

## Troubleshooting

### Database Connection Issues
- Verify DATABASE_URL is correct
- Ensure Supabase project is active
- Check firewall/network settings

### Reddit API Rate Limits
- The app fetches ~25-30 posts every 3 hours
- Adjust `TARGET_SUBREDDITS` array to reduce API calls

### OpenAI API Costs
- The app uses GPT-3.5-turbo for cost efficiency
- Each idea generation + scoring = ~2-3 API calls
- Monitor usage at platform.openai.com

## Contributing

This is a test project. Feel free to fork and modify.

## License

MIT
