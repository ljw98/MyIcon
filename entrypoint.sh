#!/bin/sh
set -e

# 如果数据目录为空，从镜像默认数据复制进去
# 这样不论用 named volume 还是 bind mount，首次启动数据都完整

# /app/public/data 默认文件
if [ -d /app/defaults/data ] && [ -z "$(ls -A /app/public/data 2>/dev/null)" ]; then
  echo "[entrypoint] /app/public/data 为空，从镜像默认数据填充..."
  cp -r /app/defaults/data/. /app/public/data/
  chmod -R 755 /app/public/data
fi

# /app/server/data 默认文件（auth.json, tokens.json）
if [ -d /app/defaults/auth ] && [ -z "$(ls -A /app/server/data 2>/dev/null)" ]; then
  echo "[entrypoint] /app/server/data 为空，从镜像默认数据填充..."
  cp -r /app/defaults/auth/. /app/server/data/
  chmod -R 755 /app/server/data
fi

exec node .output/server/index.mjs