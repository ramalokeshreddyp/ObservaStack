# Quick Deployment Reference

## Render.com (Recommended for Docker)

### Prerequisites
- ✅ Code pushed to GitHub
- ✅ Render.com account created

### Steps

1. **Go to Render Dashboard**: https://dashboard.render.com

2. **Click "New +" → "Blueprint"**

3. **Connect your GitHub repository**:
   - Repository: `ramalokeshreddyp/ObservaStack`
   - Branch: `main`

4. **Review detected services** (from `render.yaml`):
   - ✅ 4 Web Services
   - ✅ 6 Background Workers

5. **Click "Apply"** → Wait 10-15 minutes

6. **After deployment, get your service URLs**:
   - Log Aggregator: `https://log-aggregator.onrender.com`
   - User Service: `https://user-service.onrender.com`
   - Product Service: `https://product-service.onrender.com`
   - Order Service: `https://order-service.onrender.com`

7. **Update environment variables** in each metrics sidecar:
   - Go to service settings
   - Update `APP_METRICS_URL` with actual service URLs

### Test Deployment

```bash
# Test log aggregator
curl https://log-aggregator.onrender.com/logs

# Test user service
curl https://user-service.onrender.com/

# Test metrics
curl https://user-service.onrender.com/metrics
```

### Pricing
- **Free Tier**: 750 hours/month (services sleep after 15 min)
- **Starter**: $7/service/month ($70/month for 10 services)

---

## Railway.app (Alternative - Easier)

### Steps

1. **Go to Railway**: https://railway.app

2. **"New Project" → "Deploy from GitHub repo"**

3. **Select repository**: `ramalokeshreddyp/ObservaStack`

4. **Railway auto-detects** `docker-compose.yml`

5. **Click "Deploy"** → Done!

### Pricing
- **$5/month** for hobby plan
- Better Docker Compose support than Render

---

## Google Cloud Run (Scalable)

### Steps

1. **Install Google Cloud CLI**:
   ```bash
   gcloud init
   ```

2. **Deploy each service**:
   ```bash
   gcloud run deploy user-service \
     --source ./user-service \
     --platform managed \
     --region us-central1
   ```

3. **Repeat for all services**

### Pricing
- **Pay-per-use** ($0.00002400/vCPU-second)
- Free tier: 2 million requests/month

---

## Why NOT Vercel?

❌ Vercel doesn't support:
- Docker containers
- Multi-container applications  
- Persistent services
- Shared volumes

✅ Vercel is for:
- Static sites
- Serverless functions
- Next.js/React apps

---

## Recommended Platform by Use Case

| Use Case | Platform | Why |
|----------|----------|-----|
| **Demo/Portfolio** | Railway.app | Easiest, cheapest, Docker Compose support |
| **Production** | Google Cloud Run | Scalable, reliable, pay-per-use |
| **Learning** | Render.com | Free tier, good docs |
| **Enterprise** | AWS ECS | Full control, integrations |

---

## Full Documentation

See [RENDER_DEPLOYMENT_GUIDE.md](RENDER_DEPLOYMENT_GUIDE.md) for complete Render.com instructions.
