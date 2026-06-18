#!/bin/bash
# ─────────────────────────────────────────────────────────────────────────────
#  Dooper ShiftSync — Google Cloud Run + Cloud SQL Deployment Script
#
#  Prerequisites:
#    1. gcloud CLI installed & authenticated:  gcloud auth login
#    2. Docker installed
#    3. Fill in the variables below before running
#
#  Usage:
#    chmod +x deploy.sh && ./deploy.sh
# ─────────────────────────────────────────────────────────────────────────────
set -e

# ── CONFIGURATION — edit these before running ─────────────────────────────────
PROJECT_ID="your-gcp-project-id"          # gcloud config get-value project
REGION="us-central1"
SERVICE_NAME="dooper-shiftsync"
IMAGE_NAME="gcr.io/${PROJECT_ID}/${SERVICE_NAME}"

# Cloud SQL
CLOUDSQL_INSTANCE="${PROJECT_ID}:${REGION}:dooper-mysql"  # created below if missing
DB_NAME="dooper_shiftsync"
DB_USER="dooper_user"
DB_PASSWORD="your-password"   # change this!

# ── Step 0: Set project ───────────────────────────────────────────────────────
echo "▶ Setting GCP project to: ${PROJECT_ID}"
gcloud config set project "${PROJECT_ID}"

# ── Step 1: Enable required APIs ─────────────────────────────────────────────
echo "▶ Enabling required GCP APIs..."
gcloud services enable \
  run.googleapis.com \
  sqladmin.googleapis.com \
  artifactregistry.googleapis.com \
  cloudbuild.googleapis.com \
  --project="${PROJECT_ID}"

# ── Step 2: Create Cloud SQL instance (MySQL 8) ───────────────────────────────
echo "▶ Checking / creating Cloud SQL instance..."
if ! gcloud sql instances describe dooper-mysql --project="${PROJECT_ID}" &>/dev/null; then
  echo "   Creating Cloud SQL instance (this takes ~5 min)..."
  gcloud sql instances create dooper-mysql \
    --database-version=MYSQL_8_0 \
    --tier=db-f1-micro \
    --region="${REGION}" \
    --root-password="${DB_PASSWORD}" \
    --project="${PROJECT_ID}"
else
  echo "   Cloud SQL instance already exists — skipping."
fi

# ── Step 3: Create database & user ───────────────────────────────────────────
echo "▶ Creating database and user..."
gcloud sql databases create "${DB_NAME}" \
  --instance=dooper-mysql \
  --project="${PROJECT_ID}" 2>/dev/null || echo "   Database already exists — skipping."

gcloud sql users create "${DB_USER}" \
  --instance=dooper-mysql \
  --password="${DB_PASSWORD}" \
  --project="${PROJECT_ID}" 2>/dev/null || echo "   User already exists — skipping."

echo "   ✅ User ready (gcloud sql users create grants full instance access in Cloud SQL)."

# ── Step 4: Build & push Docker image ────────────────────────────────────────
echo "▶ Building Docker image: ${IMAGE_NAME}"
gcloud builds submit \
  --tag "${IMAGE_NAME}" \
  --project="${PROJECT_ID}" \
  .

# ── Step 5: Deploy to Cloud Run ───────────────────────────────────────────────
echo "▶ Deploying to Cloud Run..."
gcloud run deploy "${SERVICE_NAME}" \
  --quiet \
  --image "${IMAGE_NAME}" \
  --region "${REGION}" \
  --platform managed \
  --allow-unauthenticated \
  --port 8080 \
  --min-instances 0 \
  --add-cloudsql-instances "${CLOUDSQL_INSTANCE}" \
  --set-env-vars "\
DB_SOCKET_PATH=/cloudsql/${CLOUDSQL_INSTANCE},\
DB_USER=${DB_USER},\
DB_PASSWORD=${DB_PASSWORD},\
DB_NAME=${DB_NAME}" \
  --project="${PROJECT_ID}"

# ── Done ──────────────────────────────────────────────────────────────────────
SERVICE_URL=$(gcloud run services describe "${SERVICE_NAME}" \
  --region "${REGION}" \
  --format "value(status.url)" \
  --project="${PROJECT_ID}")

echo ""
echo "✅ Deployment complete!"
echo "   🌐 Live URL: ${SERVICE_URL}"
echo ""
echo "   Mock Login credentials (seeded on first boot):"
echo "     Admin    → SuperAdmin"
echo "     Hospital → City Central Hospital  (or ID: 1)"
echo "     Hospital → Mercy General          (or ID: 2)"
echo "     Doctor   → Dr. Smith             (or ID: 1)"
echo "     DRA      → Alice                 (or ID: 1)"
