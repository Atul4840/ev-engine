# -------- Base image --------
FROM node:20-alpine AS base
WORKDIR /app

# -------- Dependencies --------
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

# -------- Build --------
FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
RUN npm run build

# -------- Runtime --------
FROM node:20-alpine AS runner
WORKDIR /app

# Copy the entire app from build stage
COPY --from=build /app ./

EXPOSE 3000

# Run migrations (dev mode) and start app
CMD ["sh", "-c", "npx prisma migrate dev --name init && node dist/main.js"]
