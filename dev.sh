#!/bin/bash
# myicon dev server 启动脚本
# 用法: bash dev.sh
# 解决两个问题：
#   1. 启动前释放 3000 端口（kill 占用进程），避免 nuxi 自动跳端口让用户以为"卡死"
#   2. 用 setsid+nohup+</dev/null+重定向 让进程脱离父 shell，父 shell 回收时不会被一起杀
set -u

cd /project/myicon || { echo "❌ 项目目录不存在"; exit 1; }

PORT=3000
LOG=/tmp/myicon-dev.log

# 1. 释放 3000 端口 + 清理残留 nuxi 进程
echo "→ 释放端口 ${PORT} 及残留 nuxi 进程..."
fuser -k ${PORT}/tcp 2>/dev/null || true
pkill -9 -f "nuxi dev" 2>/dev/null || true
sleep 2

# 2. （可选）清理 .nuxt 缓存——仅在启动异常时启用
# rm -rf .nuxt

# 3. 后台启动 dev server，彻底脱离父进程
#    setsid  : 创建新会话，脱离控制终端与父进程组
#    nohup   : 忽略 SIGHUP，父 shell 退出时不发送挂断信号
#    </dev/null : 断开 stdin
#    >$LOG 2>&1 : stdout/stderr 重定向到日志文件（关键：关闭对父 pipe 的持有，否则父工具会阻塞）
setsid nohup npx nuxi dev --port ${PORT} </dev/null >${LOG} 2>&1 &
PID=$!
echo "→ dev server 启动中，PID=${PID}，日志: ${LOG}"

# 4. 轮询等待 HTTP 就绪
for i in $(seq 1 40); do
  code=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:${PORT}/ 2>/dev/null)
  if [ "$code" = "200" ]; then
    echo "✅ dev server 已就绪: http://localhost:${PORT}/ (第 ${i}s 返回 200)"
    exit 0
  fi
  # 进程已死则提前退出
  if ! kill -0 "$PID" 2>/dev/null; then
    echo "❌ dev server 进程已退出，查看日志: ${LOG}"
    tail -n 20 "$LOG" 2>/dev/null
    exit 1
  fi
  sleep 1
done
echo "❌ dev server 启动超时（40s），查看日志: ${LOG}"
tail -n 20 "$LOG" 2>/dev/null
exit 1
