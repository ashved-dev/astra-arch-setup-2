#!/usr/bin/env bash
set -euo pipefail

if [ ! -f "package.json" ]; then
  echo "No package.json found; skipping quality gates for repository bootstrap."
  exit 0
fi

if [ -f "package-lock.json" ]; then
  npm ci
else
  npm install
fi

npm run lint --if-present
npm run build --if-present

if node -e "const pkg = require('./package.json'); process.exit(pkg.scripts && pkg.scripts.test ? 0 : 1)"; then
  if node -e "const pkg = require('./package.json'); process.exit(/(^|\s)vitest(\s|$)/.test(pkg.scripts.test) ? 0 : 1)"; then
    npm test -- --run
  else
    npm test
  fi
else
  echo "No test script configured; skipping tests."
fi
