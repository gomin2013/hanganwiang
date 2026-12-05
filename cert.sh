#!/bin/bash
# Local HTTPS cert for APP_HOST (dev.hanganwiang.com). Needs: mkcert -install, and APP_HOST in /etc/hosts.
set -e
: "${APP_HOST:?run via 'mise run cert' or set APP_HOST}"
mkdir -p keys
(cd keys && mkcert "${APP_HOST}")
