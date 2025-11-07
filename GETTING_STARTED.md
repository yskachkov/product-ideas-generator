# Getting Started

Welcome to the Product Ideas Generator! This guide will help you get up and running quickly.

## What You Have

A complete full-stack SaaS application with:
- Modern React frontend with TailwindCSS
- NestJS backend with PostgreSQL
- AI-powered idea generation using OpenAI
- Reddit data integration
- Email notification system
- Automated background jobs

## Quick Start (3 Steps)

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Set Up Environment Variables

Follow the [SETUP_GUIDE.md](./SETUP_GUIDE.md) to get your API keys and configure:
- `backend/.env` (copy from `backend/.env.example`)
- `frontend/.env` (copy from `frontend/.env.example`)

### 3. Initialize Database & Run

```bash
# Set up database
cd backend
pnpm prisma generate
pnpm prisma migrate dev
cd ..

# Run the app
pnpm dev
```

Visit http://localhost:5173 to see your app!

## File Structure

```
📦 product-ideas-generator
├── 📂 frontend/          # React + TypeScript
│   ├── src/
│   │   ├── pages/       # Landing, Dashboard, Login, Register, etc.
│   │   ├── lib/         # API clients
│   │   └── stores/      # State management
│   └── .env.example
│
├── 📂 backend/           # NestJS + Prisma
│   ├── src/
│   │   ├── reddit/      # Reddit API integration
│   │   ├── llm/         # OpenAI integration
│   │   ├── ideas/       # Product ideas logic
│   │   ├── email/       # Email service
│   │   └── jobs/        # Background jobs
│   ├── prisma/
│   │   └── schema.prisma
│   └── .env.example
│
├── 📂 shared/            # Shared TypeScript types
│
├── 📄 README.md          # Full documentation
├── 📄 SETUP_GUIDE.md     # Detailed setup steps
├── 📄 PROMPTS.md         # AI prompts documentation
└── 📄 PROJECT_SUMMARY.md # What was built
```

## Important Commands

```bash
# Development
pnpm dev              # Run both frontend & backend
pnpm dev:frontend     # Run only frontend
pnpm dev:backend      # Run only backend

# Build
pnpm build            # Build both for production

# Database
cd backend
pnpm prisma:studio    # Open Prisma Studio (DB GUI)
pnpm prisma:migrate   # Create new migration
```

## Documentation

- **[README.md](./README.md)** - Complete technical documentation
- **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** - Step-by-step setup instructions
- **[PROMPTS.md](./PROMPTS.md)** - AI prompts used and their analysis
- **[PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)** - What was built and why

## Need Help?

1. Check the [SETUP_GUIDE.md](./SETUP_GUIDE.md) troubleshooting section
2. Review the [README.md](./README.md) for detailed API documentation
3. Look at the code comments in the source files

## What's Next?

1. **Get API Keys**: Follow SETUP_GUIDE.md to get your Reddit, OpenAI, and Resend API keys
2. **Configure Environment**: Set up your `.env` files
3. **Create Supabase Project**: Free tier available at supabase.com
4. **Run the App**: Use `pnpm dev` to start developing
5. **Test Features**: Create an account, view ideas, subscribe to emails
6. **Review Code**: Explore the codebase to understand the architecture

## Key Features to Test

- ✅ User registration and login
- ✅ Browse product ideas with category filters
- ✅ Subscribe to email notifications
- ✅ Background jobs (check backend logs every 3 hours)
- ✅ Email templates (check your inbox after subscribing)

Happy building! 🚀
