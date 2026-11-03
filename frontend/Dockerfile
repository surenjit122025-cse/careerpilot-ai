# ==============================================================================
# CareerPilot AI — Frontend Production Dockerfile (Multi-Stage Build)
# ==============================================================================

# Stage 1: Build Application
FROM node:20-alpine AS builder

WORKDIR /app

# Install build dependencies
COPY package*.json ./
RUN npm ci || npm install

# Build arguments for production API and ML routing
ARG VITE_API_BASE_URL=/api
ARG VITE_ML_BASE_URL=/ai
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_ML_BASE_URL=$VITE_ML_BASE_URL

# Copy source code and build production distribution
COPY . .
RUN npm run build

# Stage 2: Production Nginx Server
FROM nginx:1.27-alpine AS runner

# Remove default nginx static assets
RUN rm -rf /usr/share/nginx/html/*

# Copy custom Nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy compiled static assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose standard HTTP port
EXPOSE 80

# Production Health Check
HEALTHCHECK --interval=15s --timeout=5s --retries=3 --start-period=5s \
  CMD wget --no-verbose --tries=1 --spider http://localhost:80/healthz || exit 1

# Start Nginx in foreground
CMD ["nginx", "-g", "daemon off;"]
