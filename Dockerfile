# ─── Stage 1: Build the React frontend ───────────────────────────────────────
FROM node:22-alpine AS build-frontend
WORKDIR /app/frontend

COPY frontend/package*.json ./
RUN npm install

COPY frontend/ ./

# No VITE_API_URL set → axios will use relative paths (same Cloud Run origin)
RUN npm run build

# ─── Stage 2: Production image ────────────────────────────────────────────────
FROM node:22-alpine
WORKDIR /app

# Install backend deps
COPY backend/package*.json ./backend/
RUN cd backend && npm install --omit=dev

# Copy backend source
COPY backend/ ./backend/

# Copy built frontend from Stage 1
COPY --from=build-frontend /app/frontend/dist ./frontend/dist

# Make entrypoint executable
RUN chmod +x /app/backend/entrypoint.sh

ENV PORT=8080
EXPOSE 8080

ENTRYPOINT ["/app/backend/entrypoint.sh"]
