#!/bin/bash

# AquaHub Backend Docker Deployment Script
# This script deploys the backend using Docker Compose

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🐳 AquaHub Backend Docker Deployment${NC}"
echo "Timestamp: $(date)"
echo "----------------------------------------"

# Function to log messages
log_message() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1"
}

# Function to handle errors
handle_error() {
    log_message "${RED}❌ Error: $1${NC}"
    echo -e "${RED}Deployment failed.${NC}"
    exit 1
}

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    handle_error "Docker is not installed. Please install Docker first."
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    handle_error "Docker Compose is not installed. Please install Docker Compose first."
fi

# Check if we're in the right directory
if [ ! -f "docker-compose.yml" ]; then
    handle_error "docker-compose.yml not found. Please run this script from the project root."
fi

# Check if environment file exists
if [ ! -f ".env" ]; then
    log_message "${YELLOW}⚠️  .env not found. Checking for environment files...${NC}"
    
    if [ -f ".env.docker.production" ]; then
        log_message "${YELLOW}📋 Using .env.docker.production${NC}"
        cp .env.docker.production .env
    elif [ -f ".env.docker.local" ]; then
        log_message "${YELLOW}📋 Using .env.docker.local${NC}"
        cp .env.docker.local .env
    elif [ -f ".env.docker" ]; then
        log_message "${YELLOW}📋 Using .env.docker${NC}"
        cp .env.docker .env
    else
        handle_error "No environment file found. Please create .env with your configuration"
    fi
fi

# Validate required environment variables
log_message "${YELLOW}🔍 Validating environment variables...${NC}"
source .env

required_vars=("MONGO_ROOT_USERNAME" "MONGO_ROOT_PASSWORD" "JWT_SECRET")
missing_vars=()

for var in "${required_vars[@]}"; do
    if [ -z "${!var}" ]; then
        missing_vars+=("$var")
    fi
done

if [ ${#missing_vars[@]} -ne 0 ]; then
    log_message "${RED}❌ Missing required environment variables: ${missing_vars[*]}${NC}"
    log_message "${YELLOW}Please set these variables in your .env file${NC}"
    exit 1
fi

# Stop existing containers
log_message "${YELLOW}🛑 Stopping existing containers...${NC}"
docker-compose down || docker compose down || true

# Pull latest images
log_message "${YELLOW}📥 Pulling latest images...${NC}"
docker-compose pull || docker compose pull || true

# Build the backend image
log_message "${YELLOW}🔨 Building backend image...${NC}"
docker-compose build backend || docker compose build backend || handle_error "Failed to build backend image"

# Start the services
log_message "${YELLOW}🚀 Starting services...${NC}"
docker-compose up -d || docker compose up -d || handle_error "Failed to start services"

# Wait for services to be ready
log_message "${YELLOW}⏳ Waiting for services to be ready...${NC}"
sleep 10

# Check service health
log_message "${YELLOW}🏥 Checking service health...${NC}"

# Check MongoDB
if docker-compose ps mongodb | grep -q "Up"; then
    log_message "${GREEN}✅ MongoDB is running${NC}"
else
    log_message "${RED}❌ MongoDB is not running${NC}"
fi

# Check Redis
if docker-compose ps redis | grep -q "Up"; then
    log_message "${GREEN}✅ Redis is running${NC}"
else
    log_message "${RED}❌ Redis is not running${NC}"
fi

# Check Backend
if docker-compose ps backend | grep -q "Up"; then
    log_message "${GREEN}✅ Backend is running${NC}"
    
    # Test health endpoint
    sleep 5
    if curl -f http://localhost:5000/api/health &> /dev/null; then
        log_message "${GREEN}✅ Backend health check passed${NC}"
    else
        log_message "${YELLOW}⚠️  Backend health check failed (may still be starting)${NC}"
    fi
else
    log_message "${RED}❌ Backend is not running${NC}"
fi

# Display running containers
echo ""
log_message "${BLUE}📊 Container Status:${NC}"
docker-compose ps || docker compose ps

# Display logs command
echo ""
log_message "${BLUE}📋 Useful Commands:${NC}"
echo "View logs: docker-compose logs -f"
echo "View backend logs: docker-compose logs -f backend"
echo "Stop services: docker-compose down"
echo "Restart services: docker-compose restart"
echo "View health: curl http://localhost:5000/api/health"

echo ""
log_message "${GREEN}🎉 Backend deployment completed!${NC}"
echo -e "${GREEN}Your AquaHub backend is now running on http://localhost:5000 🚀${NC}"
