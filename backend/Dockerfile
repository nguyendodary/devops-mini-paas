# ─── Backend Dockerfile ──────────────────────────────────────
# Multi-stage build for Node.js backend
# Stage 1: Install dependencies
# Stage 2: Production image with only runtime deps

# Stage 1: Dependencies
FROM node:18-alpine AS dependencies

WORKDIR /app

# Copy package files first for better caching
COPY package.json package-lock.json* ./

# Install ALL dependencies (including devDependencies for build step)
RUN npm install --ignore-scripts

# Copy source code
COPY . .

# ──────────────────────────────────────────────────────────────
# Stage 2: Production
FROM node:18-alpine AS production

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3001

WORKDIR /app

# Copy package files and install production-only dependencies
COPY package.json package-lock.json* ./
RUN npm install --omit=dev --ignore-scripts

# Copy application code from builder stage
COPY --from=dependencies /app .

# Create logs directory
RUN mkdir -p /app/logs

# Expose the backend port
EXPOSE 3001

# Health check - verify the API is responding
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://127.0.0.1:3001/api/health', r => { r.statusCode === 200 ? process.exit(0) : process.exit(1) }).on('error', () => process.exit(1))"

# Run as non-root user for security
RUN addgroup -g 1001 -S appgroup && \
    adduser -S appuser -u 1001 -G appgroup && \
    chown -R appuser:appgroup /app
USER appuser

# Start the server
CMD ["node", "server.js"]
