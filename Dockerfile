
# Use official Node.js image as base
FROM node:22.12.0-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat bash curl git
WORKDIR /app
# Install pnpm
RUN corepack enable && corepack prepare pnpm@8.15.4 --activate
# Copy package files and install dependencies
COPY package.json ./
RUN pnpm install

# Build stage
FROM base AS builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@8.15.4 --activate
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NODE_ENV=production
ENV PAYLOAD_CONFIG_PATH=src/payload.config.ts
ENV NEXT_PUBLIC_SERVER_URL=http://localhost:3000
ENV NEXT_PUBLIC_PAYLOAD_URL=http://localhost:3000/api
ENV PAYLOAD_SECRET=your-secret-key-here
ENV POSTGRES_URL=postgres://postgres:postgres@postgres:5432/mydb
RUN pnpm run build

# Production image
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
# Create user
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
# Copy only necessary files
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/package.json ./
COPY --from=builder --chown=nextjs:nodejs /app/pnpm-lock.yaml ./
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
