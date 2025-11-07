-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "supabaseId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_ideas" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "pitch" TEXT NOT NULL,
    "painPoint" TEXT NOT NULL,
    "targetAudience" TEXT,
    "source" TEXT NOT NULL,
    "sourceUrl" TEXT,
    "score" INTEGER NOT NULL DEFAULT 0,
    "category" TEXT NOT NULL DEFAULT 'general',
    "isNew" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_ideas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "email_subscriptions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "categories" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "active" BOOLEAN NOT NULL DEFAULT true,
    "unsubscribeToken" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "email_subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reddit_posts" (
    "id" TEXT NOT NULL,
    "redditId" TEXT NOT NULL,
    "subreddit" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "url" TEXT,
    "author" TEXT,
    "upvotes" INTEGER NOT NULL DEFAULT 0,
    "numComments" INTEGER NOT NULL DEFAULT 0,
    "engagement" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "processed" BOOLEAN NOT NULL DEFAULT false,
    "processedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reddit_posts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_supabaseId_key" ON "users"("supabaseId");

-- CreateIndex
CREATE INDEX "product_ideas_category_idx" ON "product_ideas"("category");

-- CreateIndex
CREATE INDEX "product_ideas_createdAt_idx" ON "product_ideas"("createdAt" DESC);

-- CreateIndex
CREATE INDEX "product_ideas_score_idx" ON "product_ideas"("score" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "email_subscriptions_unsubscribeToken_key" ON "email_subscriptions"("unsubscribeToken");

-- CreateIndex
CREATE INDEX "email_subscriptions_userId_idx" ON "email_subscriptions"("userId");

-- CreateIndex
CREATE INDEX "email_subscriptions_active_idx" ON "email_subscriptions"("active");

-- CreateIndex
CREATE UNIQUE INDEX "reddit_posts_redditId_key" ON "reddit_posts"("redditId");

-- CreateIndex
CREATE INDEX "reddit_posts_subreddit_idx" ON "reddit_posts"("subreddit");

-- CreateIndex
CREATE INDEX "reddit_posts_processed_idx" ON "reddit_posts"("processed");

-- CreateIndex
CREATE INDEX "reddit_posts_createdAt_idx" ON "reddit_posts"("createdAt" DESC);

-- AddForeignKey
ALTER TABLE "email_subscriptions" ADD CONSTRAINT "email_subscriptions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
