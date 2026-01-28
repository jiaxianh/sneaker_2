#!/bin/bash

echo "🚀 Setting up Sneaker Price Monitoring System..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Start Docker containers
echo "📦 Starting Docker containers (PostgreSQL + Redis)..."
docker-compose up -d

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
sleep 5

# Install dependencies
echo "📥 Installing dependencies..."
npm install

# Generate Prisma client
echo "🔧 Generating Prisma client..."
cd packages/database
npm run db:generate

# Run migrations
echo "🗄️  Running database migrations..."
npm run db:migrate || npm run db:push

cd ../..

echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Copy .env.example files to respective directories:"
echo "   - packages/database/.env"
echo "   - apps/api/.env"
echo "   - apps/web/.env.local"
echo "2. Run 'npm run dev' to start development servers"
