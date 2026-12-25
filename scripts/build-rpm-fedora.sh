#!/usr/bin/env bash
# Builds the RPM on Fedora 44, from the project folder. Tested in a virtual
# machine that was made from Fedora's Cloud image.
set -euo pipefail

sudo dnf install -y --setopt=install_weak_deps=False webkit2gtk4.1-devel gtk3-devel librsvg2-devel openssl-devel dbus-devel libxdo-devel libayatana-appindicator-gtk3-devel gcc gcc-c++ make patchelf rpm-build file nodejs24 nodejs24-npm rust cargo
export PATH="$HOME/.local/bin:$PATH"
mkdir -p "$HOME/.local/bin"
# Fedora can install Node 24 beside another version, without the name "node".
command -v node >/dev/null || ln -s /usr/bin/node-24 "$HOME/.local/bin/node"
command -v npm >/dev/null || ln -s /usr/bin/npm-24 "$HOME/.local/bin/npm"
npm install --prefix "$HOME/.local" --global pnpm@11.25.0
export SEED_TEST_ACCOUNTS=false ADMIN_SELF_REGISTRATION=false CI=true
pnpm install --frozen-lockfile
pnpm build:rpm
