# 快速开始指南

## 1. 环境准备

确保已安装：
- Node.js >= 18.0.0
- Docker 和 Docker Compose
- npm 或 yarn

## 2. 一键设置（推荐）

```bash
./scripts/setup.sh
```

## 3. 手动设置

### 步骤 1: 启动数据库和 Redis

```bash
docker-compose up -d
```

### 步骤 2: 安装依赖

```bash
npm install
```

### 步骤 3: 配置环境变量

复制环境变量文件：

```bash
# 数据库
cp packages/database/.env.example packages/database/.env

# API
cp apps/api/.env.example apps/api/.env

# Web
cp apps/web/.env.example apps/web/.env.local
```

### 步骤 4: 初始化数据库

```bash
cd packages/database
npm run db:generate
npm run db:migrate
cd ../..
```

### 步骤 5: 启动开发服务器

```bash
npm run dev
```

这将同时启动：
- **API**: http://localhost:3001
- **Web**: http://localhost:3000

## 4. 测试系统

### 搜索运动鞋

1. 访问 http://localhost:3000/search
2. 搜索 "Jordan 4 Bred"
3. 点击任意结果查看详情

### 跟踪运动鞋

1. 在运动鞋详情页点击 "Track This Sneaker"
2. 返回首页查看已跟踪的运动鞋

### 收集价格数据

```bash
# 手动触发价格收集（同步）
curl -X POST http://localhost:3001/api/collector/run-sync \
  -H "Content-Type: application/json" \
  -d '{"styleId": "DH6927-061"}'

# 或收集所有已跟踪的运动鞋
curl -X POST http://localhost:3001/api/collector/run-sync
```

### 查看套利机会

访问 http://localhost:3000/arbitrage

## 5. 常见问题

### 数据库连接失败

确保 Docker 容器正在运行：
```bash
docker-compose ps
```

### Prisma 客户端未生成

```bash
cd packages/database
npm run db:generate
```

### 端口已被占用

修改 `apps/api/.env` 中的 `PORT` 或 `apps/web/.env.local` 中的端口配置。

## 6. 下一步

- 设置定时任务（每天自动收集价格）
- 添加更多运动鞋到跟踪列表
- 探索套利机会
