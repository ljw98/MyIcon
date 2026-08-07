# My Icon

图标管理 Web 应用，提供在线图标链接，支持分类管理、上传、搜索、编辑、缩略图缓存与数据统计。

## 技术栈

- **框架：** Nuxt 4 + Vue 3（SSR）
- **UI：** Element Plus（按需导入）
- **图表：** ECharts 6（按需导入：PieChart + TooltipComponent + LegendComponent）
- **国际化：** 中文 / English（@nuxtjs/i18n）
- **后端：** Nitro（Nuxt 内置服务端）
- **缩略图：** sharp（WebP，200px）
- **密码哈希：** Node.js 内置 crypto.scryptSync（零依赖）
- **容器化：** Docker + docker-compose

## 功能

- [x] 图标上传、分类、搜索、编辑、删除
- [x] 缩略图自动生成与缓存（WebP，按需生成 + 后台批量生成）
- [x] 数据统计与分类饼图（ECharts）
- [x] 多语言支持（中文 / English）
- [x] 深浅色主题切换（玻璃态 UI）
- [x] 壁纸（本地/网络/自定义上传）+ 毛玻璃效果
- [x] 登录鉴权 + 游客模式（只读）
- [x] 路径穿越防护、CSRF 防护、IP 限流

## 快速开始

### 前置要求

- Node.js >= 22

### 本地开发

```bash
# 安装依赖
npm install

# 开发模式（默认 http://localhost:3000）
npm run dev

# 生产构建与预览
npm run build
node .output/server/index.mjs
```

### Docker 部署

```bash
# 构建并启动
docker compose up -d --build

# 访问 http://localhost:3000
```

## 使用说明

### 图标分类

- 分类文件夹命名：**索引 + "_" + 文件夹名称**（如 `01_图标`）
- 文件夹封面图：**Cover.png**（放在对应分类文件夹下）
- 上传图标到对应分类，点击图标即可获取 URL 链接
- 支持搜索、分类筛选、分页浏览

### 文件结构

```
myicon/
├── app/                    # 前端页面
│   ├── pages/              # 路由页面
│   │   ├── index.vue       # 首页（导航 + 搜索 + 子页面切换）
│   │   ├── home.vue        # 图标网格 + 分类筛选 + 分页
│   │   ├── setting.vue     # 设置页（9 张卡片）
│   │   ├── about.vue       # 关于页（8 张卡片，瀑布流布局）
│   │   ├── login.vue       # 登录页
│   │   └── [...slug].vue   # 安全兜底（catch-all）
│   ├── components/         # IconDialog.vue / FolderDialog.vue
│   ├── layouts/            # 布局（blank.vue / default.vue）
│   └── utils/              # api.js / color.js
├── server/                 # 后端 API
│   ├── api/                # API 路由
│   │   ├── config.js       # 通用文件操作 CRUD
│   │   ├── icon-files.js   # 批量读取图标文件列表
│   │   ├── auth-status.js  # 游客模式状态（公开）
│   │   ├── authConfig.js   # 认证配置读取（需登录）
│   │   ├── authSave.js     # 认证配置写入（需登录）
│   │   ├── login.js        # 登录验证
│   │   ├── data-stats.js   # 数据统计 + 缩略图生成/删除
│   │   └── thumb.get.js    # 缩略图按需生成
│   ├── middleware/         # rate-limit.js（IP 限流）
│   ├── data/               # auth.json / tokens.json（认证数据）
│   └── utils/              # auth.js / hash.js
├── i18n/locales/           # zh-CN.json / en-US.json
├── public/data/            # 运行时数据
│   ├── icon/               # 图标文件（按分类文件夹）
│   ├── wallpaper/          # 壁纸图片
│   ├── img/                # UI 资源图片
│   ├── qrcode/             # 打赏二维码
│   └── .thumb/             # 缩略图缓存（自动生成）
├── Dockerfile
├── docker-compose.yml
└── nuxt.config.ts
```

### 数据存储

| 数据 | 路径 | 说明 |
|------|------|------|
| 图标文件 | `public/data/icon/` | 持久化到 Docker volume `myicon-data` |
| 壁纸 | `public/data/wallpaper/` | 同上 |
| 站点配置 | `public/data/setting.json` | 同上 |
| 认证配置 | `server/data/auth.json` | 持久化到 Docker volume `myicon-auth` |
| 登录 Token | `server/data/tokens.json` | 同上 |
| 缩略图缓存 | `public/data/.thumb/` | 可随时重新生成 |

### 环境变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `YUQUE_DL_TRUST_PROXY` | — | 设为 `1` 信任 X-Forwarded-For 头（反代场景） |

> 注意：当前项目无自定义环境变量，端口通过 `NITRO_PORT` 或 `PORT` 环境变量控制（默认 3000）。

## API 参考

### 公开接口

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/auth-status` | GET | 游客模式状态 |
| `/api/icon-files` | GET | 所有分类及文件列表 |
| `/api/thumb?path=...` | GET | 缩略图（按需生成） |
| `/api/data-stats` | GET | 数据统计 |

### 需登录接口

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/config` | POST | 文件读写/目录/上传/删除 |
| `/api/authConfig` | GET | 读取认证配置 |
| `/api/authSave` | POST | 写入认证配置 |
| `/api/data-stats` | POST | 生成/删除缩略图缓存 |

### 限流规则

| 路径 | 限制 | 说明 |
|------|------|------|
| `/api/login` | 5 次/分钟/IP | 登录尝试 |
| `/api/auth-save` | 20 次/分钟/IP | 认证配置保存 |
| `/api/config` | 120 次/分钟/IP | 文件操作（含读/写/目录/上传） |

## 安全

- 登录密码使用 `crypto.scryptSync` 哈希存储（salt + hash 64 字节）
- Token 7 天过期，过期自动清理
- 文件路径校验：`path.join` + `startsWith` 防止路径穿越
- 上传校验：白名单扩展名（png/jpg/jpeg/gif/webp/svg）+ 10MB 上限
- 壁纸自动压缩：>512KB 的壁纸压缩到 ≤1920px 宽
- CSRF 保护：仅同源可用
- 错误信息脱敏：生产环境不返回堆栈

## 计划改进

- [ ] 切片上传文件
- [ ] 拉取图标库
- [ ] 更多个性化设置