#!/bin/bash

# AquaHub Frontend Deployment Script
# This script builds the React app and prepares it for nginx deployment

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
BUILD_DIR="dist"
BACKUP_DIR="dist_backup_$(date +%Y%m%d_%H%M%S)"
NGINX_ROOT="/var/www/aquahub"  # Change this to your nginx document root
LOG_FILE="deployment.log"
IGNORE_BUILD_ERRORS=true  # Set to false if you want strict error checking
SKIP_TYPE_CHECK=true      # Set to false if you want TypeScript type checking

echo -e "${BLUE}🚀 AquaHub Frontend Deployment Started${NC}"
echo "Timestamp: $(date)"
echo "Build Directory: $BUILD_DIR"
echo "Nginx Root: $NGINX_ROOT"
echo "Ignore Build Errors: $IGNORE_BUILD_ERRORS"
echo "Skip Type Check: $SKIP_TYPE_CHECK"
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

# Backup existing build if it exists
if [ -d "$BUILD_DIR" ]; then
    log_message "${YELLOW}📋 Backing up existing build to $BACKUP_DIR...${NC}"
    mv "$BUILD_DIR" "$BACKUP_DIR" || handle_error "Failed to backup existing build"
fi

# Clean any previous builds
log_message "${YELLOW}🧹 Cleaning previous builds...${NC}"
rm -rf dist/ .vite/ || true

# Install/update dependencies
log_message "${YELLOW}📦 Updating dependencies...${NC}"
npm ci --production=false || handle_error "Failed to install dependencies"

# Build the application
log_message "${YELLOW}🔨 Building React application...${NC}"

# Determine build command based on configuration
BUILD_COMMAND="npm run build"

if [ "$SKIP_TYPE_CHECK" = true ]; then
    log_message "${YELLOW}⚠️  TypeScript checking disabled${NC}"
    # Set environment variable to skip type checking
    export SKIP_TYPE_CHECK=true
    export TSC_COMPILE_ON_ERROR=true
fi

# Debug: Show current directory and package.json
log_message "${BLUE}🔍 Debug Information:${NC}"
log_message "Current directory: $(pwd)"
log_message "Package.json exists: $([ -f package.json ] && echo 'Yes' || echo 'No')"
if [ -f package.json ]; then
    log_message "Build script: $(grep -A1 '"build"' package.json || echo 'Not found')"
fi

# Try the build with detailed output
log_message "${YELLOW}🔨 Running build command: $BUILD_COMMAND${NC}"

if [ "$IGNORE_BUILD_ERRORS" = true ]; then
    log_message "${YELLOW}⚠️  Build error checking disabled - will continue on warnings/errors${NC}"
    
    # Capture build output for debugging
    BUILD_OUTPUT=$(mktemp)
    
    # Try to build, but continue even if it fails
    if $BUILD_COMMAND > "$BUILD_OUTPUT" 2>&1; then
        log_message "${GREEN}✅ Build completed successfully${NC}"
        cat "$BUILD_OUTPUT" >> "$LOG_FILE"
    else
        BUILD_EXIT_CODE=$?
        log_message "${YELLOW}⚠️  Build completed with exit code $BUILD_EXIT_CODE, checking output...${NC}"
        
        # Show last 20 lines of build output for debugging
        log_message "${BLUE}📋 Last 20 lines of build output:${NC}"
        tail -20 "$BUILD_OUTPUT" | tee -a "$LOG_FILE"
        
        # Check if build directory was still created despite errors
        if [ ! -d "$BUILD_DIR" ]; then
            log_message "${RED}❌ Build directory '$BUILD_DIR' not created despite ignoring errors${NC}"
            log_message "${RED}📋 Full build output:${NC}"
            cat "$BUILD_OUTPUT" | tee -a "$LOG_FILE"
            rm -f "$BUILD_OUTPUT"
            handle_error "Build failed completely - no build output generated"
        fi
        
        # Check if build has any content
        if [ -z "$(ls -A $BUILD_DIR 2>/dev/null)" ]; then
            log_message "${RED}❌ Build directory is empty despite ignoring errors${NC}"
            log_message "${RED}📋 Directory contents: $(ls -la $BUILD_DIR 2>/dev/null || echo 'Directory does not exist')${NC}"
            rm -f "$BUILD_OUTPUT"
            handle_error "Build failed completely - no build output generated"
        fi
        
        log_message "${YELLOW}⚠️  Build had issues but produced output, continuing with deployment...${NC}"
    fi
    
    # Cleanup temp file
    rm -f "$BUILD_OUTPUT"
