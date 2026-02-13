# Centralized Logging and Metrics Collection System

This project implements a multi-service application using the **Sidecar Pattern** for centralized logging and metrics collection, orchestrated with Docker Compose.

## Architecture

The system consists of three main application services (`user-service`, `product-service`, `order-service`), each paired with two sidecar containers:

1.  **Logging Sidecar**: Tails the application's log file (shared via Docker volume), enriches the logs with metadata (`service_name`, `environment`), and forwards them to a central Log Aggregator.
2.  **Metrics Sidecar**: Scrapes the application's `/metrics` endpoint (Prometheus format), enriches the metrics with labels (`service_name`, `environment`), and exposes an enriched Prometheus-compatible endpoint on a dedicated port.

A **Mock Log Aggregator** is included to receive and verify the forwarded logs.

## Key Features

- **Separation of Concerns**: Application code is completely agnostic to logging and metrics infrastructure
- **Shared Volumes**: Log files are shared between application and logging sidecar via Docker volumes
- **Health Checks**: All services include health checks for robust orchestration
- **Prometheus Format**: Metrics are exposed in standard Prometheus text format
- **Log Enrichment**: Logs are enriched with service name and environment metadata
- **Metrics Enrichment**: Metrics are enriched with service_name and environment labels

## Prerequisites

- Docker
- Docker Compose

## Deployment Options

### Local Development (Docker Compose)
Use Docker Compose to run the full stack locally (recommended for development and testing).

### Cloud Deployment
- **Render.com**: See [RENDER_DEPLOYMENT_GUIDE.md](RENDER_DEPLOYMENT_GUIDE.md) for detailed instructions
- **Railway.app**: One-click deploy with Docker Compose support
- **Google Cloud Run**: Deploy each service as a containerized app
- **AWS ECS/Fargate**: Use ECS CLI with Docker Compose files

⚠️ **Note**: Vercel is NOT compatible with this Docker-based architecture.

## Quick Start (Local)

1.  Clone the repository.
2.  Create the environment file:
    ```bash
    cp .env.example .env
    ```
3.  Start the entire stack:
    ```bash
    docker-compose up --build -d
    ```
4.  Verify services are running (all should show as healthy):
    ```bash
    docker-compose ps
    ```

## Verification

### 1. Log Aggregator
The Log Aggregator runs on port **8080**.

- **View received logs** (last 10):
  ```bash
  curl http://localhost:8080/logs
  ```

- **Send a manual log**:
  ```bash
  curl -X POST http://localhost:8080/logs \
    -H "Content-Type: application/json" \
    -d '{"service_name": "manual", "environment": "test", "level": "info", "message": "Test log", "timestamp": "2024-01-01T10:00:00Z"}'
  ```

### 2. Application Services

Each service runs internally on its configured port. To generate logs and metrics:

```bash
# Generate logs in user-service
docker-compose exec user-service curl http://localhost:3001/

# Generate logs in product-service
docker-compose exec product-service curl http://localhost:3002/

# Create an order (generates logs in order-service)
docker-compose exec order-service curl -X POST http://localhost:3003/orders
```

### 3. Metrics Sidecars

Metrics sidecars expose enriched Prometheus metrics on the following ports:
- **User Metrics**: `http://localhost:9001/metrics`
- **Product Metrics**: `http://localhost:9002/metrics`
- **Order Metrics**: `http://localhost:9003/metrics`

View enriched metrics:
```bash
curl http://localhost:9001/metrics
curl http://localhost:9002/metrics
curl http://localhost:9003/metrics
```

You should see metrics with `service_name` and `environment` labels added.

### 4. Log Files

Inspect log files within application containers:
```bash
docker-compose exec user-service cat /var/log/app/app.log
docker-compose exec product-service cat /var/log/app/app.log
docker-compose exec order-service cat /var/log/app/app.log
```

Each log entry should be in JSON format with `level`, `message`, and `timestamp` fields.

## Directory Structure

- `user-service/`, `product-service/`, `order-service/`: Application source code
- `logging-sidecar/`: Generic logging agent sidecar
- `metrics-sidecar/`: Generic metrics exporter sidecar
- `log-aggregator/`: Mock service to receive and display logs
- `docker-compose.yml`: Orchestration definition
- `.env.example`: Environment variable documentation

## Implementation Details

### Application Services

Each application service:
- Writes structured JSON logs to `/var/log/app/app.log`
- Exposes a `/metrics` endpoint in Prometheus text format
- Has a `/health` endpoint for health checks
- Is completely unaware of the logging/metrics infrastructure

### Logging Sidecar

- Tails the shared log file using Node.js `fs.watchFile`
- Parses JSON log entries
- Enriches with `service_name` and `environment` fields
- Forwards enriched logs to the log aggregator via HTTP POST

### Metrics Sidecar

- Periodically scrapes the application's `/metrics` endpoint
- Parses Prometheus text format
- Adds `service_name` and `environment` labels to each metric
- Exposes enriched metrics on a dedicated port

### Log Aggregator

- Receives logs via POST `/logs` (returns 202 Accepted)
- Stores last 100 logs in memory
- Exposes GET `/logs` to retrieve last 10 logs
- Includes basic schema validation

## Stopping the Stack

```bash
docker-compose down
```

To remove volumes as well:
```bash
docker-compose down -v
```

## Environment Variables

All required environment variables are documented in `.env.example`. Key variables:

- `ENVIRONMENT`: Deployment environment (e.g., "development", "production")
- `LOG_AGGREGATOR_URL`: URL for the log aggregator service

## Notes

- The application services are not exposed on the host network to simulate service isolation
- Use `docker-compose exec` to interact with services directly
- Health checks ensure services start in the correct order
- Logging sidecars mount volumes as read-only (`:ro`) for security
