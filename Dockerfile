FROM node:20-alpine

WORKDIR /app

# Install dependencies for better-sqlite3
RUN apk add --no-cache python3 make g++

# Copy package files
COPY server/package*.json ./server/
COPY client/package*.json ./client/

# Install dependencies
RUN cd server && npm install --production
RUN cd client && npm install

# Copy source code
COPY server ./server
COPY client ./client

# Build frontend
RUN cd client && npm run build

# Create data directory
RUN mkdir -p /app/server/data

# Set environment
ENV NODE_ENV=production
ENV PORT=3105
ENV DB_PATH=/app/server/data/hamlog.db

EXPOSE 3105

WORKDIR /app/server

CMD ["node", "src/index.js"]
