# 🚀 AquaHub Deployment Guide

This guide covers deploying AquaHub for production using Docker (backend) and nginx (frontend).

## 📋 Prerequisites

### Server Requirements
- Ubuntu 20.04+ or similar Linux distribution
- Docker and Docker Compose installed
- Nginx installed
- Domain name configured
- SSL certificate (Let's Encrypt recommended)

### Required Services
- MongoDB (via Docker)
- Redis (via Docker)
- Node.js backend (via Docker)
- React frontend (via nginx)

## 🐳 Backend Deployment (Docker)

### 1. Prepare Environment

```bash
# Clone the repository
git clone <your-repo-url>
cd aqua-reach-hub

# Copy environment template
cp .env.docker .env.docker.local

# Edit environment variables
nano .env.docker.local
```

### 2. Configure Environment Variables

Edit `.env.docker.local` with your production values:

```bash
# Database Configuration
MONGO_ROOT_USERNAME=admin
MONGO_ROOT_PASSWORD=your-secure-mongo-password-here
MONGO_DB_NAME=aquahub

# Redis Configuration  
REDIS_PASSWORD=your-secure-redis-password-here

# JWT Configuration
JWT_SECRET=your-super-long-random-jwt-secret-key-here
JWT_EXPIRE=7d

# M-Pesa Configuration (Kenya)
MPESA_CONSUMER_KEY=your-mpesa-consumer-key
MPESA_CONSUMER_SECRET=your-mpesa-consumer-secret
MPESA_SHORTCODE=your-mpesa-shortcode
MPESA_PASSKEY=your-mpesa-passkey
MPESA_CALLBACK_URL=https://yourdomain.com/api/mpesa/callback

# Stripe Configuration (International)
STRIPE_SECRET_KEY=sk_live_your-stripe-secret-key
STRIPE_WEBHOOK_SECRET=whsec_your-stripe-webhook-secret

# Email Configuration
EMAIL_FROM=noreply@yourdomain.com
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Frontend URL
FRONTEND_URL=https://yourdomain.com
```

### 3. Deploy Backend

```bash
# Make deployment script executable
chmod +x deploy-backend.sh

# Run deployment
./deploy-backend.sh
```

### 4. Verify Backend Deployment

```bash
# Check container status
docker-compose ps

# Check health endpoint
curl http://localhost:5000/api/health

# View logs
docker-compose logs -f backend
```

## 🌐 Frontend Deployment (Nginx)

### 1. Configure Build Environment

Create `.env.production` in the root directory:

```bash
VITE_API_URL=https://api.yourdomain.com
VITE_APP_NAME=AquaHub
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_your-stripe-publishable-key
```

### 2. Configure Nginx

Create nginx configuration `/etc/nginx/sites-available/aquahub`:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;

    # Frontend
    location / {
        root /var/www/aquahub;
        index index.html;
        try_files $uri $uri/ /index.html;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # API Proxy
    location /api/ {
        proxy_pass http://localhost:5000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 3. Enable Nginx Site

```bash
# Enable the site
sudo ln -s /etc/nginx/sites-available/aquahub /etc/nginx/sites-enabled/

# Test nginx configuration
sudo nginx -t

# Restart nginx
sudo systemctl restart nginx
```

### 4. Deploy Frontend

```bash
# Make deployment script executable
chmod +x deploy-frontend.sh

# Update nginx root in script if needed
nano deploy-frontend.sh
# Change NGINX_ROOT="/var/www/aquahub" to your path

# Run deployment
./deploy-frontend.sh
```

## 🔒 SSL Certificate (Let's Encrypt)

```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Test auto-renewal
sudo certbot renew --dry-run
```

## 📊 Monitoring & Maintenance

### Health Checks

```bash
# Backend health
curl https://api.yourdomain.com/api/health

# Check Docker containers
docker-compose ps

# View logs
docker-compose logs -f backend
```

### Database Backup

```bash
# Backup MongoDB
docker-compose exec mongodb mongodump --out /data/backup/$(date +%Y%m%d)

# Restore MongoDB
docker-compose exec mongodb mongorestore /data/backup/20231201
```

### Updates

```bash
# Update backend
git pull origin main
./deploy-backend.sh

# Update frontend
git pull origin main
./deploy-frontend.sh
```

## 🔧 Troubleshooting

### Common Issues

1. **Backend not starting**
   ```bash
   docker-compose logs backend
   # Check environment variables and database connection
   ```

2. **Frontend build fails**
   ```bash
   npm run build
   # Check for TypeScript errors and missing dependencies
   ```

3. **Database connection issues**
   ```bash
   docker-compose logs mongodb
   # Check MongoDB logs and network connectivity
   ```

4. **Nginx 502 errors**
   ```bash
   sudo tail -f /var/log/nginx/error.log
   # Check if backend is running on port 5000
   ```

### Log Locations

- **Nginx logs**: `/var/log/nginx/`
- **Backend logs**: `docker-compose logs backend`
- **MongoDB logs**: `docker-compose logs mongodb`
- **Deployment logs**: `deployment.log`

## 📱 Production Checklist

- [ ] Environment variables configured
- [ ] SSL certificate installed
- [ ] Database backups scheduled
- [ ] Monitoring setup
- [ ] Error tracking configured
- [ ] Performance monitoring enabled
- [ ] Security headers configured
- [ ] Rate limiting enabled
- [ ] CORS properly configured
- [ ] Payment webhooks tested

## 🆘 Support

For deployment issues:
1. Check the logs first
2. Verify environment variables
3. Test individual components
4. Check network connectivity
5. Review nginx configuration

Your AquaHub platform is now ready for production! 🌊🚀
