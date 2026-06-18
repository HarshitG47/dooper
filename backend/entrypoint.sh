#!/bin/sh
set -e

echo "▶ Running database seed..."
node /app/backend/scripts/seed.js

echo "▶ Starting Express server..."
exec node /app/backend/src/server.js
