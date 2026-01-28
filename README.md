# Sneaker Price Monitoring System - MVP

一个用于监控 StockX、GOAT 和 FlightClub 上运动鞋价格的 MVP 系统，包含基本的套利检测功能。

## 技术栈

- **后端**: NestJS + TypeScript + Prisma + PostgreSQL + BullMQ + Redis
- **前端**: Next.js 15 + Tailwind CSS + shadcn/ui + Recharts
- **数据源**: sneaks-api (npm)
- **数据库**: PostgreSQL (Supabase free tier)
- **队列**: BullMQ + Redis (Upstash free tier)

## 项目结构

```
sneaker_2/
├── apps/
│   ├── api/              # NestJS 后端
│   └── web/              # Next.js 前端
├── packages/
│   └── database/         # Prisma schema (共享)
├── package.json          # Workspace 根配置
├── turbo.json            # Turborepo 配置
└── docker-compose.yml    # 本地开发环境
```

## 快速开始

### 前置要求

- Node.js >= 18.0.0
- Docker 和 Docker Compose
- npm 或 yarn

### 1. 安装依赖

```bash
npm install
```

### 2. 启动数据库和 Redis

```bash
docker-compose up -d
```

### 3. 配置环境变量

#### 数据库包 (`packages/database/.env`)

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/sneaker_db?schema=public"
```

#### API (`apps/api/.env`)

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/sneaker_db?schema=public"
REDIS_HOST=localhost
REDIS_PORT=6379
PORT=3001
```

#### Web (`apps/web/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 4. 初始化数据库

```bash
cd packages/database
npm run db:generate
npm run db:migrate
```

### 5. 启动开发服务器

在项目根目录运行：

```bash
npm run dev
```

这将同时启动：
- API 服务器: http://localhost:3001
- Web 应用: http://localhost:3000

## API 端点

### 运动鞋

- `GET /api/sneakers` - 获取所有已跟踪的运动鞋
- `GET /api/sneakers/search?q={query}` - 搜索运动鞋
- `GET /api/sneakers/:styleId` - 获取运动鞋详情
- `GET /api/sneakers/:styleId/prices` - 获取价格历史
- `POST /api/sneakers/:styleId/track` - 跟踪运动鞋

### 价格

- `GET /api/prices/sneaker/:sneakerId?days=30` - 获取价格历史
- `GET /api/prices/sneaker/:sneakerId/latest` - 获取最新价格

### 套利

- `GET /api/arbitrage?size=ALL&minProfit=10` - 获取套利机会

### 数据收集器

- `POST /api/collector/run` - 手动触发价格收集（异步）
- `POST /api/collector/run-sync` - 手动触发价格收集（同步）

## 功能特性

### ✅ 已实现

1. **运动鞋搜索** - 通过 sneaks-api 搜索运动鞋
2. **价格对比表** - 显示 StockX、GOAT、FlightClub 的价格对比
3. **价格历史** - 存储和显示价格趋势图表（7天、30天）
4. **套利检测** - 计算跨平台套利机会，考虑平台手续费
5. **数据收集** - 使用 BullMQ 定时收集价格数据

### 平台手续费（硬编码）

- **StockX**: 10% 卖家费 + 3% 支付处理费
- **GOAT**: 9.5% 卖家费 + 2.9% 提现费
- **FlightClub**: 9.5% 卖家费

## 开发

### 数据库迁移

```bash
cd packages/database
npm run db:migrate
```

### 数据库管理界面

```bash
cd packages/database
npm run db:studio
```

### 构建生产版本

```bash
npm run build
```

## 部署

### API (Railway)

1. 连接 GitHub 仓库
2. 设置环境变量
3. 部署

### Web (Vercel)

1. 导入项目
2. 设置 `NEXT_PUBLIC_API_URL` 环境变量
3. 部署

### 数据库和 Redis

- **PostgreSQL**: Supabase (免费 tier)
- **Redis**: Upstash (免费 tier)

## 成本估算

- Supabase (PostgreSQL): $0 (免费)
- Upstash (Redis): $0 (免费)
- Railway (API): ~$5/月
- Vercel (Frontend): $0 (免费)
- **总计**: ~$5/月

## 待办事项

- [ ] 设置定时任务（每天 2 AM UTC 收集价格）
- [ ] 添加用户认证和关注列表
- [ ] 价格下降提醒
- [ ] 更多平台集成（Dewu、Amazon）
- [ ] 更详细的套利分析

## 许可证

MIT
