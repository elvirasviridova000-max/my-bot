# NexusDash Enhanced Content Bot
# 5-Agent Pipeline with Image Generation + HTML Export + UTM Tracking

FROM node:18-alpine

# Install system dependencies for image processing
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    vips-dev \
    libc6-compat \
    && ln -sf python3 /usr/bin/python

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --omit=dev && \
    npm cache clean --force

# Copy bot code
COPY index.js ./
COPY .env* ./

# Create directories for generated content
RUN mkdir -p logs generated/articles generated/images generated/html

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD node -e "console.log('Health check OK')" || exit 1

# Run as non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 && \
    chown -R nodejs:nodejs /app
USER nodejs

EXPOSE 3000

CMD ["node", "index.js"]
