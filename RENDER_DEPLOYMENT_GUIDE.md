# Render.com Deployment Guide for ObservaStack

This guide will help you deploy the ObservaStack microservices application to Render.com.

## Important: Limitations on Render.com

⚠️ **The sidecar pattern has limitations on Render.com:**

Unlike Docker Compose where containers share volumes and networks, Render.com runs each service **independently**:
- **Logging sidecars cannot access application log files** (no shared volumes)
- **Services communicate over HTTPS** (not internal Docker network)
- **Each service is deployed separately** (not in a pod/group)

This means the logging sidecar component will **not work as designed**. However, the metrics sidecars and main services will work.

## Prerequisites

1. **GitHub Account**: Your code must be in a GitHub repository
2. **Render.com Account**: Sign up at [render.com](https://render.com)
3. **Repository**: Fork or push your code to GitHub

## Deployment Options

### Option 1: Blueprint Deployment (Recommended - Easiest)

This uses the `render.yaml` file to deploy all services at once.

#### Steps:

1. **Push to GitHub**:
   ```bash
   git add .
   git commit -m "Add Render.com configuration"
   git push origin main
   ```

2. **Go to Render Dashboard**:
   - Visit [render.com/dashboard](https://dashboard.render.com)
   - Click **"New +"** → **"Blueprint"**

3. **Connect Repository**:
   - Connect your GitHub account
   - Select repository: `ramalokeshreddyp/ObservaStack`
   - Branch: `main`

4. **Review Services**:
   Render will detect `render.yaml` and show all 10 services:
   - 4 Web Services (user, product, order, log-aggregator)
   - 6 Background Workers (metrics + logging sidecars)

5. **Deploy**:
   - Click **"Apply"**
   - Wait 10-15 minutes for all services to build and deploy

6. **Update URLs**:
   After deployment, update the service URLs in environment variables:
   - Go to each metrics sidecar
   - Update `APP_METRICS_URL` with actual Render URLs
   - Go to each logging sidecar  
   - Update `LOG_AGGREGATOR_URL` with actual Render URL

---

### Option 2: Manual Deployment (More Control)

Deploy each service individually for more control.

#### Step 1: Deploy Log Aggregator

1. **New Web Service**:
   - Dashboard → **"New +"** → **"Web Service"**
   - Connect repository: `ramalokeshreddyp/ObservaStack`

2. **Configure**:
   - **Name**: `log-aggregator`
   - **Environment**: `Docker`
   - **Dockerfile Path**: `./log-aggregator/Dockerfile`
   - **Docker Build Context**: `./log-aggregator`

3. **Plan**: Select **Free** or **Starter** ($7/month)

4. **Environment Variables**:
   ```
   PORT=8080
   ```

5. **Health Check Path**: `/health`

6. **Deploy** → Copy the URL (e.g., `https://log-aggregator.onrender.com`)

#### Step 2: Deploy User Service

1. **New Web Service**:
   - Name: `user-service`
   - Dockerfile Path: `./user-service/Dockerfile`
   - Docker Build Context: `./user-service`

2. **Environment Variables**:
   ```
   SERVICE_NAME=user-service
   PORT=3001
   ```

3. **Health Check Path**: `/health`

4. **Deploy** → Copy URL

#### Step 3: Deploy Product Service

1. **New Web Service**:
   - Name: `product-service`
   - Dockerfile Path: `./product-service/Dockerfile`
   - Docker Build Context: `./product-service`

2. **Environment Variables**:
   ```
   SERVICE_NAME=product-service
   PORT=3002
   ```

3. **Deploy** → Copy URL

#### Step 4: Deploy Order Service

1. **New Web Service**:
   - Name: `order-service`
   - Dockerfile Path: `./order-service/Dockerfile`
   - Docker Build Context: `./order-service`

2. **Environment Variables**:
   ```
   SERVICE_NAME=order-service
   PORT=3003
   ```

3. **Deploy** → Copy URL

#### Step 5: Deploy Metrics Sidecars (Background Workers)

For each service (user, product, order):

1. **New Background Worker**:
   - Name: `{service}-metrics-sidecar`
   - Dockerfile Path: `./metrics-sidecar/Dockerfile`
   - Docker Build Context: `./metrics-sidecar`

2. **Environment Variables**:
   ```
   SERVICE_NAME={service}-service
   ENVIRONMENT=production
   APP_METRICS_URL=https://{service}-service.onrender.com/metrics
   PORT=900X
   ```

3. **Deploy**

#### Step 6: Deploy Logging Sidecars (Background Workers)

⚠️ **Note**: These won't work properly without shared volumes.

For each service:

1. **New Background Worker**:
   - Name: `{service}-logging-sidecar`
   - Dockerfile Path: `./logging-sidecar/Dockerfile`
   - Docker Build Context: `./logging-sidecar`

2. **Environment Variables**:
   ```
   SERVICE_NAME={service}-service
   ENVIRONMENT=production
   LOG_AGGREGATOR_URL=https://log-aggregator.onrender.com/logs
   LOG_FILE_PATH=/var/log/app/app.log
   ```

---

## Testing Your Deployment

### 1. Test Application Services

```bash
# User Service
curl https://user-service.onrender.com/

# Product Service
curl https://product-service.onrender.com/

# Order Service
curl -X POST https://order-service.onrender.com/orders
```

### 2. Test Log Aggregator

```bash
# View logs
curl https://log-aggregator.onrender.com/logs

# Send test log
curl -X POST https://log-aggregator.onrender.com/logs \
  -H "Content-Type: application/json" \
  -d '{
    "service_name": "test",
    "environment": "production",
    "level": "info",
    "message": "Test from Render",
    "timestamp": "2026-02-13T10:00:00Z"
  }'
```

### 3. Test Metrics Sidecars

```bash
# User metrics (via sidecar)
curl https://user-metrics-sidecar.onrender.com/metrics

# Product metrics
curl https://product-metrics-sidecar.onrender.com/metrics

# Order metrics
curl https://order-metrics-sidecar.onrender.com/metrics
```

---

## Cost Estimation

### Free Tier
- **750 hours/month** of free compute across all services
- Services spin down after 15 minutes of inactivity
- Cold start time: ~30 seconds

**With 10 services**: You'll exceed free tier quickly

### Paid Plan
- **Starter**: $7/service/month = **$70/month** for all 10 services
- Always-on (no cold starts)
- Better performance

---

## Limitations & Workarounds

### Issue 1: No Shared Volumes

**Problem**: Logging sidecars can't access application log files

**Workarounds**:
1. **Stream logs over HTTP**: Modify apps to POST logs directly to aggregator
2. **Use Render's native logging**: Access via Render dashboard
3. **External logging service**: Use Datadog, LogDNA, Papertrail
4. **Remove logging sidecars**: Only use metrics sidecars

### Issue 2: Services on Separate URLs

**Problem**: Services don't share a network like Docker Compose

**Solution**: Use HTTPS URLs in environment variables (already configured in `render.yaml`)

### Issue 3: Cold Starts (Free Tier)

**Problem**: Services sleep after 15 minutes of inactivity

**Solutions**:
1. Upgrade to Starter plan ($7/month per service)
2. Use a cron job to ping services every 10 minutes
3. Accept cold starts for development/demo

---

## Environment Variables Reference

After deployment, update these in Render dashboard:

### Metrics Sidecars
```bash
# User Metrics Sidecar
APP_METRICS_URL=https://user-service.onrender.com/metrics

# Product Metrics Sidecar
APP_METRICS_URL=https://product-service.onrender.com/metrics

# Order Metrics Sidecar
APP_METRICS_URL=https://order-service.onrender.com/metrics
```

### Logging Sidecars
```bash
LOG_AGGREGATOR_URL=https://log-aggregator.onrender.com/logs
```

---

## Troubleshooting

### Build Failures

**Check Dockerfile paths**:
- Ensure `Dockerfile` exists in each service directory
- Verify Docker Build Context is correct

**Check logs**:
- Dashboard → Select service → Logs tab

### Service Not Starting

**Check health checks**:
- Verify `/health` endpoint exists
- Increase startup timeout in settings

**Check environment variables**:
- Ensure all required variables are set

### Can't Access Service

**Check deployment status**:
- Service should show "Live" status
- Green checkmark next to service name

**Test URL**:
```bash
curl https://your-service.onrender.com/health
```

---

## Alternative: Better Platform for This Project

**Consider Railway.app instead** if you want:
- Better Docker Compose support
- Shared volumes (for logging sidecars to work)
- Simpler configuration
- Lower cost ($5/month for starter)

**Or Google Cloud Run**:
- True container orchestration
- Better suited for microservices
- Pay-per-use pricing

---

## Next Steps

1. ✅ Push code to GitHub
2. ✅ Create Render account
3. ✅ Deploy using Blueprint (Option 1)
4. ✅ Update service URLs in environment variables
5. ✅ Test all endpoints
6. ⚠️ Consider workarounds for logging sidecars

**Need help?** Check [Render.com Docs](https://render.com/docs) or reach out to their support.
