# Use the official Bun image
FROM oven/bun:1.1-slim

WORKDIR /app

# Copy package files
COPY package.json bun.lock tsconfig.json ./
COPY prisma ./prisma/
COPY prisma.config.ts ./

# Install dependencies
RUN bun install --frozen-lockfile

# Generate Prisma Client
RUN bunx prisma generate

# Copy source code and schema
COPY schema.graphql ./
COPY src ./src
COPY index.ts ./

# Expose API port
EXPOSE 4000

# Start server
CMD ["bun", "run", "index.ts"]
