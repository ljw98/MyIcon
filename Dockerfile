# 构建阶段
FROM node:22-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install

COPY . .
RUN npm run build

# 运行阶段
FROM node:22-slim

WORKDIR /app

COPY --from=builder /app/.output ./.output
COPY --from=builder /app/public ./public
COPY --from=builder /app/server/data ./server/data
COPY --from=builder /app/package.json ./package.json
COPY entrypoint.sh /app/entrypoint.sh

# 默认数据备份（供 entrypoint 填充空挂载目录）
RUN mkdir -p /app/defaults/data /app/defaults/auth \
    && cp -r /app/public/data/. /app/defaults/data/ \
    && cp -r /app/server/data/. /app/defaults/auth/ \
    && chmod +x /app/entrypoint.sh

EXPOSE 3000

ENTRYPOINT ["/app/entrypoint.sh"]