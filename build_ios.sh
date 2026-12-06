#!/usr/bin/env bash
set -euo pipefail

echo "=== Loplao iOS Build & Xcode Sync ==="

# 1. Write public Production .env.local (no secrets)
cat << 'EOF' > .env.local
NEXT_PUBLIC_API_URL=https://tibetan-backend.onrender.com
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_Y2xlcmsubG9wbGFvLmNvbSQ
EOF
echo "[1/6] Wrote .env.local (Clerk Production)"

# 2. Install JS dependencies + Capacitor iOS
npm install
if ! node -e "require('./package.json').dependencies['@capacitor/ios'] || process.exit(1)" 2>/dev/null; then
  npm install @capacitor/ios@^8.5.1
fi
echo "[2/6] Dependencies installed"

# 3. Build Next.js static export
npm run build
echo "[3/6] Next.js static export built"

# 4. Add iOS platform if not already present
if [ ! -d "ios" ]; then
  npx cap add ios
fi
echo "[4/6] Capacitor iOS ready"

# 5. Generate iOS app icons & splash screen + sync
npx @capacitor/assets generate --ios || echo "(Skipping asset generation — icons may already exist)"
npx cap sync ios
echo "[5/6] Capacitor iOS synced"

# 6. Open Xcode
echo "[6/6] Opening Xcode..."
npx cap open ios
