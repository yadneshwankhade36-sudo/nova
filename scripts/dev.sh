#!/usr/bin/env sh
# Start the dev server on http://localhost:3000
set -e
cd "$(dirname "$0")/.."
exec npm run dev
