# RAZY Connect API — Railway / any Docker host.
# Build context is the repo root (railway.json points here), so paths are
# repo-relative. Railway injects PORT; the app listens on it.
FROM node:20-alpine AS build
WORKDIR /app
COPY apps/api/package.json apps/api/package-lock.json* ./
RUN npm install --no-audit --no-fund
COPY apps/api/tsconfig.json ./
COPY apps/api/src ./src
RUN npm run build && npm prune --omit=dev

FROM node:20-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY apps/api/package.json ./
EXPOSE 4000
CMD ["node", "dist/index.js"]
