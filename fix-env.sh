#!/bin/bash

# Quick fix for environment variables
# This script creates a .env file from your existing .env.docker.* files

echo "🔧 Fixing environment variables..."

# Check which env file to use (in order of preference)
if [ -f ".env.docker.production" ]; then
    echo "📋 Using .env.docker.production"
    cp .env.docker.production .env
elif [ -f ".env.docker.local" ]; then
    echo "📋 Using .env.docker.local"
    cp .env.docker.local .env
elif [ -f ".env.docker" ]; then
    echo "📋 Using .env.docker"
    cp .env.docker .env
else
    echo "❌ No environment file found!"
    echo "Please run: ./setup-env.sh"
    exit 1
fi

echo "✅ Created .env file"
echo "🚀 You can now run: ./deploy-backend.sh"
