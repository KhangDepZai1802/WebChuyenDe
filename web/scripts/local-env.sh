#!/usr/bin/env bash
# Ghi khóa của Supabase chạy trên máy vào web/.env.local (file này không vào git).
set -euo pipefail
cd "$(dirname "$0")/../.."
eval "$(web/node_modules/.bin/supabase status --workdir . -o env 2>/dev/null </dev/null | grep -E '^(API_URL|PUBLISHABLE_KEY|SECRET_KEY)=')"
cat > web/.env.local <<END
NEXT_PUBLIC_SUPABASE_URL=$API_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=$PUBLISHABLE_KEY
SUPABASE_SECRET_KEY=$SECRET_KEY
CRON_SECRET=thu-tren-may
END
echo "Đã ghi web/.env.local"
