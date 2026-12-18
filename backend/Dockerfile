# 1. Install all dependencies (dev ones are needed to build)
FROM node:24-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# 2. Generate the Prisma client and compile TypeScript
FROM deps AS build
COPY . .
RUN rm -f *.tsbuildinfo \
 && DATABASE_URL="postgresql://build:build@localhost:5432/build" npx prisma generate \
 && npm run build \
 && npm run build:scripts

# 3. Final image: compiled code + production dependencies only
FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev

COPY --from=build /app/dist ./dist
# Compiled maintenance scripts (seed, posts, user)
COPY --from=build /app/dist-scripts ./dist-scripts
COPY prisma ./prisma
COPY prisma7.config.ts ./

USER node
EXPOSE 8080
CMD ["node", "dist/main.js"]