#!/bin/bash
#
# Deploy Script - Pulls image, stops old container, runs new container
# Usage: ./deploy.sh <project_id> <deployment_id>
#
# Environment variables:
#   DEPLOYMENT_ID - Unique deployment identifier
#   PROJECT_ID    - Project being deployed
#

set -e  # Exit on any error

# Configuration
PROJECT_ID="${1:-$PROJECT_ID}"
DEPLOYMENT_ID="${2:-$DEPLOYMENT_ID}"
DOCKER_REGISTRY="${DOCKER_REGISTRY:-localhost:5000}"
CONTAINER_NAME="app-${PROJECT_ID}"
NETWORK_NAME="devops-paas-network"

# Logging helper
log() {
  echo "[$(date -u '+%Y-%m-%dT%H:%M:%SZ')] [Deploy:${DEPLOYMENT_ID}] $1"
}

# Error handler
error_exit() {
  log "FATAL: $1"
  exit 1
}

# Validate required arguments
if [ -z "$PROJECT_ID" ]; then
  error_exit "PROJECT_ID is required"
fi

log "Starting deployment for project: ${PROJECT_ID}"

# Step 1: Pull the latest Docker image
log "Pulling latest image from registry..."
docker pull "${DOCKER_REGISTRY}/${PROJECT_ID}:latest" || error_exit "Failed to pull image"

# Step 2: Stop and remove the old container (if running)
if docker ps -a --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
  log "Stopping existing container: ${CONTAINER_NAME}"
  docker stop "$CONTAINER_NAME" || log "Warning: Failed to stop container (may not be running)"
  
  log "Removing old container: ${CONTAINER_NAME}"
  docker rm "$CONTAINER_NAME" || log "Warning: Failed to remove container"
else
  log "No existing container found with name: ${CONTAINER_NAME}"
fi

# Step 3: Ensure network exists
if ! docker network ls --format '{{.Name}}' | grep -q "^${NETWORK_NAME}$"; then
  log "Creating Docker network: ${NETWORK_NAME}"
  docker network create "$NETWORK_NAME" || error_exit "Failed to create network"
fi

# Step 4: Run the new container
log "Starting new container: ${CONTAINER_NAME}"
docker run -d \
  --name "$CONTAINER_NAME" \
  --network "$NETWORK_NAME" \
  --restart unless-stopped \
  -e "NODE_ENV=production" \
  -e "DEPLOYMENT_ID=${DEPLOYMENT_ID}" \
  "${DOCKER_REGISTRY}/${PROJECT_ID}:latest" \
  || error_exit "Failed to start new container"

# Step 5: Health check - wait for container to be healthy
log "Running health check..."
MAX_RETRIES=30
RETRY_COUNT=0
HEALTHY=false

while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
  RETRY_COUNT=$((RETRY_COUNT + 1))
  
  CONTAINER_STATUS=$(docker inspect --format='{{.State.Status}}' "$CONTAINER_NAME" 2>/dev/null || echo "not_found")
  
  if [ "$CONTAINER_STATUS" = "running" ]; then
    HEALTHY=true
    break
  fi
  
  log "Waiting for container... (attempt ${RETRY_COUNT}/${MAX_RETRIES}, status: ${CONTAINER_STATUS})"
  sleep 2
done

if [ "$HEALTHY" = false ]; then
  log "Container failed to start within timeout"
  docker logs "$CONTAINER_NAME" 2>&1 || true
  error_exit "Health check failed"
fi

# Step 6: Cleanup old images
log "Cleaning up unused images..."
docker image prune -f > /dev/null 2>&1 || log "Warning: Failed to prune images"

log "Deployment completed successfully!"
log "Container ${CONTAINER_NAME} is running with image ${DOCKER_REGISTRY}/${PROJECT_ID}:latest"

exit 0
