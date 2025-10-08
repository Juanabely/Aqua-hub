#!/bin/bash

# Final AquaHub Frontend Deployment Script
# Builds as user, then copies with sudo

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
LOG_FILE="./deployment.log"  # Use relative path in current directory

echo -e "${BLUE}🚀 AquaHub Frontend Build & Deploy${NC}"
echo "Timestamp: $(date)"
echo "Build Directory: $BUILD_DIR"
echo "Target Directory: $NGINX_ROOT"
echo "----------------------------------------"

# Function to log messages
log_message() {
    # Try to write to log file, if it fails just echo
    if echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" >> "$LOG_FILE" 2>/dev/null; then
        echo -e "$1"
    else
        # If log file write fails, just echo (don't fail the deployment)
        echo -e "$1"
    fi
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

# Check if running as root (we don't want that for the build)
if [ "$EUID" -eq 0 ]; then
    handle_error "Don't run this script as root/sudo. It will handle sudo internally when needed."
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    log_message "${YELLOW}📦 Installing dependencies...${NC}"
    npm install || handle_error "Failed to install dependencies"
fi

# Clean any previous builds
log_message "${YELLOW}🧹 Cleaning previous builds...${NC}"
rm -rf $BUILD_DIR/ .vite/ || true

# Build the application (as regular user)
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

# Now handle the copy with sudo
log_message "${YELLOW}🔐 Requesting sudo access for file copy...${NC}"

# Create target directory if it doesn't exist
if [ ! -d "$NGINX_ROOT" ]; then
    log_message "${YELLOW}📁 Creating target directory...${NC}"
    sudo mkdir -p "$NGINX_ROOT" || handle_error "Failed to create target directory"
fi

# Backup existing files if they exist
if [ -d "$NGINX_ROOT" ] && [ "$(sudo ls -A $NGINX_ROOT 2>/dev/null)" ]; then
    BACKUP_DIR="${NGINX_ROOT}_backup_$(date +%Y%m%d_%H%M%S)"
    log_message "${YELLOW}📋 Backing up existing files to $BACKUP_DIR...${NC}"
    sudo cp -r "$NGINX_ROOT" "$BACKUP_DIR" || log_message "${YELLOW}⚠️  Could not backup existing files${NC}"
fi

# Copy new build files
log_message "${YELLOW}📁 Copying files to $NGINX_ROOT...${NC}"
sudo rm -rf "$NGINX_ROOT"/* || true
sudo cp -r "$BUILD_DIR"/* "$NGINX_ROOT"/ || handle_error "Failed to copy files to target directory"

# Set proper permissions
log_message "${YELLOW}🔐 Setting permissions...${NC}"
sudo chown -R www-data:www-data "$NGINX_ROOT" 2>/dev/null || log_message "${YELLOW}⚠️  Could not set ownership (www-data may not exist)${NC}"
sudo chmod -R 755 "$NGINX_ROOT" || log_message "${YELLOW}⚠️  Could not set permissions${NC}"

# Verify deployment
log_message "${YELLOW}🧪 Verifying deployment...${NC}"
if sudo test -f "$NGINX_ROOT/index.html"; then
    log_message "${GREEN}✅ index.html found in target directory${NC}"
else
    handle_error "index.html not found in target directory"
fi

# Check for essential assets
ASSETS_COUNT=$(sudo find "$NGINX_ROOT" -name "*.js" -o -name "*.css" | wc -l)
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
echo "📁 Build size: $(sudo du -sh $NGINX_ROOT | cut -f1)"
echo "📊 Total files: $(sudo find $NGINX_ROOT -type f | wc -l)"
echo "🕒 Deployment time: $(date)"
echo ""

echo -e "${BLUE}📋 Next Steps:${NC}"
echo "1. Configure nginx to serve from $NGINX_ROOT"
echo "2. Test nginx configuration: sudo nginx -t"
echo "3. Reload nginx: sudo systemctl reload nginx"
echo ""

log_message "${GREEN}🚀 Frontend deployment completed successfully!${NC}"
echo -e "${GREEN}Your AquaHub frontend is ready at $NGINX_ROOT! 🌊${NC}"
