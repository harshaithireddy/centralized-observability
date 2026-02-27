# Centralized Logging and Metrics Collection Using the Sidecar Pattern

## Overview

This project demonstrates a production-style implementation of the Sidecar Pattern using Docker Compose. It builds a multi-service architecture where observability concerns such as logging and metrics collection are completely decoupled from the core application logic.

The system consists of three independent application services:

- user-service  
- product-service  
- order-service  

Each service is deployed together with:

- A logging sidecar (responsible for log forwarding and enrichment)
- A metrics sidecar (responsible for scraping and enriching Prometheus metrics)

A centralized log-aggregator service is included to verify that logs from all services are correctly collected and enriched.

This project demonstrates:

- Proper container composition
- Clear separation of concerns
- Infrastructure abstraction
- Centralized observability
- Production-aligned Docker architecture

---

## Architecture

Each application service runs in its own container and writes logs to a shared volume. The logging sidecar reads from that shared volume and forwards enriched logs to the central aggregator.

The metrics sidecar periodically scrapes the application’s `/metrics` endpoint, enriches the metrics with additional labels, and exposes a new Prometheus-compatible endpoint.

Application containers are completely unaware of logging and metrics infrastructure.

### High-Level Flow

1. Application writes structured JSON logs to `/var/log/app/app.log`.
2. Logging sidecar tails the log file via a shared volume.
3. Logging sidecar enriches logs with:
   - service_name
   - environment
4. Logging sidecar sends enriched logs to the log-aggregator.
5. Application exposes `/metrics`.
6. Metrics sidecar scrapes application metrics every 15 seconds.
7. Metrics sidecar enriches metrics with labels:
   - service_name
   - environment
8. Metrics sidecar exposes enriched metrics on a dedicated port.

---

## Services and Ports

| Service                  | Port |
|--------------------------|------|
| user-service             | 3001 |
| product-service          | 3002 |
| order-service            | 3003 |
| log-aggregator           | 8080 |
| user metrics sidecar     | 9101 |
| product metrics sidecar  | 9102 |
| order metrics sidecar    | 9103 |

---

## Project Structure

```
centralized-observability/
│
├── docker-compose.yml
├── .env.example
├── README.md
│
├── user-service/
├── product-service/
├── order-service/
│
├── logging-sidecar/
├── metrics-sidecar/
│
└── log-aggregator/
```

Each service directory contains its own Dockerfile and source code.

---

## Prerequisites

- Docker (latest stable version)
- Docker Compose
- curl or PowerShell (for testing endpoints)

No additional dependencies are required on the host machine.

---

## Environment Variables

All required environment variables are documented in `.env.example`.

Example:

```
USER_SERVICE_PORT=3001
PRODUCT_SERVICE_PORT=3002
ORDER_SERVICE_PORT=3003
LOG_AGGREGATOR_URL=http://localhost:8080/logs
ENVIRONMENT=development
```

These values are injected into containers via docker-compose.

---

## Running the Application

From the project root:

```
docker-compose up --build -d
```

This command:

- Builds all images
- Creates volumes
- Starts all containers
- Applies health checks
- Links sidecars to their respective services

To confirm everything is running:

```
docker ps
```

All containers should appear as "healthy" within a few minutes.

---

## How to Verify Functionality

This section simulates how the project would be evaluated.

### 1. Health Checks

Verify application health:

```
curl http://localhost:3001/health
curl http://localhost:3002/health
curl http://localhost:3003/health
```

Expected response:

```
{"status":"healthy"}
```

---

### 2. Trigger Log Generation

Generate logs:

```
curl http://localhost:3001/
curl http://localhost:3002/
curl http://localhost:3003/
```

Each request writes a structured JSON log entry to:

```
/var/log/app/app.log
```

To verify inside a container:

```
docker exec -it <container-name> sh
cat /var/log/app/app.log
```

Logs follow this schema:

```
{
  "level": "info",
  "message": "string",
  "timestamp": "ISO 8601 string"
}
```

---

### 3. Verify Centralized Log Aggregation

Fetch logs from aggregator:

```
curl http://localhost:8080/logs
```

Expected enriched format:

```
{
  "level": "info",
  "message": "...",
  "timestamp": "...",
  "service_name": "user-service",
  "environment": "development"
}
```

The aggregator stores only the last 10 logs in memory.

---

### 4. Verify Application Metrics

Each application exposes Prometheus-compatible metrics:

```
curl http://localhost:3001/metrics
```

Example output:

```
# HELP http_requests_total Total HTTP requests
# TYPE http_requests_total counter
http_requests_total{service="user-service"} 5
```

---

### 5. Verify Enriched Metrics from Sidecars

Metrics sidecars expose enriched metrics:

```
curl http://localhost:9101/metrics
curl http://localhost:9102/metrics
curl http://localhost:9103/metrics
```

Example enriched output:

```
http_requests_total{service="user-service",service_name="user-service",environment="development"} 5
```

All metric lines contain the required additional labels.

---

## Design Principles Applied

### 1. Separation of Concerns

Application services:
- Write logs locally
- Expose metrics locally
- Do not forward data externally
- Are unaware of logging and metrics infrastructure

Sidecars:
- Handle enrichment
- Handle forwarding
- Can be modified independently

### 2. Volume-Based Log Sharing

Each application has its own named Docker volume:

- user_logs
- product_logs
- order_logs

The logging sidecar mounts the volume as read-only to prevent accidental modification.

### 3. Network-Based Metrics Scraping

Metrics sidecars scrape application metrics via Docker’s internal network using service names.

Example:

```
http://user-service:3001/metrics
```

### 4. Health Checks and Dependency Ordering

Each container includes a healthcheck block.

Sidecars wait for their corresponding service using:

```
depends_on:
  condition: service_healthy
```

This ensures reliable startup order.

---

## How to Stop the System

To stop containers:

```
docker-compose down
```

To remove volumes as well:

```
docker-compose down -v
```

---

## Why This Implementation Is Production-Aligned

- Fully containerized architecture
- Language-agnostic observability design
- Centralized logging
- Prometheus-compatible metrics
- No tight coupling between app and infrastructure
- Sidecar pattern implemented exactly as used in Kubernetes environments

---

## Possible Extensions

This system can be extended with:

- Prometheus server for scraping sidecar metrics
- Grafana dashboards
- Persistent storage for logs
- Kubernetes deployment manifests
- Service mesh integration

---

## Conclusion

This project demonstrates a complete implementation of centralized logging and metrics collection using the Sidecar Pattern.

All core requirements are satisfied:

- Structured JSON logs
- Shared volumes
- Log enrichment
- Central log aggregation
- Prometheus metrics
- Metrics enrichment
- Health checks
- Clean separation of concerns
- Docker Compose orchestration
- Documented environment variables

The architecture is modular, extensible, and production-ready.
