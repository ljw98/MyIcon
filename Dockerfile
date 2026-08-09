# ============ 构建阶段 ============
FROM node:22-slim AS builder

WORKDIR /app

# 先装依赖（利用层缓存）
COPY package.json package-lock.json ./
RUN npm install

# 拷贝源码并构建
COPY . .
RUN npm run build

# 生成默认认证配置（admin / 123456 的 scrypt 哈希）
# 仓库不存明文密码，镜像构建时动态生成，保证开箱即用
RUN node -e "
const { scryptSync, randomBytes } = require('crypto');
const KEY_LENGTH = 64;
const password = '123456';
const salt = randomBytes(16).toString('base64');
const hash = scryptSync(password, salt, KEY_LENGTH).toString('base64');
const auth = { tourist: true, username: 'admin', password: salt + ':' + hash };
require('fs').mkdirSync('server/data', { recursive: true });
require('fs').writeFileSync('server/data/auth.json', JSON.stringify(auth, null, 2));
console.log('default auth.json generated');
"

# ============ 运行阶段 ============
FROM node:22-slim

WORKDIR /app

COPY --from=builder /app/.output ./.output
COPY --from=builder /app/public ./public
# 注意：server/data 只复制构建时生成的默认 auth.json（无 tokens）
COPY --from=builder /app/server/data ./server/data
COPY --from=builder /app/package.json ./package.json
COPY entrypoint.sh /app/entrypoint.sh

# 默认数据备份（供 entrypoint 填充空挂载目录）
# 注意：public/data 已完整打入镜像，再备份一份到 defaults 供空卷填充
RUN mkdir -p /app/defaults/data /app/defaults/auth \
    && cp -r /app/public/data/. /app/defaults/data/ \
    && cp -r /app/server/data/. /app/defaults/auth/ \
    && chmod +x /app/entrypoint.sh

EXPOSE 3000

ENTRYPOINT ["/app/entrypoint.sh"]