# Kasahomes - Full Stack Deployment Guide

Complete instructions for deploying Kasahomes frontend and backend to production.

## 📋 Table of Contents

1. [Local Development Setup](#local-development-setup)
2. [Frontend Deployment](#frontend-deployment)
3. [Backend Deployment](#backend-deployment)
4. [Database Setup](#database-setup)
5. [Payment Integration](#payment-integration)
6. [Monitoring & Maintenance](#monitoring--maintenance)

---

## Local Development Setup

### Prerequisites
- Node.js v14+
- MongoDB (local or cloud)
- Git
- npm or yarn

### Step 1: Clone Repository
```bash
git clone https://github.com/tmingusa21-crypto/HUB.git
cd HUB/kasahomes
```

### Step 2: Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```

**Edit `.env`:**
```
MONGODB_URI=mongodb://localhost:27017/kasahomes
JWT_SECRET=your-super-secret-key
PORT=5000
NODE_ENV=development
```

### Step 3: Start MongoDB
```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas
# Update MONGODB_URI in .env with your connection string
```

### Step 4: Start Backend
```bash
npm run dev
# Server running on http://localhost:5000
```

### Step 5: Test Frontend
Open `../index.html` in your browser or use a simple server:
```bash
cd ..
python -m http.server 8000
# Visit http://localhost:8000
```

---

## Frontend Deployment

### Option 1: GitHub Pages (Free)

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Deploy Kasahomes frontend"
   git push origin main
   ```

2. **Enable GitHub Pages**
   - Go to repository Settings
   - Select Pages
   - Choose `main` branch
   - Save

3. **Access at**: `https://tmingusa21-crypto.github.io/HUB/kasahomes/`

### Option 2: Vercel (Recommended)

1. **Sign up at [vercel.com](https://vercel.com)**

2. **Connect GitHub Repository**
   - Click "New Project"
   - Select your HUB repository
   - Click "Import"

3. **Configure Project**
   - Root Directory: `kasahomes`
   - Framework: `Other` (static site)
   - Click "Deploy"

4. **Your site is live!** ✅

### Option 3: Netlify

1. **Sign up at [netlify.com](https://netlify.com)**

2. **Deploy from Git**
   - Click "New site from Git"
   - Connect GitHub
   - Select repository
   - Build command: `echo "No build needed"`
   - Publish directory: `kasahomes`
   - Deploy

---

## Backend Deployment

### Option 1: Heroku (Easy)

1. **Install Heroku CLI**
   ```bash
   npm install -g heroku
   heroku login
   ```

2. **Create Heroku App**
   ```bash
   cd kasahomes/backend
   heroku create kasahomes-api
   ```

3. **Add MongoDB Atlas**
   - Sign up at [mongodb.com/cloud/atlas](https://mongodb.com/cloud/atlas)
   - Create a free cluster
   - Get connection string
   - Add to Heroku:
     ```bash
     heroku config:set MONGODB_URI="your-connection-string"
     heroku config:set JWT_SECRET="your-secret-key"
     ```

4. **Deploy**
   ```bash
   git push heroku main
   ```

5. **View logs**
   ```bash
   heroku logs --tail
   ```

### Option 2: Railway.app (Modern)

1. **Sign up at [railway.app](https://railway.app)**

2. **Connect GitHub**
   - Click "New Project"
   - Connect your GitHub account
   - Select HUB repository

3. **Add Environment Variables**
   - Go to Variables tab
   - Add MongoDB URI
   - Add JWT_SECRET
   - Add PORT=5000

4. **Deploy**
   - Railway auto-deploys on push
   - View at assigned domain

### Option 3: DigitalOcean (Full Control)

1. **Create Ubuntu Droplet** ($5/month)
   - Sign up at [digitalocean.com](https://digitalocean.com)
   - Create Droplet (Ubuntu 20.04 LTS)
   - Select Basic plan
   - Add SSH key

2. **SSH into Droplet**
   ```bash
   ssh root@your_droplet_ip
   ```

3. **Install Dependencies**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
   sudo apt-get install -y nodejs
   sudo apt-get install -y mongodb-org
   ```

4. **Clone Repository**
   ```bash
   git clone https://github.com/tmingusa21-crypto/HUB.git
   cd HUB/kasahomes/backend
   npm install
   ```

5. **Configure Environment**
   ```bash
   nano .env
   # Add your configuration
   ```

6. **Install PM2** (process manager)
   ```bash
   sudo npm install -g pm2
   pm2 start server.js --name "kasahomes"
   pm2 startup
   pm2 save
   ```

7. **Setup Nginx Reverse Proxy**
   ```bash
   sudo apt-get install -y nginx
   sudo nano /etc/nginx/sites-available/default
   ```

   Add:
   ```nginx
   server {
       listen 80 default_server;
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
   sudo nginx -t
   sudo systemctl restart nginx
   ```

8. **Setup SSL with Certbot**
   ```bash
   sudo apt-get install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

---

## Database Setup

### MongoDB Atlas (Cloud - Recommended)

1. **Sign up at [mongodb.com/cloud/atlas](https://mongodb.com/cloud/atlas)**

2. **Create Cluster**
   - Click "Create" > "Shared Clusters"
   - Select region (e.g., AWS Frankfurt)
   - Name: `kasahomes`
   - Click "Create Cluster"

3. **Add Database User**
   - Go to Database Access
   - Click "Add New Database User"
   - Username: `kasahomes`
   - Password: (auto-generated)
   - Click "Create User"

4. **Whitelist IP**
   - Go to Network Access
   - Click "Add IP Address"
   - Select "Allow Access from Anywhere"
   - Click "Confirm"

5. **Get Connection String**
   - Click "Connect"
   - Select "Connect your application"
   - Copy connection string
   - Replace `<username>` and `<password>` with your credentials

6. **Add to Environment**
   ```
   MONGODB_URI=mongodb+srv://kasahomes:password@cluster0.xxxxx.mongodb.net/kasahomes?retryWrites=true&w=majority
   ```

### Local MongoDB

```bash
# Install MongoDB
sudo apt-get install -y mongodb

# Start service
sudo systemctl start mongodb

# Verify
mongo --version
```

---

## Payment Integration

### M-Pesa Integration

1. **Get Safaricom Credentials**
   - Register at Safaricom Developer Portal
   - Get Consumer Key and Secret
   - Get Shortcode

2. **Update `.env`**
   ```
   MPESA_CONSUMER_KEY=your_key
   MPESA_CONSUMER_SECRET=your_secret
   MPESA_SHORTCODE=your_shortcode
   MPESA_PASSKEY=your_passkey
   ```

3. **Update `server.js`** - Replace `simulateMpesaPayment` function with:
   ```javascript
   async function initiateMpesaPayment(phone, amount, accountRef) {
       const auth = Buffer.from(`${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`).toString('base64');
       
       const timestamp = new Date().toISOString().replace(/[-:.Z]/g, '').substring(0, 14);
       const password = Buffer.from(`${process.env.MPESA_SHORTCODE}${process.env.MPESA_PASSKEY}${timestamp}`).toString('base64');

       const response = await axios.post(
           'https://api.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
           {
               BusinessShortCode: process.env.MPESA_SHORTCODE,
               Password: password,
               Timestamp: timestamp,
               TransactionType: 'CustomerPayBillOnline',
               Amount: amount,
               PartyA: phone,
               PartyB: process.env.MPESA_SHORTCODE,
               PhoneNumber: phone,
               CallBackURL: `${process.env.BACKEND_URL}/api/mpesa/callback`,
               AccountReference: accountRef,
               TransactionDesc: 'Rent Payment'
           },
           { headers: { Authorization: `Bearer ${auth}` } }
       );

       return response.data;
   }
   ```

### Stripe Integration

1. **Get Stripe Keys**
   - Sign up at [stripe.com](https://stripe.com)
   - Get API keys from dashboard

2. **Install Stripe**
   ```bash
   npm install stripe
   ```

3. **Update `.env`**
   ```
   STRIPE_SECRET_KEY=sk_live_xxxx
   STRIPE_PUBLISHABLE_KEY=pk_live_xxxx
   ```

4. **Update `server.js`**
   ```javascript
   const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

   async function processCardPayment(amount, token, email) {
       const paymentIntent = await stripe.paymentIntents.create({
           amount: Math.round(amount * 100),
           currency: 'kes',
           payment_method_types: ['card'],
           receipt_email: email
       });
       return paymentIntent;
   }
   ```

---

## Monitoring & Maintenance

### Error Monitoring (Sentry)

1. **Sign up at [sentry.io](https://sentry.io)**

2. **Install Sentry**
   ```bash
   npm install @sentry/node
   ```

3. **Add to `server.js`**
   ```javascript
   const Sentry = require('@sentry/node');

   Sentry.init({
       dsn: process.env.SENTRY_DSN,
       environment: process.env.NODE_ENV
   });
   ```

### Logging

```javascript
// Add to server.js
const fs = require('fs');
const path = require('path');

const logFile = fs.createWriteStream(
    path.join(__dirname, 'logs/app.log'),
    { flags: 'a' }
);

app.use((req, res, next) => {
    const log = `${new Date().toISOString()} ${req.method} ${req.path}\n`;
    logFile.write(log);
    next();
});
```

### Backup Strategy

```bash
# MongoDB backup
mongodump --uri="mongodb+srv://..." --out=/backups/kasahomes

# Automated backup (cron job)
# 0 2 * * * /path/to/backup.sh
```

### Performance Monitoring

1. **Sign up at [newrelic.com](https://newrelic.com) or [datadog.com](https://datadog.com)**
2. **Add APM to track API performance**
3. **Set up alerts for high error rates**

---

## ✅ Checklist Before Launch

- [ ] Update all environment variables
- [ ] Enable HTTPS/SSL
- [ ] Setup database backups
- [ ] Configure payment processors
- [ ] Add error monitoring
- [ ] Setup email notifications
- [ ] Test all API endpoints
- [ ] Performance testing
- [ ] Security audit
- [ ] Load testing
- [ ] Update README with deployment info
- [ ] Document API endpoints
- [ ] Setup monitoring dashboards
- [ ] Create runbook for common issues
- [ ] Train team on deployment process

---

## 🆘 Troubleshooting

### Backend won't start
```bash
# Check if port 5000 is in use
lsof -i :5000

# Kill process
kill -9 <PID>
```

### MongoDB connection failed
```bash
# Check connection string
# Verify IP whitelist on MongoDB Atlas
# Ensure firewall allows outbound connections
```

### High memory usage
```bash
# Enable Node.js memory monitoring
node --max-old-space-size=4096 server.js
```

---

## 📞 Support

For issues or questions:
- Create issue on GitHub
- Email: support@kasahomes.com
- Discord: [Join community](https://discord.gg/kasahomes)