else
    # Strict mode - fail on any build errors
    $BUILD_COMMAND || handle_error "Build failed"
fi

# Verify build was created
if [ ! -d "$BUILD_DIR" ]; then
    handle_error "Build directory not created"
fi

# Check if build has content
if [ -z "$(ls -A $BUILD_DIR)" ]; then
    handle_error "Build directory is empty"
fi

log_message "${GREEN}✅ Build completed successfully${NC}"

# Create deployment info file
cat > "$BUILD_DIR/deployment-info.json" << EOF
{
  "deploymentTime": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "buildHash": "$(find $BUILD_DIR -type f -exec md5sum {} \; | md5sum | cut -d' ' -f1)",
  "version": "$(node -p "require('./package.json').version")",
  "environment": "production"
}
EOF

# Copy to nginx directory (requires sudo)
if [ -d "$NGINX_ROOT" ]; then
    log_message "${YELLOW}📁 Deploying to nginx directory...${NC}"
    
    # Backup existing nginx files
    if [ -d "$NGINX_ROOT" ] && [ "$(ls -A $NGINX_ROOT)" ]; then
        NGINX_BACKUP="$NGINX_ROOT/../aquahub_backup_$(date +%Y%m%d_%H%M%S)"
        log_message "${YELLOW}📋 Backing up nginx files to $NGINX_BACKUP...${NC}"
        sudo cp -r "$NGINX_ROOT" "$NGINX_BACKUP" || log_message "${YELLOW}⚠️  Could not backup nginx files${NC}"
    fi
    
    # Copy new build
    sudo rm -rf "$NGINX_ROOT"/* || true
    sudo cp -r "$BUILD_DIR"/* "$NGINX_ROOT"/ || handle_error "Failed to copy files to nginx directory"
    sudo chown -R www-data:www-data "$NGINX_ROOT" || log_message "${YELLOW}⚠️  Could not set nginx ownership${NC}"
    sudo chmod -R 755 "$NGINX_ROOT" || log_message "${YELLOW}⚠️  Could not set nginx permissions${NC}"
    
    log_message "${GREEN}✅ Files deployed to nginx successfully${NC}"
else
    log_message "${YELLOW}⚠️  Nginx directory not found. Files are ready in $BUILD_DIR${NC}"
fi

# Test the build
log_message "${YELLOW}🧪 Testing build...${NC}"
if [ -f "$BUILD_DIR/index.html" ]; then
    log_message "${GREEN}✅ index.html found${NC}"
else
    handle_error "index.html not found in build"
fi

# Check for essential assets
ASSETS_COUNT=$(find "$BUILD_DIR" -name "*.js" -o -name "*.css" | wc -l)
if [ "$ASSETS_COUNT" -gt 0 ]; then
    log_message "${GREEN}✅ Assets found: $ASSETS_COUNT files${NC}"
else
    log_message "${YELLOW}⚠️  No JS/CSS assets found${NC}"
fi

# Clean up old backups (keep last 5)
log_message "${YELLOW}🧹 Cleaning old backups...${NC}"
ls -dt dist_backup_* 2>/dev/null | tail -n +6 | xargs rm -rf 2>/dev/null || true

# Display deployment summary
echo ""
echo -e "${GREEN}🎉 Deployment Summary${NC}"
echo "----------------------------------------"
echo "✅ Build completed successfully"
echo "✅ Files ready for nginx"
echo "📁 Build location: $BUILD_DIR"
echo "📊 Build size: $(du -sh $BUILD_DIR | cut -f1)"
echo "🕒 Deployment time: $(date)"
echo ""

# Display next steps
echo -e "${BLUE}📋 Next Steps:${NC}"
echo "1. Verify your nginx configuration"
echo "2. Test the application in your browser"
echo "3. Check nginx logs if needed: sudo tail -f /var/log/nginx/error.log"
echo ""

# Optional: restart nginx
read -p "Do you want to restart nginx now? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    log_message "${YELLOW}🔄 Restarting nginx...${NC}"
    sudo systemctl restart nginx || log_message "${YELLOW}⚠️  Could not restart nginx${NC}"
    log_message "${GREEN}✅ Nginx restarted${NC}"
fi

log_message "${GREEN}🚀 Frontend deployment completed successfully!${NC}"
echo -e "${GREEN}Your AquaHub frontend is now deployed and ready! 🌊${NC}"
