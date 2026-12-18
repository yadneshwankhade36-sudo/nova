#!/usr/bin/env sh
# One-command local setup: deps + database + seed.
set -e
cd "$(dirname "$0")/.."
[ -f .env ] || cp .env.example .env
npm install
npm run db:setup
echo "\nReady. Start with: npm run dev"
