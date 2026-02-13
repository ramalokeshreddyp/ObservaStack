# Render.com Deployment Checklist

Follow these steps in order to deploy ObservaStack to Render.com.

## ☑️ Pre-Deployment

- [ ] Ensure code is pushed to GitHub repository
- [ ] Verify all Dockerfiles exist in service directories
- [ ] Confirm `render.yaml` is in project root
- [ ] Create Render.com account (if not already done)

## ☑️ Deployment

- [ ] **Step 1**: Go to https://dashboard.render.com
- [ ] **Step 2**: Click "New +" button in top right
- [ ] **Step 3**: Select "Blueprint"
- [ ] **Step 4**: Connect your GitHub account
- [ ] **Step 5**: Select repository: `ramalokeshreddyp/ObservaStack`
- [ ] **Step 6**: Select branch: `main`
- [ ] **Step 7**: Review services (should show 10 total)
  - [ ] log-aggregator (Web Service)
  - [ ] user-service (Web Service)
  - [ ] product-service (Web Service)
  - [ ] order-service (Web Service)
  - [ ] user-metrics-sidecar (Background Worker)
  - [ ] product-metrics-sidecar (Background Worker)
  - [ ] order-metrics-sidecar (Background Worker)
  - [ ] user-logging-sidecar (Background Worker)
  - [ ] product-logging-sidecar (Background Worker)
  - [ ] order-logging-sidecar (Background Worker)
- [ ] **Step 8**: Click "Apply" button
- [ ] **Step 9**: Wait 10-15 minutes for deployment to complete

## ☑️ Post-Deployment Configuration

After all services show "Live" status:

- [ ] **Copy service URLs** from Render dashboard:
  - [ ] Log Aggregator URL: `__________________.onrender.com`
  - [ ] User Service URL: `__________________.onrender.com`
  - [ ] Product Service URL: `__________________.onrender.com`
  - [ ] Order Service URL: `__________________.onrender.com`

- [ ] **Update Metrics Sidecars**:
  - [ ] Go to `user-metrics-sidecar` → Environment → Edit
    - [ ] Change `APP_METRICS_URL` to: `https://user-service.onrender.com/metrics`
    - [ ] Click "Save Changes"
  - [ ] Go to `product-metrics-sidecar` → Environment → Edit
    - [ ] Change `APP_METRICS_URL` to: `https://product-service.onrender.com/metrics`
    - [ ] Click "Save Changes"
  - [ ] Go to `order-metrics-sidecar` → Environment → Edit
    - [ ] Change `APP_METRICS_URL` to: `https://order-service.onrender.com/metrics`
    - [ ] Click "Save Changes"

- [ ] **Update Logging Sidecars**:
  - [ ] Go to `user-logging-sidecar` → Environment → Edit
    - [ ] Change `LOG_AGGREGATOR_URL` to: `https://log-aggregator.onrender.com/logs`
    - [ ] Click "Save Changes"
  - [ ] Go to `product-logging-sidecar` → Environment → Edit
    - [ ] Change `LOG_AGGREGATOR_URL` to: `https://log-aggregator.onrender.com/logs`
    - [ ] Click "Save Changes"
  - [ ] Go to `order-logging-sidecar` → Environment → Edit
    - [ ] Change `LOG_AGGREGATOR_URL` to: `https://log-aggregator.onrender.com/logs`
    - [ ] Click "Save Changes"

## ☑️ Testing

Test each service to ensure it's working:

- [ ] **Test Log Aggregator**:
  ```bash
  curl https://log-aggregator.onrender.com/logs
  ```
  Expected: JSON array of logs

- [ ] **Test User Service**:
  ```bash
  curl https://user-service.onrender.com/
  ```
  Expected: "User Service is running"

- [ ] **Test Product Service**:
  ```bash
  curl https://product-service.onrender.com/
  ```
  Expected: "Product Service is running"

- [ ] **Test Order Service**:
  ```bash
  curl https://order-service.onrender.com/
  ```
  Expected: "Order Service is running"

- [ ] **Test Metrics Endpoints**:
  ```bash
  curl https://user-service.onrender.com/metrics
  curl https://product-service.onrender.com/metrics
  curl https://order-service.onrender.com/metrics
  ```
  Expected: Prometheus-formatted metrics

## ☑️ Troubleshooting

If any service fails to deploy:

- [ ] Check service logs in Render dashboard
- [ ] Verify Dockerfile path is correct
- [ ] Ensure all environment variables are set
- [ ] Check Docker Build Context setting
- [ ] Verify health check endpoint exists

## 📝 Notes

**Important Limitations on Render.com:**
- Logging sidecars won't work as designed (no shared volumes)
- Services communicate over HTTPS (not internal network)
- Free tier services sleep after 15 minutes of inactivity

**Recommended Plan:**
- For demo: Free tier (with cold starts)
- For production: Starter plan ($7/service/month)

## ✅ Deployment Complete!

Once all checkboxes are complete, your ObservaStack is deployed and running on Render.com!

**Share your deployment:**
- Log Aggregator: `https://log-aggregator.onrender.com`
- User Service: `https://user-service.onrender.com`
- Product Service: `https://product-service.onrender.com`
- Order Service: `https://order-service.onrender.com`
