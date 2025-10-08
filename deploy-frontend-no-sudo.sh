#!/bin/bash

# Simple AquaHub Frontend Deployment Script (No Sudo)
# Builds React app and copies to /var/www/aquahub without sudo

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
BUILD_DIR="dist"
NGINX_ROOT="/var/www/aquahub"
LOG_FILE="deployment.log"

echo -e "${BLUE}🚀 AquaHub Frontend Build & Deploy (No Sudo)${NC}"
echo "Timestamp: $(date)"
echo "Build Directory: $BUILD_DIR"
echo "Target Directory: $NGINX_ROOT"
echo "----------------------------------------"

# Function to log messages
log_message() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" >> $LOG_FILE
    echo -e "$1"
}

# Function to handle errors
handle_error() {
    log_message "${RED}❌ Error: $1${NC}"
    echo -e "${RED}Deployment failed. Check $LOG_FILE for details.${NC}"
    exit 1
}

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    handle_error "package.json not found. Please run this script from the project root."
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    log_message "${YELLOW}📦 Installing dependencies...${NC}"
    npm install || handle_error "Failed to install dependencies"
fi

# Clean any previous builds
log_message "${YELLOW}🧹 Cleaning previous builds...${NC}"
rm -rf $BUILD_DIR/ .vite/ || true

# Build the application
log_message "${YELLOW}🔨 Building React application...${NC}"
npm run build || handle_error "Build failed"

# Verify build was created
if [ ! -d "$BUILD_DIR" ]; then
    handle_error "Build directory not created"
fi

# Check if build has content
if [ -z "$(ls -A $BUILD_DIR)" ]; then
    handle_error "Build directory is empty"
fi

log_message "${GREEN}✅ Build completed successfully${NC}"

# Check if target directory exists and is writable
if [ ! -d "$NGINX_ROOT" ]; then
    log_message "${RED}❌ Target directory $NGINX_ROOT does not exist${NC}"
    log_message "${YELLOW}💡 Please create it first: sudo mkdir -p $NGINX_ROOT && sudo chown $USER:$USER $NGINX_ROOT${NC}"
    handle_error "Target directory not accessible"
fi

if [ ! -w "$NGINX_ROOT" ]; then
    log_message "${RED}❌ Target directory $NGINX_ROOT is not writable${NC}"
    log_message "${YELLOW}💡 Please fix permissions: sudo chown $USER:$USER $NGINX_ROOT${NC}"
    handle_error "Target directory not writable"
fi

# Backup existing files if they exist
if [ -d "$NGINX_ROOT" ] && [ "$(ls -A $NGINX_ROOT 2>/dev/null)" ]; then
    BACKUP_DIR="${NGINX_ROOT}_backup_$(date +%Y%m%d_%H%M%S)"
    log_message "${YELLOW}📋 Backing up existing files to $BACKUP_DIR...${NC}"
    cp -r "$NGINX_ROOT" "$BACKUP_DIR" || log_message "${YELLOW}⚠️  Could not backup existing files${NC}"
fi

# Copy new build files
log_message "${YELLOW}📁 Copying files to $NGINX_ROOT...${NC}"
rm -rf "$NGINX_ROOT"/* || true
cp -r "$BUILD_DIR"/* "$NGINX_ROOT"/ || handle_error "Failed to copy files to target directory"

# Verify deployment
log_message "${YELLOW}🧪 Verifying deployment...${NC}"
if [ -f "$NGINX_ROOT/index.html" ]; then
    log_message "${GREEN}✅ index.html found in target directory${NC}"
else
    handle_error "index.html not found in target directory"
fi

# Check for essential assets
ASSETS_COUNT=$(find "$NGINX_ROOT" -name "*.js" -o -name "*.css" | wc -l)
if [ "$ASSETS_COUNT" -gt 0 ]; then
    log_message "${GREEN}✅ Assets found: $ASSETS_COUNT files${NC}"
else
    log_message "${YELLOW}⚠️  No JS/CSS assets found${NC}"
fi

# Display deployment summary
echo ""
echo -e "${GREEN}🎉 Deployment Summary${NC}"
echo "----------------------------------------"
echo "✅ Build completed successfully"
echo "✅ Files copied to $NGINX_ROOT"
echo "📁 Build size: $(du -sh $NGINX_ROOT | cut -f1)"
echo "📊 Total files: $(find $NGINX_ROOT -type f | wc -l)"
echo "🕒 Deployment time: $(date)"
echo ""

echo -e "${BLUE}📋 Next Steps:${NC}"
echo "1. Configure nginx to serve from $NGINX_ROOT"
echo "2. Set proper permissions if needed:"
echo "   sudo chown -R www-data:www-data $NGINX_ROOT"
echo "   sudo chmod -R 755 $NGINX_ROOT"
echo "3. Test your nginx configuration: sudo nginx -t"
echo "4. Reload nginx: sudo systemctl reload nginx"
echo ""

log_message "${GREEN}🚀 Frontend deployment completed successfully!${NC}"
echo -e "${GREEN}Your AquaHub frontend is ready at $NGINX_ROOT! 🌊${NC}"
