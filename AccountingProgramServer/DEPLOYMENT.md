# 部署指南

## 开发环境

### 本地开发

```bash
# 启动开发环境
npm run dev
```

开发环境会自动使用 `.env.development` 配置文件。

## 生产环境

### 方式一：使用 npm scripts

```bash
# 启动生产环境
npm start
```

### 方式二：直接指定环境变量

```bash
# Linux/Mac
NODE_ENV=production node app.js

# Windows (PowerShell)
$env:NODE_ENV="production"; node app.js

# Windows (CMD)
set NODE_ENV=production && node app.js
```

### 方式三：使用启动脚本

```bash
# Linux/Mac
./start.sh

# Windows
start.bat
```

### Docker 部署

构建镜像时指定环境变量：

```bash
# 构建生产环境镜像
docker build -t accounting-server:prod .

# 运行容器
docker run -d \
  --name accounting-server \
  -e NODE_ENV=production \
  -p 3001:3001 \
  accounting-server:prod
```

## 环境配置说明

### 环境变量

| 变量名 | 说明 | 开发环境 | 生产环境 |
|--------|------|---------|---------|
| NODE_ENV | 环境标识 | development | production |
| PORT | 服务端口 | 3000 | 3001 |
| DB_HOST | 数据库地址 | localhost | localhost |
| DB_PORT | 数据库端口 | 3306 | 3306 |
| DB_USER | 数据库用户 | root | root |
| DB_PASSWORD | 数据库密码 | 123456 | accounting123 |
| DB_NAME | 数据库名称 | accounting_db | accounting_db |
| WECHAT_APP_ID | 微信小程序 AppID | wxd9b74ebac7c3c2fa | wxd9b74ebac7c3c2fa |
| WECHAT_APP_SECRET | 微信小程序 AppSecret | 34852794f6188723304bffd82983403a | 34852794f6188723304bffd82983403a |

### 环境差异

| 特性 | 开发环境 | 生产环境 |
|-----|---------|---------|
| 日志输出 | 详细 | 精简 |
| 错误堆栈 | 完整 | 隐藏 |
| 端口 | 3000 | 3001 |
| 数据库密码 | 123456 | accounting123 |

## 常见问题

### Q: 如何切换环境？

A: 设置 `NODE_ENV` 环境变量：
- 开发环境：`NODE_ENV=development`
- 生产环境：`NODE_ENV=production`

### Q: Docker 部署时如何设置数据库密码？

A: 在 `.env.production` 中配置正确的数据库密码，然后构建镜像。

### Q: 如何同时运行开发和生产环境？

A: 使用不同的端口：
- 开发环境：3000 端口
- 生产环境：3001 端口
