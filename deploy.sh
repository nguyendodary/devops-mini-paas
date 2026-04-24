#!/bin/bash
#
# ─── Deploy Script ────────────────────────────────────────────
# DevOps Mini PaaS - Production deployment script
#
# Usage:
#   ./deploy.sh [environment]
#   ./deploy.sh staging
#   ./deploy.sh production   (default)
#
# Steps:
#   1. Pull latest Docker images
#   2. Stop running containers
#   3. Start new containers
#   4. Run health checks
#   5. Cleanup old images
#

set -e  # Exit on any error

# ─── Configuration ────────────────────────────────────────────

ENVIRONMENT="${1:-production}"
COMPOSE_FILE="docker-compose.yml"
PROJECT_NAME="devops-paas"
MAX_HEALTH_RETRIES=30
HEALTH_CHECK_INTERVAL=2

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'  # No Color

# ─── Helper Functions ────────────────────────────────────────

log_info()    { echo -e "${BLUE}[INFO]${NC}  $1"; }
log_success() { echo -e "${GREEN}[OK]${NC}    $1"; }
log_warn()    { echo -e "${YELLOW}[WARN]${NC}  $1"; }
log_error()   { echo -e "${RED}[ERROR]${NC} $1"; }

# ─── Pre-flight Checks ───────────────────────────────────────

log_info "Starting deployment for environment: ${ENVIRONMENT}"
log_info "Project: ${PROJECT_NAME}"

# Check if Docker is available
if ! command -v docker &> /dev/null; then
    log_error "Docker is not installed or not in PATH"
    exit 1
fi

# Check if Docker Compose is available
if ! docker compose version &> /dev/null && ! docker-compose version &> /dev/null; then
    log_error "Docker Compose is not installed"
    exit 1
fi

# Determine compose command (v2 vs v1)
if docker compose version &> /dev/null; then
    COMPOSE_CMD="docker compose"
else
    COMPOSE_CMD="docker-compose"
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    log_warn "No .env file found, copying from .env.example"
    if [ -f ".env.example" ]; then
        cp .env.example .env
    else
        log_error "No .env.example file found either"
        exit 1
    fi
fi

log_success "Pre-flight checks passed"

# ─── Step 1: Pull Latest Images ─────────────────────────────

log_info "Step 1/5: Pulling latest Docker images..."
$COMPOSE_CMD -f $COMPOSE_FILE pull 2>/dev/null || {
    log_warn "Pull failed (images may need to be built locally)"
    log_info "Building images instead..."
    $COMPOSE_CMD -f $COMPOSE_FILE build
}
log_success "Images ready"

# ─── Step 2: Stop Running Containers ─────────────────────────

log_info "Step 2/5: Stopping running containers..."
$COMPOSE_CMD -f $COMPOSE_FILE down --remove-orphans 2>/dev/null || true
log_success "Containers stopped"

# ─── Step 3: Start New Containers ────────────────────────────

log_info "Step 3/5: Starting new containers..."
$COMPOSE_CMD -f $COMPOSE_FILE up -d
log_success "Containers started"

# ─── Step 4: Health Checks ──────────────────────────────────

log_info "Step 4/5: Running health checks..."

check_health() {
    local service=$1
    local url=$2
    local retries=0

    while [ $retries -lt $MAX_HEALTH_RETRIES ]; do
        retries=$((retries + 1))
        
        if curl -sf "$url" > /dev/null 2>&1; then
            log_success "$service is healthy"
            return 0
        fi
        
        log_info "Waiting for $service... (attempt $retries/$MAX_HEALTH_RETRIES)"
        sleep $HEALTH_CHECK_INTERVAL
    done
    
    log_error "$service health check failed after $MAX_HEALTH_RETRIES attempts"
    return 1
}

# Check backend health
check_health "Backend" "http://localhost:3001/api/health" || {
    log_error "Backend is not responding"
    $COMPOSE_CMD -f $COMPOSE_FILE logs backend
    exit 1
}

# Check frontend health
check_health "Frontend" "http://localhost:80" || {
    log_error "Frontend is not responding"
    $COMPOSE_CMD -f $COMPOSE_FILE logs frontend
    exit 1
}

# ─── Step 5: Cleanup ────────────────────────────────────────

log_info "Step 5/5: Cleaning up old images..."
docker image prune -f > /dev/null 2>&1 || true
log_success "Cleanup complete"

# ─── Summary ────────────────────────────────────────────────

echo ""
echo "═══════════════════════════════════════════════════"
log_success "Deployment completed successfully!"
echo "═══════════════════════════════════════════════════"
echo ""
echo "  Environment:  ${ENVIRONMENT}"
echo "  Frontend:     http://localhost:80"
echo "  Backend API:  http://localhost:3001/api"
echo "  Health Check: http://localhost:3001/api/health"
echo ""
echo "  View logs:    $COMPOSE_CMD logs -f"
echo "  Stop:         $COMPOSE_CMD down"
echo ""

exit 0
