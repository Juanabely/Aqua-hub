#!/bin/bash

# Debug Build Script for AquaHub Frontend
# This script helps diagnose build issues

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🔍 AquaHub Build Debug Script${NC}"
echo "----------------------------------------"

# Check current directory
echo -e "${YELLOW}📁 Current Directory:${NC}"
pwd
echo ""

# Check if we're in the right place
echo -e "${YELLOW}📋 Project Structure:${NC}"
ls -la
echo ""

# Check package.json
echo -e "${YELLOW}📦 Package.json Check:${NC}"
if [ -f "package.json" ]; then
    echo "✅ package.json exists"
    echo "Project name: $(grep '"name"' package.json | cut -d'"' -f4)"
    echo "Version: $(grep '"version"' package.json | cut -d'"' -f4)"
    echo ""
    echo "Build script:"
    grep -A3 -B1 '"build"' package.json || echo "❌ No build script found"
else
    echo "❌ package.json not found!"
    exit 1
fi
echo ""

# Check node_modules
echo -e "${YELLOW}📚 Dependencies Check:${NC}"
if [ -d "node_modules" ]; then
    echo "✅ node_modules exists"
    echo "Size: $(du -sh node_modules | cut -f1)"
else
    echo "❌ node_modules not found - running npm install..."
    npm install
fi
echo ""

# Check TypeScript config
echo -e "${YELLOW}⚙️  TypeScript Configuration:${NC}"
if [ -f "tsconfig.json" ]; then
    echo "✅ tsconfig.json exists"
    if [ -f "tsconfig.node.json" ]; then
        echo "✅ tsconfig.node.json exists"
    fi
else
    echo "❌ tsconfig.json not found"
fi
echo ""

# Check Vite config
echo -e "${YELLOW}⚙️  Vite Configuration:${NC}"
if [ -f "vite.config.ts" ]; then
    echo "✅ vite.config.ts exists"
    echo "Config preview:"
    head -10 vite.config.ts
elif [ -f "vite.config.js" ]; then
    echo "✅ vite.config.js exists"
else
    echo "❌ No Vite config found"
fi
echo ""

# Check source directory
echo -e "${YELLOW}📂 Source Directory:${NC}"
if [ -d "src" ]; then
    echo "✅ src directory exists"
    echo "Contents:"
    ls -la src/
else
    echo "❌ src directory not found"
fi
echo ""

# Check environment files
echo -e "${YELLOW}🔧 Environment Files:${NC}"
for env_file in .env .env.local .env.production .env.development; do
    if [ -f "$env_file" ]; then
        echo "✅ $env_file exists"
    else
        echo "❌ $env_file not found"
    fi
done
echo ""

# Test build with verbose output
echo -e "${YELLOW}🔨 Testing Build Process:${NC}"
echo "Running: npm run build --verbose"
echo "----------------------------------------"

# Set environment variables to be more permissive
export CI=false
export GENERATE_SOURCEMAP=false
export SKIP_TYPE_CHECK=true
export TSC_COMPILE_ON_ERROR=true

# Try the build
if npm run build --verbose; then
    echo ""
    echo -e "${GREEN}✅ Build completed successfully!${NC}"
    
    # Check output
    if [ -d "dist" ]; then
        echo "✅ dist directory created"
        echo "Contents:"
        ls -la dist/
        echo ""
        echo "Size: $(du -sh dist | cut -f1)"
    else
        echo "❌ dist directory not created"
    fi
else
    echo ""
    echo -e "${RED}❌ Build failed${NC}"
    echo ""
    echo -e "${YELLOW}🔧 Trying alternative approaches:${NC}"
    
    # Try with different flags
    echo "1. Trying with --force flag:"
    npm run build --force || echo "Still failed"
    
    echo ""
    echo "2. Trying to clear cache first:"
    npm run build -- --clearCache || echo "Still failed"
    
    echo ""
    echo "3. Checking for common issues:"
    
    # Check for missing index.html
    if [ ! -f "index.html" ]; then
        echo "❌ index.html not found in root"
    else
        echo "✅ index.html exists"
    fi
    
    # Check for main entry point
    if [ -f "src/main.tsx" ]; then
        echo "✅ src/main.tsx exists"
    elif [ -f "src/main.ts" ]; then
        echo "✅ src/main.ts exists"
    elif [ -f "src/index.tsx" ]; then
        echo "✅ src/index.tsx exists"
    else
        echo "❌ No main entry point found"
    fi
fi

echo ""
echo -e "${BLUE}🎯 Debug Summary Complete${NC}"
