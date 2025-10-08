#!/bin/bash

# AquaHub Environment Setup Script
# This script helps you create the .env file for Docker deployment

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🔧 AquaHub Environment Setup${NC}"
echo "This script will help you create the .env file for Docker deployment"
echo "----------------------------------------"

# Check if .env already exists
if [ -f ".env" ]; then
    echo -e "${YELLOW}⚠️  .env file already exists${NC}"
    read -p "Do you want to overwrite it? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Setup cancelled."
        exit 0
    fi
fi

# Function to generate random password
generate_password() {
    openssl rand -base64 32 | tr -d "=+/" | cut -c1-25
}

# Function to prompt for input with default
prompt_with_default() {
    local prompt="$1"
    local default="$2"
    local var_name="$3"
    
    if [ -n "$default" ]; then
        read -p "$prompt [$default]: " input
        eval "$var_name=\"\${input:-$default}\""
    else
        read -p "$prompt: " input
        eval "$var_name=\"$input\""
    fi
}

echo -e "${YELLOW}📋 Database Configuration${NC}"
prompt_with_default "MongoDB username" "admin" "MONGO_ROOT_USERNAME"
prompt_with_default "MongoDB password" "$(generate_password)" "MONGO_ROOT_PASSWORD"
prompt_with_default "Database name" "aquahub" "MONGO_DB_NAME"

echo ""
echo -e "${YELLOW}📋 Redis Configuration${NC}"
prompt_with_default "Redis password" "$(generate_password)" "REDIS_PASSWORD"

echo ""
echo -e "${YELLOW}📋 JWT Configuration${NC}"
prompt_with_default "JWT secret" "$(generate_password)$(generate_password)" "JWT_SECRET"
prompt_with_default "JWT expiration" "7d" "JWT_EXPIRE"

echo ""
echo -e "${YELLOW}📋 Frontend URL${NC}"
prompt_with_default "Frontend URL" "http://localhost:3000" "FRONTEND_URL"

echo ""
echo -e "${BLUE}📋 Optional Services (press Enter to skip)${NC}"

echo ""
echo -e "${YELLOW}M-Pesa Configuration (Kenya Mobile Money)${NC}"
prompt_with_default "M-Pesa Consumer Key" "" "MPESA_CONSUMER_KEY"
prompt_with_default "M-Pesa Consumer Secret" "" "MPESA_CONSUMER_SECRET"
prompt_with_default "M-Pesa Shortcode" "" "MPESA_SHORTCODE"
prompt_with_default "M-Pesa Passkey" "" "MPESA_PASSKEY"
prompt_with_default "M-Pesa Callback URL" "" "MPESA_CALLBACK_URL"

echo ""
echo -e "${YELLOW}Stripe Configuration (International Payments)${NC}"
prompt_with_default "Stripe Secret Key" "" "STRIPE_SECRET_KEY"
prompt_with_default "Stripe Webhook Secret" "" "STRIPE_WEBHOOK_SECRET"

echo ""
echo -e "${YELLOW}Email Configuration${NC}"
prompt_with_default "Email From Address" "" "EMAIL_FROM"
prompt_with_default "Email Host" "smtp.gmail.com" "EMAIL_HOST"
prompt_with_default "Email Port" "587" "EMAIL_PORT"
prompt_with_default "Email Username" "" "EMAIL_USER"
prompt_with_default "Email Password" "" "EMAIL_PASS"

# Create .env file
echo ""
echo -e "${YELLOW}📝 Creating .env file...${NC}"

cat > .env << EOF
# Database Configuration
MONGO_ROOT_USERNAME=$MONGO_ROOT_USERNAME
MONGO_ROOT_PASSWORD=$MONGO_ROOT_PASSWORD
MONGO_DB_NAME=$MONGO_DB_NAME

# Redis Configuration
REDIS_PASSWORD=$REDIS_PASSWORD

# JWT Configuration
JWT_SECRET=$JWT_SECRET
JWT_EXPIRE=$JWT_EXPIRE

# M-Pesa Configuration (Kenya Mobile Money)
MPESA_CONSUMER_KEY=$MPESA_CONSUMER_KEY
MPESA_CONSUMER_SECRET=$MPESA_CONSUMER_SECRET
MPESA_SHORTCODE=$MPESA_SHORTCODE
MPESA_PASSKEY=$MPESA_PASSKEY
MPESA_CALLBACK_URL=$MPESA_CALLBACK_URL

# Stripe Configuration (International Payments)
STRIPE_SECRET_KEY=$STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET=$STRIPE_WEBHOOK_SECRET

# Email Configuration
EMAIL_FROM=$EMAIL_FROM
EMAIL_HOST=$EMAIL_HOST
EMAIL_PORT=$EMAIL_PORT
EMAIL_USER=$EMAIL_USER
EMAIL_PASS=$EMAIL_PASS

# Frontend URL
FRONTEND_URL=$FRONTEND_URL
EOF

echo -e "${GREEN}✅ .env file created successfully!${NC}"
echo ""
echo -e "${BLUE}📋 Next Steps:${NC}"
echo "1. Review the .env file: nano .env"
echo "2. Deploy the backend: ./deploy-backend.sh"
echo "3. Deploy the frontend: ./deploy-frontend.sh"
echo ""
echo -e "${GREEN}🚀 Your AquaHub environment is ready for deployment!${NC}"
