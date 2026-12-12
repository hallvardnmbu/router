#!/usr/bin/env bash
set -euo pipefail

BUN="$HOME/.bun/bin/bun"
cd /var/www/router

"$BUN" upgrade

# Reset parent repo to match its remote tracking branch
git fetch --all --prune
git reset --hard @{u}
git clean -fd

# Discard local changes in existing submodules, then init & update all to latest remote
git submodule foreach --recursive 'git reset --hard && git clean -fd'
git submodule update --init --recursive --remote --force

# Build specific submodules.
(cd src/reinli && "$BUN" install && "$BUN" run build)
(cd src/ferniss && "$BUN" install && "$BUN" run build)

sudo systemctl restart router
sudo systemctl is-active router
