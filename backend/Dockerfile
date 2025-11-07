# Backend Dockerfile
FROM node:22-alpine AS base

# Install pnpm globally
RUN npm install -g pnpm@latest

# Set working directory
WORKDIR /app

# Copy root package files for workspace setup
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Copy backend package files
COPY backend/package.json ./backend/
COPY shared/package.json ./shared/

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy backend source code
COPY backend ./backend
COPY shared ./shared

# Generate Prisma Client
WORKDIR /app/backend
RUN pnpm prisma generate

# Build backend
RUN pnpm build

# Production stage
FROM node:22-alpine AS production

RUN npm install -g pnpm@latest

WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY backend/package.json ./backend/
COPY shared/package.json ./shared/

# Install all dependencies (we need prisma CLI for generate and migrate)
RUN pnpm install --frozen-lockfile

# Copy built application and prisma schema
COPY --from=base /app/backend/dist ./backend/dist
COPY --from=base /app/backend/prisma ./backend/prisma

# Generate Prisma client in production stage
WORKDIR /app/backend
RUN pnpm prisma generate

# Expose port
EXPOSE 3001

# Start application
CMD ["sh", "-c", "pnpm prisma migrate deploy && node dist/main.js"]