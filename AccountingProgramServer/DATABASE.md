# 数据库结构文档

## 概述

本数据库为记账小程序提供完整的数据存储和统计功能，包含表、视图、存储过程和触发器。

## 数据库对象总览

- **表**: 8 个
- **视图**: 6 个
- **存储过程**: 3 个
- **触发器**: 3 个
- **默认分类**: 13 个

---

## 1. 数据表

### 1.1 users (用户表)
存储微信小程序用户的基本信息

| 字段 | 类型 | 说明 | 索引 |
|------|------|------|------|
| id | INT | 用户ID (主键) | ✓ |
| openid | VARCHAR(100) | 微信openid | ✓ |
| unionid | VARCHAR(100) | 微信unionid | ✓ |
| nickName | VARCHAR(100) | 昵称 | - |
| avatarUrl | VARCHAR(500) | 头像URL | - |
| gender | TINYINT | 性别 0未知 1男 2女 | - |
| country | VARCHAR(50) | 国家 | - |
| province | VARCHAR(50) | 省份 | - |
| city | VARCHAR(50) | 城市 | - |
| language | VARCHAR(20) | 语言 | - |
| lastLoginTime | DATETIME | 最后登录时间 | - |
| createTime | DATETIME | 创建时间 | ✓ |
| updateTime | DATETIME | 更新时间 | - |

### 1.2 user_sessions (用户会话表)
存储用户登录会话信息

| 字段 | 类型 | 说明 | 索引 |
|------|------|------|------|
| id | INT | 会话ID (主键) | ✓ |
| userId | INT | 用户ID | ✓ |
| sessionToken | VARCHAR(100) | 会话token | ✓ |
| openid | VARCHAR(100) | 微信openid | ✓ |
| sessionKey | VARCHAR(100) | 微信session_key | - |
| isValid | TINYINT | 是否有效 1有效 0无效 | ✓ |
| ip | VARCHAR(50) | 登录IP | - |
| userAgent | VARCHAR(500) | 用户代理 | - |
| createTime | DATETIME | 创建时间 | - |
| expireTime | DATETIME | 过期时间 | ✓ |
| lastAccessTime | DATETIME | 最后访问时间 | - |

### 1.3 records (记账记录表)
存储用户的收支记录

| 字段 | 类型 | 说明 | 索引 |
|------|------|------|------|
| id | INT | 记录ID (主键) | ✓ |
| userId | INT | 用户ID | ✓ |
| type | TINYINT | 类型 1收入 2支出 | ✓ |
| amount | DECIMAL(10,2) | 金额 | - |
| category | VARCHAR(50) | 分类 | ✓ |
| subCategory | VARCHAR(50) | 子分类 | - |
| remark | VARCHAR(500) | 备注 | - |
| recordDate | DATE | 记账日期 | ✓ |
| recordTime | TIME | 记账时间 | - |
| images | JSON | 图片数组 | - |
| tags | VARCHAR(200) | 标签，逗号分隔 | - |
| location | VARCHAR(200) | 地点 | - |
| isDeleted | TINYINT | 是否删除 1已删除 0未删除 | ✓ |
| createTime | DATETIME | 创建时间 | - |
| updateTime | DATETIME | 更新时间 | - |

### 1.4 categories (收支分类表)
存储系统默认和用户自定义分类

| 字段 | 类型 | 说明 | 索引 |
|------|------|------|------|
| id | INT | 分类ID (主键) | ✓ |
| userId | INT | 用户ID，NULL表示系统默认 | ✓ |
| type | TINYINT | 类型 1收入 2支出 | ✓ |
| name | VARCHAR(50) | 分类名称 | - |
| icon | VARCHAR(100) | 图标 | - |
| color | VARCHAR(20) | 颜色 | - |
| sort | INT | 排序 | - |
| isDefault | TINYINT | 是否默认分类 | - |
| createTime | DATETIME | 创建时间 | - |
| updateTime | DATETIME | 更新时间 | - |

### 1.5 budgets (预算表)
存储用户的预算设置

| 字段 | 类型 | 说明 | 索引 |
|------|------|------|------|
| id | INT | 预算ID (主键) | ✓ |
| userId | INT | 用户ID | ✓ |
| category | VARCHAR(50) | 分类，空表示总预算 | ✓ |
| amount | DECIMAL(10,2) | 预算金额 | - |
| period | VARCHAR(20) | 周期 month/quarter/year | - |
| year | INT | 年份 | ✓ |
| month | INT | 月份 | - |
| alertThreshold | DECIMAL(5,2) | 预警阈值百分比 | - |
| isActive | TINYINT | 是否启用 1启用 0禁用 | - |
| createTime | DATETIME | 创建时间 | - |
| updateTime | DATETIME | 更新时间 | - |

### 1.6 accounts (账户表)
存储用户的账户信息

| 字段 | 类型 | 说明 | 索引 |
|------|------|------|------|
| id | INT | 账户ID (主键) | ✓ |
| userId | INT | 用户ID | ✓ |
| name | VARCHAR(50) | 账户名称 | - |
| type | VARCHAR(20) | 账户类型 cash/card/alipay/wechat/other | ✓ |
| balance | DECIMAL(12,2) | 余额 | - |
| initialBalance | DECIMAL(12,2) | 初始余额 | - |
| icon | VARCHAR(100) | 图标 | - |
| color | VARCHAR(20) | 颜色 | - |
| isDefault | TINYINT | 是否默认账户 | - |
| isHidden | TINYINT | 是否隐藏 | - |
| sort | INT | 排序 | - |
| createTime | DATETIME | 创建时间 | - |
| updateTime | DATETIME | 更新时间 | - |

