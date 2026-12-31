#!/usr/bin/env bash
cd "$(dirname "$0")" || exit 1

if ! command -v node >/dev/null 2>&1; then
  echo "[HKTVault] Node.js is not installed."
  echo "Please install Node.js LTS from: https://nodejs.org"
  read -r -p "Press Enter to exit..."
  exit 1
fi

echo "[HKTVault] Starting Web Studio..."
node bin/hktvault.mjs
