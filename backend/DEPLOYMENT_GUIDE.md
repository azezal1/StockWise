# StockWise Backend Deployment Guide

Complete guide for deploying the StockWise backend to production.

## Pre-Deployment Checklist

- [ ] All features tested locally
- [ ] Environment variables configured
- [ ] MongoDB database ready (local or Atlas)
- [ ] Security settings reviewed
- [ ] CORS configured for frontend domain
- [ ] Rate limiting configured
- [ ] File upload limits set
- [ ] Error logging configured

## Deployment Options

### Option 1: Heroku (Recommended for Beginners)

#### Prerequisites
- Heroku account
- Heroku CLI installed
- MongoDB Atlas account

#### Steps

1. **Create Heroku App**
```bash
heroku login
heroku create stockwise-api
```

2. **Set Environment Variables**
```bash
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your_secure_secret_key
heroku config:set MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/stockwise
heroku config:set FRONTEND_URL=https://your-frontend-domain.com
```

3. **Deploy**
```bash
git add .
git commit -m "Ready for deployment"
git push heroku main
```

4. **Open App**
```bash
heroku open
heroku logs --tail
```

### Option 2: Railway

#### Steps

1. **Sign up at railway.app**

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Add MongoDB**
   - Click "New"
   - Select "Database"
   - Choose "MongoDB"

4. **Configure Environment Variables**
   - Go to Variables tab
   - Add all required variables

5. **Deploy**
   - Railway auto-deploys on git push

### Option 3: DigitalOcean App Platform

#### Steps

1. **Create App**
   - Go to DigitalOcean dashboard
   - Click "Create" → "Apps"
   - Connect GitHub repository

2. **Configure**
   - Select branch: main
   - Build command: `npm install`
   - Run command: `npm start`

3. **Add Database**
   - Add MongoDB database component
   - Or use MongoDB Atlas

4. **Environment Variables**
   - Add all required variables in App settings

5. **Deploy**
   - Click "Deploy"

### Option 4: AWS EC2

#### Prerequisites
- AWS account
- EC2 instance (Ubuntu recommended)
- SSH access

#### Steps

1. **Connect to EC2**
```bash
ssh -i your-key.pem ubuntu@your-ec2-ip
```

2. **Install Node.js**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

3. **Install MongoDB**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

4. **Clone Repository**
```bash
git clone https://github.com/your-repo/stockwise.git
cd stockwise/backend
```

5. **Install Dependencies**
```bash
npm install
```

6. **Create .env File**
```bash
nano .env
# Add all environment variables
```

7. **Install PM2**
```bash
sudo npm install -g pm2
```

8. **Start Application**
```bash
pm2 start server.js --name stockwise-api
pm2 save
pm2 startup
```

9. **Configure Nginx (Optional)**
```bash
sudo apt-get install nginx
sudo nano /etc/nginx/sites-available/stockwise
```

Add configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/stockwise /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

10. **SSL with Let's Encrypt**
```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### Option 5: Docker

#### Dockerfile

Already created at `backend/Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
```

#### Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - MONGODB_URI=mongodb://mongo:27017/stockwise
      - JWT_SECRET=${JWT_SECRET}
      - FRONTEND_URL=${FRONTEND_URL}
    depends_on:
      - mongo
    restart: unless-stopped

  mongo:
    image: mongo:6
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db
    restart: unless-stopped

volumes:
  mongo-data:
```

#### Deploy with Docker

```bash
# Build and run
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

## MongoDB Setup

### Option 1: MongoDB Atlas (Recommended)

1. **Create Account**
   - Go to mongodb.com/cloud/atlas
   - Sign up for free

2. **Create Cluster**
   - Choose free tier (M0)
   - Select region closest to your users
   - Create cluster

3. **Configure Access**
   - Database Access: Create user
   - Network Access: Add IP (0.0.0.0/0 for all)

4. **Get Connection String**
   - Click "Connect"
   - Choose "Connect your application"
   - Copy connection string
   - Replace <password> with your password

5. **Update Environment Variable**
```bash
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/stockwise?retryWrites=true&w=majority
```

### Option 2: Local MongoDB

```bash
# Install MongoDB
# Ubuntu
sudo apt-get install mongodb

# macOS
brew install mongodb-community

# Start MongoDB
sudo systemctl start mongod

# Connection string
MONGODB_URI=mongodb://localhost:27017/stockwise
```

## Environment Variables

### Production .env

```env
# Server
NODE_ENV=production
PORT=5000

# Database
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/stockwise