### 1.7 statistics_snapshot (统计快照表)
存储统计快照数据

| 字段 | 类型 | 说明 | 索引 |
|------|------|------|------|
| id | INT | 快照ID (主键) | ✓ |
| userId | INT | 用户ID | ✓ |
| type | VARCHAR(20) | 统计类型 daily/weekly/monthly/yearly | ✓ |
| date | DATE | 统计日期 | - |
| totalIncome | DECIMAL(12,2) | 总收入 | - |
| totalExpense | DECIMAL(12,2) | 总支出 | - |
| recordCount | INT | 记录数量 | - |
| categoryData | JSON | 分类数据 | - |
| createTime | DATETIME | 创建时间 | - |

### 1.8 operation_logs (操作日志表)
存储用户操作日志

| 字段 | 类型 | 说明 | 索引 |
|------|------|------|------|
| id | INT | 日志ID (主键) | ✓ |
| userId | INT | 用户ID | ✓ |
| action | VARCHAR(50) | 操作类型 | ✓ |
| module | VARCHAR(50) | 模块 | - |
| data | JSON | 操作数据 | - |
| ip | VARCHAR(50) | IP地址 | - |
| userAgent | VARCHAR(500) | 用户代理 | - |
| createTime | DATETIME | 创建时间 | ✓ |

---

## 2. 视图 (Views)

### 2.1 v_user_records
用户记录详情视图，关联用户和分类信息

**用途**: 获取带有用户信息和分类图标的记录列表

### 2.2 v_user_statistics
用户收支统计视图，按类型和分类分组

**用途**: 获取用户的收支统计汇总

### 2.3 v_daily_statistics
按日期统计视图

**用途**: 按日期统计收支情况

### 2.4 v_monthly_statistics
月度统计视图

**用途**: 按月统计收支情况

### 2.5 v_user_balance
用户余额视图

**用途**: 计算用户的总收入、总支出和余额

### 2.6 v_today_statistics
今日统计视图

**用途**: 获取今日收支统计

---

## 3. 存储过程 (Stored Procedures)

### 3.1 sp_get_user_statistics
获取用户指定时间段的统计

**参数**:
- p_userId: 用户ID
- p_startDate: 开始日期 (可选)
- p_endDate: 结束日期 (可选)

**返回**: 按类型和分类分组的统计数据

### 3.2 sp_get_monthly_statistics
获取用户指定月份的统计

**参数**:
- p_userId: 用户ID
- p_year: 年份
- p_month: 月份

**返回**: 按天统计的月度数据

### 3.3 sp_get_user_balance
获取用户余额信息

**参数**:
- p_userId: 用户ID

**返回**: 用户的总收入、总支出、余额和记录数

---

## 4. 触发器 (Triggers)

### 4.1 trg_record_after_insert
记录创建时触发

**功能**: 当插入新的记账记录时，自动写入操作日志

### 4.2 trg_record_after_delete
记录删除时触发

**功能**: 当记账记录被标记为删除时，自动写入操作日志

### 4.3 trg_user_login
用户登录时触发

**功能**: 当用户登录创建会话时，更新用户的最后登录时间

---

## 5. 默认分类

### 收入分类 (5个)
1. 💰 工资
2. 🎁 奖金
3. 📈 理财
4. 💼 兼职
5. 📝 其他

### 支出分类 (8个)
1. 🍚 餐饮
2. 🚗 交通
3. 🛍️ 购物
4. 🎮 娱乐
5. 🏠 住房
6. 💊 医疗
7. 📚 教育
8. 📦 其他

---

## 6. 使用说明

### 6.1 初始化数据库

```bash
# 完整初始化（删除旧数据）
node rebuild-db.js

# 或分步执行
node init-complete.js
node init-procedures.js
```

### 6.2 查询视图示例

```sql
-- 获取用户余额
SELECT * FROM v_user_balance WHERE userId = 1;

-- 获取今日统计
SELECT * FROM v_today_statistics WHERE userId = 1;

-- 获取月度统计
SELECT * FROM v_monthly_statistics WHERE userId = 1;
```

### 6.3 调用存储过程示例

```sql
-- 获取用户统计
CALL sp_get_user_statistics(1, '2024-01-01', '2024-12-31');

-- 获取月度统计
CALL sp_get_monthly_statistics(1, 2024, 1);

-- 获取用户余额
CALL sp_get_user_balance(1);
```

---

## 7. 性能优化

### 7.1 索引策略
- 所有外键字段都创建了索引
- 常用查询字段（userId, type, recordDate）都建立了复合索引
- 使用 UNIQUE 索引确保数据唯一性

### 7.2 视图优势
- 预计算统计数据，减少实时查询
- 简化复杂JOIN查询
- 提高查询性能

### 7.3 触发器自动化
- 自动记录操作日志
- 自动更新用户登录时间
- 减少应用层代码

---

## 8. 扩展功能预留

数据库结构已预留以下功能扩展：
- 多账户管理 (accounts表)
- 预算管理 (budgets表)
- 图片上传 (records.images字段)
- 标签系统 (records.tags字段)
- 地点记录 (records.location字段)
- 操作日志 (operation_logs表)
- 统计快照 (statistics_snapshot表)

---

## 9. 数据字典

### type 字段取值
- 1: 收入
- 2: 支出

### isDeleted 字段取值
- 0: 未删除
- 1: 已删除

### isValid 字段取值
- 0: 无效
- 1: 有效

### period 字段取值
- month: 月度
- quarter: 季度
- year: 年度

### gender 字段取值
- 0: 未知
- 1: 男
- 2: 女

### account.type 字段取值
- cash: 现金
- card: 银行卡
- alipay: 支付宝
- wechat: 微信支付
- other: 其他
