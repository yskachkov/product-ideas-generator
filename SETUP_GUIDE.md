# Quick Setup Guide

Follow these steps to get the Product Ideas Generator running locally in under 10 minutes.

## Step 1: Prerequisites Check

Ensure you have installed:
- [x] Node.js 18+ (`node --version`)
- [x] pnpm 8+ (`pnpm --version`)

If not installed:
```bash
# Install pnpm
npm install -g pnpm
```

## Step 2: Install Dependencies

```bash
pnpm install
```

## Step 3: Set Up Supabase (5 minutes)

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project (choose a region close to you)
3. Wait for the project to finish setting up (~2 minutes)
4. Go to **Project Settings** > **API**
   - Copy the **Project URL** (looks like `https://xxx.supabase.co`)
   - Copy the **anon public** key
5. Go to **Project Settings** > **Database**
   - Copy the **Connection string** (choose "URI" format)
   - Replace `[YOUR-PASSWORD]` with your database password

## Step 4: Get API Keys

### Reddit API
1. Go to [reddit.com/prefs/apps](https://www.reddit.com/prefs/apps)
2. Click "create app" or "create another app"
3. Fill in:
   - Name: `Product Ideas Generator`
   - Type: `script`
   - Redirect URI: `http://localhost`
4. Copy the **client ID** (under the app name) and **secret**

### OpenAI API
1. Go to [platform.openai.com](https://platform.openai.com)
2. Create account or sign in
3. Go to API keys section
4. Create new API key and copy it (starts with `sk-`)

### Resend API
1. Go to [resend.com](https://resend.com)
2. Sign up for free account
3. Go to API Keys
4. Create new API key and copy it (starts with `re_`)

## Step 5: Configure Environment Variables

### Backend

Create `backend/.env` (copy from `.env.example` and fill in):

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` and fill in your keys:

```env
# Paste your Supabase connection string
DATABASE_URL="postgresql://postgres:password@db.xxx.supabase.co:5432/postgres"

# Paste your Supabase URL and anon key
SUPABASE_URL="https://xxx.supabase.co"
SUPABASE_KEY="your-anon-key"

# Paste your Reddit credentials
REDDIT_CLIENT_ID="your-client-id"
REDDIT_CLIENT_SECRET="your-secret"
REDDIT_USERNAME="your-reddit-username"
REDDIT_PASSWORD="your-reddit-password"

# Paste your OpenAI API key
OPENAI_API_KEY="sk-..."

# Paste your Resend API key
RESEND_API_KEY="re_..."
RESEND_FROM_EMAIL="onboarding@resend.dev"  # Use this for testing

# Keep these as-is
FRONTEND_URL="http://localhost:5173"
PORT=3001
```

### Frontend

Create `frontend/.env`:

```bash
cp frontend/.env.example frontend/.env
```

Edit `frontend/.env`:

```env
VITE_API_URL=http://localhost:3001/api
VITE_SUPABASE_URL=https://xxx.supabase.co  # Same as backend
VITE_SUPABASE_ANON_KEY=your-anon-key      # Same as backend
```

## Step 6: Set Up Database

```bash
cd backend
pnpm prisma generate
pnpm prisma migrate dev --name init
cd ..
```

You should see: "Your database is now in sync with your schema."

## Step 7: Start the Application

From the root directory:

```bash
pnpm dev
```

This will start both frontend and backend.

## Step 8: Test the Application

1. Open http://localhost:5173 in your browser
2. Click "Get Started" to register
3. Create an account with your email
4. You'll be redirected to the dashboard

**Note**: The dashboard will be empty initially because no ideas have been generated yet.

## Step 9: Generate Initial Data (Optional)

To test with data, you can manually trigger the Reddit fetch:

1. The background job will run automatically every 3 hours
2. Or you can restart the backend after a few minutes of running

## Troubleshooting

### "Connection refused" error
- Make sure both frontend and backend are running
- Check that ports 3001 and 5173 are not in use

### Database connection error
- Verify your DATABASE_URL is correct
- Check that your Supabase project is active
- Ensure your IP is allowed (Supabase auto-allows all by default)

### "Invalid API key" for OpenAI/Reddit
- Double-check you copied the full key
- Ensure no extra spaces in .env file
- For Reddit, verify username/password are correct

### Can't log in
- Check browser console for errors
- Verify VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are correct
- Try incognito mode to rule out cache issues

### Prisma "Environment variable not found: DATABASE_URL"
- Make sure the variable in your `.env` is named exactly `DATABASE_URL` (not `DIRECT_URL` or other)
- Use the direct connection string (port 5432, not 6543 with pgbouncer)
- Delete `prisma.config.ts` if it exists - it's not needed

## Next Steps

- Wait for background jobs to fetch Reddit data (runs every 3 hours)
- Or manually test the idea generation by adding Reddit posts to the database
- Configure email preferences in the app
- Explore the Ideas feed with category filters

## Development Mode Features

- Hot reload for both frontend and backend
- Auto-recompile on file changes
- Database changes via Prisma Studio: `cd backend && pnpm prisma:studio`

Enjoy using Product Ideas Generator! 🚀