# JWT
JWT_SECRET=very_long_random_secure_string_change_this
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=another_very_long_random_secure_string
JWT_REFRESH_EXPIRE=30d

# Frontend
FRONTEND_URL=https://your-frontend-domain.com

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# Rate Limiting
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
```

### Generating Secure Secrets

```bash
# Generate random string for JWT_SECRET
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## Security Checklist

- [ ] Strong JWT_SECRET (64+ characters)
- [ ] HTTPS enabled
- [ ] CORS configured for specific domain
- [ ] Rate limiting enabled
- [ ] MongoDB authentication enabled
- [ ] Environment variables secured
- [ ] File upload limits set
- [ ] Helmet security headers enabled
- [ ] Input validation on all endpoints
- [ ] Error messages don't expose sensitive info

## Performance Optimization

### 1. Enable Compression

```bash
npm install compression
```

```javascript
// In server.js
const compression = require('compression');
app.use(compression());
```

### 2. Database Indexing

Indexes are already configured in models, but verify:

```javascript
// Check indexes
db.products.getIndexes()
db.sales.getIndexes()
```

### 3. Caching

Consider adding Redis for caching:

```bash
npm install redis
```

### 4. Load Balancing

Use PM2 cluster mode:

```bash
pm2 start server.js -i max
```

## Monitoring

### PM2 Monitoring

```bash
# Monitor processes
pm2 monit

# View logs
pm2 logs

# Restart on changes
pm2 restart stockwise-api
```

### Error Tracking

Consider integrating:
- Sentry
- LogRocket
- New Relic

## Backup Strategy

### MongoDB Backup

```bash
# Manual backup
mongodump --uri="mongodb+srv://..." --out=/backup/$(date +%Y%m%d)

# Restore
mongorestore --uri="mongodb+srv://..." /backup/20251203
```

### Automated Backups

Set up cron job:

```bash
crontab -e

# Daily backup at 2 AM
0 2 * * * mongodump --uri="mongodb+srv://..." --out=/backup/$(date +\%Y\%m\%d)
```

## Testing Production

### Health Check

```bash
curl https://your-api-domain.com/health
```

Expected response:
```json
{
  "success": true,
  "message": "StockWise API is running",
  "timestamp": "2025-12-03T..."
}
```

### API Tests

```bash
# Test registration
curl -X POST https://your-api-domain.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@test.com","password":"test123","shopName":"Test"}'

# Test login
curl -X POST https://your-api-domain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'
```

## Troubleshooting

### Application Won't Start

```bash
# Check logs
pm2 logs stockwise-api

# Check environment variables
pm2 env 0

# Restart
pm2 restart stockwise-api
```

### Database Connection Issues

```bash
# Test MongoDB connection
mongosh "mongodb+srv://..."

# Check network access in MongoDB Atlas
# Verify IP whitelist includes your server IP
```

### High Memory Usage

```bash
# Check memory
pm2 monit

# Restart if needed
pm2 restart stockwise-api
```

## Scaling

### Horizontal Scaling

1. **Load Balancer**
   - Use Nginx or cloud load balancer
   - Distribute traffic across multiple instances

2. **Multiple Instances**
```bash
pm2 start server.js -i 4  # 4 instances
```

3. **Database Scaling**
   - MongoDB Atlas auto-scales
   - Consider read replicas

### Vertical Scaling

- Upgrade server resources (CPU, RAM)
- Optimize database queries
- Add caching layer

## Maintenance

### Regular Tasks

- [ ] Monitor error logs daily
- [ ] Check database backups weekly
- [ ] Update dependencies monthly
- [ ] Review security patches
- [ ] Monitor disk space
- [ ] Check API performance
- [ ] Review rate limit logs

### Updates

```bash
# Pull latest code
git pull origin main

# Install dependencies
npm install

# Restart application
pm2 restart stockwise-api
```

## Cost Estimation

### Free Tier Options

- **Heroku**: Free dyno (sleeps after 30 min)
- **Railway**: $5/month credit
- **MongoDB Atlas**: Free M0 cluster (512MB)
- **Vercel**: Free for hobby projects

### Paid Options

- **Heroku**: $7/month (Hobby dyno)
- **DigitalOcean**: $5/month (Basic droplet)
- **AWS EC2**: $3.5/month (t2.micro)
- **MongoDB Atlas**: $9/month (M10 cluster)

## Support

For deployment issues:
1. Check deployment platform docs
2. Review error logs
3. Verify environment variables
4. Test database connection
5. Check CORS configuration

---

**Your StockWise backend is ready for production!** 🚀
