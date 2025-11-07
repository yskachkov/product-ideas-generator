# Environment Variables Setup Guide

This document explains the environment variable management structure for this project.

## Overview

The project has different environment files for different use cases:

```
product-ideas-generator/
├── .env.example           # For Docker Compose setup (ROOT)
├── .env                   # Your actual Docker env (gitignored)
├── backend/
│   ├── .env.example      # For local backend development
│   └── .env              # Your actual backend env (gitignored)
└── frontend/
    ├── .env.example      # For local frontend development
    └── .env              # Your actual frontend env (gitignored)
```

## Which Setup Should I Use?

### Option 1: Docker (Recommended)

**Use this if**: You want the easiest setup with no local installations needed.

**Environment file**: `.env` (root level)

**Steps**:
1. Copy the example file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your API keys

3. Start everything:
   ```bash
   docker-compose up -d
   ```

**What you get**:
- PostgreSQL database (no local installation needed)
- Redis for background jobs (no local installation needed)
- Backend API on port 3001
- Frontend on port 3000

---

### Option 2: Local Development

**Use this if**: You want to develop locally with hot-reloading and debugging.

**Environment files**: `backend/.env` + `frontend/.env`

**Steps**:

1. **Set up Backend**:
   ```bash
   cd backend
   cp .env.example .env
   # Edit backend/.env with your values
   ```

2. **Set up Frontend**:
   ```bash
   cd frontend
   cp .env.example .env
   # Edit frontend/.env with your values
   ```

3. **Prerequisites** (you need to install these locally):
   - PostgreSQL database running
   - Redis server running (for background jobs)
   - Node.js >= 18
   - pnpm >= 8

4. **Run the application**:
   ```bash
   # From root directory
   pnpm dev

   # Or separately:
   pnpm dev:backend  # Terminal 1
   pnpm dev:frontend # Terminal 2
   ```

---

## Environment Variables Explained

### Docker Setup (.env at root)

```bash
# ============================================
# DOCKER ENVIRONMENT VARIABLES
# ============================================

# Supabase (Required)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-supabase-anon-key
SUPABASE_JWT_SECRET=your-supabase-jwt-secret

# JWT Secret (Required)
JWT_SECRET=your-super-secret-jwt-key-change-me

# Reddit API (Required)
REDDIT_CLIENT_ID=your-reddit-client-id
REDDIT_CLIENT_SECRET=your-reddit-client-secret
REDDIT_USERNAME=your-reddit-username
REDDIT_PASSWORD=your-reddit-password

# LLM Provider (Required - choose one)
LLM_PROVIDER=gemini
GEMINI_API_KEY=your-gemini-api-key
# OR
OPENAI_API_KEY=sk-your-openai-api-key

# Email (Optional - for email digests)
RESEND_API_KEY=re_your-resend-api-key
RESEND_FROM_EMAIL=noreply@yourdomain.com
```

**Note**: PostgreSQL and Redis are automatically configured by docker-compose.

---

### Local Backend (.env in backend/)

```bash
# Database (Required - must be running locally)
DATABASE_URL="postgresql://user:password@localhost:5432/product_ideas_db?schema=public"

# Supabase (Required)
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_KEY="your-supabase-anon-key"
SUPABASE_JWT_SECRET="your-supabase-jwt-secret"

# Reddit API (Required)
REDDIT_CLIENT_ID="your-reddit-client-id"
REDDIT_CLIENT_SECRET="your-reddit-client-secret"
REDDIT_USERNAME="your-reddit-username"
REDDIT_PASSWORD="your-reddit-password"

# LLM Configuration (Required)
LLM_PROVIDER="gemini"
GEMINI_API_KEY="your-gemini-api-key"

# Redis (Required for background jobs - must be running locally)
REDIS_HOST="localhost"
REDIS_PORT="6379"

# Application
PORT=3001
NODE_ENV="development"
JWT_SECRET="your-jwt-secret-key"
FRONTEND_URL="http://localhost:5173"
```

---

### Local Frontend (.env in frontend/)

```bash
# API URL (points to local backend)
VITE_API_URL=http://localhost:3001/api

# Supabase (Required)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

---

## Getting API Keys

### Required Services

1. **Supabase** (Free tier available)
   - Go to https://supabase.com
   - Create a new project
   - Get credentials from Project Settings > API

2. **Reddit API** (Free)
   - Go to https://www.reddit.com/prefs/apps
   - Create a script app
   - Note your client ID and secret

3. **Gemini API** (Free tier - Recommended)
   - Go to https://aistudio.google.com/app/apikey
   - Create an API key
   - Free tier: 10 requests/minute, 250 requests/day

### Optional Services

4. **OpenAI API** (Paid alternative to Gemini)
   - Go to https://platform.openai.com
   - Requires payment setup

5. **Resend Email** (For email digests)
   - Go to https://resend.com
   - Free tier: 100 emails/day

---

## Quick Reference

### Docker Setup
```bash
# 1. Setup
cp .env.example .env
# Edit .env

# 2. Start
docker-compose up -d

# 3. View logs
docker-compose logs -f

# 4. Stop
docker-compose down
```

### Local Setup
```bash
# 1. Setup
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# Edit both files

# 2. Install dependencies
pnpm install

# 3. Database setup
cd backend
pnpm prisma generate
pnpm prisma migrate dev

# 4. Start (from root)
pnpm dev
```

---

## Common Issues

### "Can't find .env file"

**Problem**: The application can't find environment variables.

**Solution**:
- **For Docker**: Make sure `.env` exists at the root level (copy from `.env.example`)
- **For Local Dev**: Make sure both `backend/.env` and `frontend/.env` exist

### "Database connection failed"

**Problem**: Can't connect to PostgreSQL.

**Solution**:
- **For Docker**: Run `docker-compose ps` to check if postgres service is running
- **For Local Dev**: Make sure PostgreSQL is installed and running on port 5432

### "Redis connection failed"

**Problem**: Background jobs won't work without Redis.

**Solution**:
- **For Docker**: Redis is included, check with `docker-compose ps`
- **For Local Dev**: Install and start Redis: `brew install redis && brew services start redis`

### Variables not updating

**Problem**: Changed .env but nothing happens.

**Solution**:
- **For Docker**: Restart containers: `docker-compose restart`
- **For Local Dev**: Restart the dev servers (Ctrl+C and run `pnpm dev` again)

---

## Security Notes

⚠️ **Never commit .env files to version control!**

The following files are gitignored:
- `.env` (root)
- `backend/.env`
- `frontend/.env`

Only `.env.example` files should be committed as templates.

---

## Migration Between Setups

### From Local Dev to Docker

1. Copy your existing environment values to root `.env`:
   ```bash
   cp backend/.env .env
   # Manually add frontend values if needed
   ```

2. Start Docker:
   ```bash
   docker-compose up -d
   ```

### From Docker to Local Dev

1. Split root `.env` into backend and frontend:
   ```bash
   cp .env backend/.env
   # Edit backend/.env to match backend/.env.example structure

   # Create frontend/.env with Supabase values
   # from backend/.env
   ```

2. Install local prerequisites (PostgreSQL, Redis)

3. Start local dev:
   ```bash
   pnpm dev
   ```

---

## Summary

| Setup | Env File Location | Prerequisites | Best For |
|-------|------------------|---------------|----------|
| Docker | `.env` (root) | Docker only | Quick start, production-like environment |
| Local Dev | `backend/.env`<br>`frontend/.env` | Node, PostgreSQL, Redis | Active development, debugging |

Choose the setup that matches your workflow!