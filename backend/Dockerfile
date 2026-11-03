# ==============================================================================
# CareerPilot AI — Backend API Production Dockerfile (Multi-Stage Build)
# ==============================================================================

# Stage 1: Install Production Dependencies
FROM node:20-alpine AS deps

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev || npm install --omit=dev

# Stage 2: Production Runtime
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

# Create secure non-root user and group
RUN addgroup -g 10001 -S nodejs && \
    adduser -u 10001 -S nodejs -G nodejs

# Create uploads storage directories with ownership
RUN mkdir -p uploads/resumes && \
    chown -R nodejs:nodejs /app

# Copy production node_modules from deps stage
COPY --from=deps --chown=nodejs:nodejs /app/node_modules ./node_modules

# Copy application source code
COPY --chown=nodejs:nodejs src ./src
COPY --chown=nodejs:nodejs package*.json ./

# Switch to non-root user
USER nodejs

# Expose backend port
EXPOSE 5000

# Health check using Node.js built-in HTTP client
HEALTHCHECK --interval=15s --timeout=5s --retries=3 --start-period=15s \
  CMD node -e "const http = require('http'); const req = http.get('http://localhost:5000/api/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1)); req.on('error', () => process.exit(1));"

# Launch production server
CMD ["node", "src/server.js"]
