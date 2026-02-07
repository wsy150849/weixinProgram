# 记账小程序后端服务

基于 Node.js + Express 搭建的微信小程序记账应用后端服务。

## 技术栈

- Node.js
- Express
- MySQL
- Axios (微信API调用)

## 项目结构

```
AccountingProgramServer/
├── app.js                 # 应用入口文件
├── package.json           # 依赖配置
├── config/
│   └── config.js          # 配置文件
├── utils/
│   ├── database.js        # 数据库工具
│   └── wechat.js          # 微信API工具
├── routes/
│   ├── auth.js            # 认证路由
│   ├── account.js         # 记账路由
│   └── user.js            # 用户路由
├── database/
│   └── init.sql           # 数据库初始化脚本
└── .env.example           # 环境变量示例
```

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

项目提供两种环境配置：

- `.env.development` - 开发环境配置
- `.env.production` - 生产环境配置

开发环境会使用 `.env.development`，生产环境会使用 `.env.production`。

也可以复制 `.env.example` 为 `.env` 进行自定义配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```env
PORT=3000
WECHAT_APP_ID=你的微信小程序AppID
WECHAT_APP_SECRET=你的微信小程序AppSecret
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=你的数据库密码
DB_NAME=accounting_db
```

### 3. 初始化数据库

执行 `database/init.sql` 脚本：

```bash
mysql -u root -p < database/init.sql
```

或者在 MySQL 客户端中执行脚本内容。

### 4. 启动服务

开发模式（支持热重载）：

```bash
npm run dev
```

生产模式：

```bash
npm start
```

服务将运行在 `http://localhost:3000`

## API 接口

### 认证接口

#### 登录
- POST `/api/auth/login`
- 参数: `code` (微信登录凭证), `userInfo` (用户信息)
- 返回: `token`, `userId`

#### 验证登录
- POST `/api/auth/verify`
- 参数: `token`
- 返回: `userId`

### 记账接口

#### 添加记录
- POST `/api/account/add`
- 参数: `token`, `type` (1收入/2支出), `amount`, `category`, `remark`, `date`

#### 获取记录列表
- GET `/api/account/list`
- 参数: `token`, `page`, `pageSize`, `type`, `startDate`, `endDate`

#### 获取统计数据
- GET `/api/account/statistics`
- 参数: `token`, `startDate`, `endDate`

#### 删除记录
- DELETE `/api/account/:id`
- 参数: `token`

### 用户接口

#### 获取用户信息
- GET `/api/user/info`
- 参数: `token`

#### 更新用户信息
- POST `/api/user/update`
- 参数: `token`, `nickName`, `avatarUrl`

#### 退出登录
- POST `/api/user/logout`
- 参数: `token`

## 数据库表结构

### users (用户表)
- `id`: 用户ID
- `openid`: 微信openid
- `nickName`: 昵称
- `avatarUrl`: 头像URL
- `createTime`: 创建时间

### user_sessions (会话表)
- `id`: 会话ID
- `userId`: 用户ID
- `sessionToken`: 会话token
- `openid`: 微信openid
- `isValid`: 是否有效
- `createTime`: 创建时间

### records (记账记录表)
- `id`: 记录ID
- `userId`: 用户ID
- `type`: 类型(1收入/2支出)
- `amount`: 金额
- `category`: 分类
- `remark`: 备注
- `recordDate`: 记账日期
- `createTime`: 创建时间
