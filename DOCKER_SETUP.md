# Docker Setup Guide

This guide will help you run the entire application stack with a single command using Docker Compose.

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) installed on your machine
- [Docker Compose](https://docs.docker.com/compose/install/) (included with Docker Desktop)

## Quick Start

### 1. Configure Environment Variables

Copy the example environment file and fill in your credentials:

```bash
cp .env.example .env
```

📖 **See [ENV_SETUP.md](./ENV_SETUP.md)** for detailed environment variable documentation.

Edit `.env` and add your actual API keys and credentials:

```env
# Required: Supabase credentials
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-supabase-anon-key
SUPABASE_JWT_SECRET=your-supabase-jwt-secret

# Required: JWT secret
JWT_SECRET=your-super-secret-jwt-key-change-me

# Required: Reddit API credentials
REDDIT_CLIENT_ID=your-reddit-client-id
REDDIT_CLIENT_SECRET=your-reddit-client-secret
REDDIT_USERNAME=your-reddit-username
REDDIT_PASSWORD=your-reddit-password

# Required: LLM API key (Gemini or OpenAI)
LLM_PROVIDER=gemini
GEMINI_API_KEY=your-gemini-api-key

# Optional: Email service
RESEND_API_KEY=re_your-resend-api-key
RESEND_FROM_EMAIL=noreply@yourdomain.com
```

### 2. Start the Application

Run all services with a single command:

```bash
docker-compose up -d
```

This will start:
- **PostgreSQL** database on port 5432
- **Redis** for background jobs on port 6379
- **Backend API** on port 3001
- **Frontend** on port 3000

### 3. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001/api
- **API Health Check**: http://localhost:3001/api/health

### 4. View Logs

To see logs from all services:

```bash
docker-compose logs -f
```

To see logs from a specific service:

```bash
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
docker-compose logs -f redis
```

## Managing the Application

### Stop the Application

```bash
docker-compose down
```

### Stop and Remove All Data

**⚠️ Warning: This will delete all database data!**

```bash
docker-compose down -v
```

### Rebuild After Code Changes

If you make changes to the code:

```bash
docker-compose up -d --build
```

### Restart a Single Service

```bash
docker-compose restart backend
```

## Database Migrations

Migrations run automatically when the backend container starts. To run migrations manually:

```bash
docker-compose exec backend pnpm prisma migrate deploy
```

To create a new migration:

```bash
docker-compose exec backend pnpm prisma migrate dev --name your_migration_name
```

## Troubleshooting

### Backend won't start

1. Check if PostgreSQL and Redis are healthy:
   ```bash
   docker-compose ps
   ```

2. View backend logs:
   ```bash
   docker-compose logs backend
   ```

3. Ensure all required environment variables are set in `.env`

### Frontend shows API errors

1. Verify backend is running:
   ```bash
   curl http://localhost:3001/api/health
   ```

2. Check backend logs for errors:
   ```bash
   docker-compose logs -f backend
   ```

### Database connection issues

1. Check PostgreSQL is running:
   ```bash
   docker-compose ps postgres
   ```

2. Test database connection:
   ```bash
   docker-compose exec postgres psql -U postgres -d product_ideas_db -c "\dt"
   ```

### Redis connection issues

1. Check Redis is running:
   ```bash
   docker-compose ps redis
   ```

2. Test Redis connection:
   ```bash
   docker-compose exec redis redis-cli ping
   ```
   Should return `PONG`

### Port conflicts

If you get "port already in use" errors:

1. Check what's using the port:
   ```bash
   lsof -i :3000  # Frontend
   lsof -i :3001  # Backend
   lsof -i :5432  # PostgreSQL
   lsof -i :6379  # Redis
   ```

2. Stop the conflicting service or change the port in `docker-compose.yml`

## Development vs Production

This setup is optimized for local development. For production deployment:

1. Use proper secrets management (not `.env` files)
2. Enable HTTPS/TLS
3. Configure proper CORS settings
4. Use managed database and Redis services
5. Set up proper backup strategies
6. Configure resource limits
7. Use a reverse proxy (nginx/Traefik)

## Services Architecture

```
┌─────────────┐
│  Frontend   │ :3000
│   (nginx)   │
└──────┬──────┘
       │
       │ HTTP
       │
┌──────▼──────┐     ┌──────────┐
│   Backend   │────▶│   Redis  │ :6379
│  (NestJS)   │     │ (BullMQ) │
└──────┬──────┘     └──────────┘
       │
       │ PostgreSQL
       │
┌──────▼──────┐
│  PostgreSQL │ :5432
│  (Database) │
└─────────────┘
```

## Next Steps

1. Sign up for a Supabase account at https://supabase.com
2. Create a new project and get your credentials
3. Get a free Gemini API key at https://aistudio.google.com/app/apikey
4. Set up Reddit API credentials at https://www.reddit.com/prefs/apps
5. Configure your `.env` file with these credentials
6. Run `docker-compose up -d` and start building!

## Additional Commands

### Access PostgreSQL directly

```bash
docker-compose exec postgres psql -U postgres -d product_ideas_db
```

### Access Redis CLI

```bash
docker-compose exec redis redis-cli
```

### View container resource usage

```bash
docker stats
```

### Clean up unused Docker resources

```bash
docker system prune -a
```

## Support

If you encounter issues:

1. Check the logs: `docker-compose logs -f`
2. Verify environment variables are set correctly
3. Ensure Docker has enough resources allocated
4. Try rebuilding: `docker-compose up -d --build`