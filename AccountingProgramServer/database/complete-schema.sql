-- ============================================
-- 完整数据库脚本 - 包含表、索引、视图、存储过程、触发器
-- ============================================

-- 创建数据库
CREATE DATABASE IF NOT EXISTS accounting_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE accounting_db;

-- ============================================
-- 用户表
-- ============================================
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '用户ID',
  openid VARCHAR(100) NOT NULL UNIQUE COMMENT '微信openid',
  unionid VARCHAR(100) DEFAULT NULL COMMENT '微信unionid',
  nickName VARCHAR(100) DEFAULT '' COMMENT '昵称',
  avatarUrl VARCHAR(500) DEFAULT '' COMMENT '头像URL',
  gender TINYINT DEFAULT 0 COMMENT '性别 0未知 1男 2女',
  country VARCHAR(50) DEFAULT '' COMMENT '国家',
  province VARCHAR(50) DEFAULT '' COMMENT '省份',
  city VARCHAR(50) DEFAULT '' COMMENT '城市',
  language VARCHAR(20) DEFAULT '' COMMENT '语言',
  lastLoginTime DATETIME DEFAULT NULL COMMENT '最后登录时间',
  createTime DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updateTime DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_openid (openid),
  INDEX idx_unionid (unionid),
  INDEX idx_createTime (createTime)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- ============================================
-- 用户会话表
-- ============================================
CREATE TABLE IF NOT EXISTS user_sessions (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '会话ID',
  userId INT NOT NULL COMMENT '用户ID',
  sessionToken VARCHAR(100) NOT NULL UNIQUE COMMENT '会话token',
  openid VARCHAR(100) NOT NULL COMMENT '微信openid',
  sessionKey VARCHAR(100) DEFAULT NULL COMMENT '微信session_key',
  isValid TINYINT DEFAULT 1 COMMENT '是否有效 1有效 0无效',
  ip VARCHAR(50) DEFAULT '' COMMENT '登录IP',
  userAgent VARCHAR(500) DEFAULT '' COMMENT '用户代理',
  createTime DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  expireTime DATETIME DEFAULT NULL COMMENT '过期时间',
  lastAccessTime DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '最后访问时间',
  INDEX idx_token (sessionToken),
  INDEX idx_userid (userId),
  INDEX idx_openid (openid),
  INDEX idx_isValid (isValid),
  INDEX idx_expireTime (expireTime)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户会话表';

-- ============================================
-- 记账记录表
-- ============================================
CREATE TABLE IF NOT EXISTS records (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '记录ID',
  userId INT NOT NULL COMMENT '用户ID',
  type TINYINT NOT NULL COMMENT '类型 1收入 2支出',
  amount DECIMAL(10,2) NOT NULL COMMENT '金额',
  category VARCHAR(50) NOT NULL COMMENT '分类',
  subCategory VARCHAR(50) DEFAULT '' COMMENT '子分类',
  remark VARCHAR(500) DEFAULT '' COMMENT '备注',
  recordDate DATE NOT NULL COMMENT '记账日期',
  recordTime TIME DEFAULT NULL COMMENT '记账时间',
  images JSON DEFAULT NULL COMMENT '图片数组',
  tags VARCHAR(200) DEFAULT '' COMMENT '标签，逗号分隔',
  location VARCHAR(200) DEFAULT '' COMMENT '地点',
  isDeleted TINYINT DEFAULT 0 COMMENT '是否删除 1已删除 0未删除',
  createTime DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updateTime DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_userid (userId),
  INDEX idx_type (type),
  INDEX idx_date (recordDate),
  INDEX idx_category (category),
  INDEX idx_deleted (isDeleted),
  INDEX idx_userid_date (userId, recordDate),
  INDEX idx_userid_type (userId, type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='记账记录表';

-- ============================================
-- 收支分类表
-- ============================================
CREATE TABLE IF NOT EXISTS categories (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '分类ID',
  userId INT DEFAULT NULL COMMENT '用户ID，NULL表示系统默认分类',
  type TINYINT NOT NULL COMMENT '类型 1收入 2支出',
  name VARCHAR(50) NOT NULL COMMENT '分类名称',
  icon VARCHAR(100) DEFAULT '' COMMENT '图标',
  color VARCHAR(20) DEFAULT '' COMMENT '颜色',
  sort INT DEFAULT 0 COMMENT '排序',
  isDefault TINYINT DEFAULT 0 COMMENT '是否默认分类 1是 0否',
  createTime DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updateTime DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_userid (userId),
  INDEX idx_type (type),
  UNIQUE KEY uk_user_type_name (userId, type, name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='收支分类表';

-- ============================================
-- 预算表
-- ============================================
CREATE TABLE IF NOT EXISTS budgets (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '预算ID',
  userId INT NOT NULL COMMENT '用户ID',
  category VARCHAR(50) DEFAULT '' COMMENT '分类，空表示总预算',
  amount DECIMAL(10,2) NOT NULL COMMENT '预算金额',
  period VARCHAR(20) DEFAULT 'month' COMMENT '周期 month/quarter/year',
  year INT NOT NULL COMMENT '年份',
  month INT DEFAULT NULL COMMENT '月份',
  alertThreshold DECIMAL(5,2) DEFAULT 80.00 COMMENT '预警阈值百分比',
  isActive TINYINT DEFAULT 1 COMMENT '是否启用 1启用 0禁用',
  createTime DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updateTime DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_userid (userId),
  INDEX idx_period (year, month),
  INDEX idx_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预算表';

-- ============================================
-- 账户表
-- ============================================
CREATE TABLE IF NOT EXISTS accounts (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '账户ID',
  userId INT NOT NULL COMMENT '用户ID',
  name VARCHAR(50) NOT NULL COMMENT '账户名称',
  type VARCHAR(20) NOT NULL COMMENT '账户类型 cash/card/alipay/wechat/other',
  balance DECIMAL(12,2) DEFAULT 0.00 COMMENT '余额',
  initialBalance DECIMAL(12,2) DEFAULT 0.00 COMMENT '初始余额',
  icon VARCHAR(100) DEFAULT '' COMMENT '图标',
  color VARCHAR(20) DEFAULT '' COMMENT '颜色',
  isDefault TINYINT DEFAULT 0 COMMENT '是否默认账户 1是 0否',
  isHidden TINYINT DEFAULT 0 COMMENT '是否隐藏 1是 0否',
  sort INT DEFAULT 0 COMMENT '排序',
  createTime DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updateTime DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  INDEX idx_userid (userId),
  INDEX idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='账户表';

-- ============================================
-- 统计快照表
-- ============================================
CREATE TABLE IF NOT EXISTS statistics_snapshot (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '快照ID',
  userId INT NOT NULL COMMENT '用户ID',
  type VARCHAR(20) NOT NULL COMMENT '统计类型 daily/weekly/monthly/yearly',
  date DATE NOT NULL COMMENT '统计日期',
  totalIncome DECIMAL(12,2) DEFAULT 0.00 COMMENT '总收入',
  totalExpense DECIMAL(12,2) DEFAULT 0.00 COMMENT '总支出',
  recordCount INT DEFAULT 0 COMMENT '记录数量',
  categoryData JSON DEFAULT NULL COMMENT '分类数据',
  createTime DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX idx_userid_date (userId, date),
  INDEX idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='统计快照表';

-- ============================================
-- 操作日志表
-- ============================================
CREATE TABLE IF NOT EXISTS operation_logs (
  id INT PRIMARY KEY AUTO_INCREMENT COMMENT '日志ID',
  userId INT DEFAULT NULL COMMENT '用户ID',
  action VARCHAR(50) NOT NULL COMMENT '操作类型',
  module VARCHAR(50) NOT NULL COMMENT '模块',
  data JSON DEFAULT NULL COMMENT '操作数据',
  ip VARCHAR(50) DEFAULT '' COMMENT 'IP地址',
  userAgent VARCHAR(500) DEFAULT '' COMMENT '用户代理',
  createTime DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  INDEX idx_userid (userId),
  INDEX idx_action (action),
  INDEX idx_createTime (createTime)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='操作日志表';

-- ============================================
-- 初始化分类数据
-- ============================================
-- 收入分类
INSERT IGNORE INTO categories (userId, type, name, icon, color, sort, isDefault) VALUES
(NULL, 1, '工资', '💰', '#52c41a', 1, 1),
(NULL, 1, '奖金', '🎁', '#faad14', 2, 1),
(NULL, 1, '理财', '📈', '#fa541c', 3, 1),
(NULL, 1, '兼职', '💼', '#1890ff', 4, 1),
(NULL, 1, '其他', '📝', '#8c8c8c', 5, 1);

-- 支出分类
INSERT IGNORE INTO categories (userId, type, name, icon, color, sort, isDefault) VALUES
(NULL, 2, '餐饮', '🍚', '#ff7a45', 1, 1),
(NULL, 2, '交通', '🚗', '#1890ff', 2, 1),
(NULL, 2, '购物', '🛍️', '#eb2f96', 3, 1),
(NULL, 2, '娱乐', '🎮', '#722ed1', 4, 1),
(NULL, 2, '住房', '🏠', '#fa8c16', 5, 1),
(NULL, 2, '医疗', '💊', '#13c2c2', 6, 1),
(NULL, 2, '教育', '📚', '#2f54eb', 7, 1),
(NULL, 2, '其他', '📦', '#8c8c8c', 8, 1);

-- ============================================
-- 创建视图
-- ============================================

-- 用户记录详情视图
CREATE OR REPLACE VIEW v_user_records AS
SELECT
  r.*,
  u.nickName,
  u.avatarUrl,
  c.icon AS categoryIcon,
  c.color AS categoryColor
FROM records r
LEFT JOIN users u ON r.userId = u.id
LEFT JOIN categories c ON r.category = c.name AND r.type = c.type
WHERE r.isDeleted = 0;

-- 用户收支统计视图
CREATE OR REPLACE VIEW v_user_statistics AS
SELECT
  r.userId,
  u.nickName,
  r.type,
  r.category,
  SUM(r.amount) AS totalAmount,
  COUNT(r.id) AS recordCount,
  MIN(r.recordDate) AS firstDate,
  MAX(r.recordDate) AS lastDate
FROM records r
LEFT JOIN users u ON r.userId = u.id
WHERE r.isDeleted = 0
GROUP BY r.userId, r.type, r.category;

-- 按日期统计视图
CREATE OR REPLACE VIEW v_daily_statistics AS
SELECT
  userId,
  recordDate,
  type,
  SUM(amount) AS totalAmount,
  COUNT(*) AS recordCount
FROM records
WHERE isDeleted = 0
GROUP BY userId, recordDate, type
ORDER BY recordDate DESC;

-- 月度统计视图
CREATE OR REPLACE VIEW v_monthly_statistics AS
SELECT
  userId,
  YEAR(recordDate) AS year,
  MONTH(recordDate) AS month,
  type,
  SUM(amount) AS totalAmount,
  COUNT(*) AS recordCount
FROM records
WHERE isDeleted = 0
GROUP BY userId, YEAR(recordDate), MONTH(recordDate), type
ORDER BY year DESC, month DESC;

-- 用户余额视图
CREATE OR REPLACE VIEW v_user_balance AS
SELECT
  u.id AS userId,
  u.nickName,
  u.avatarUrl,
  COALESCE(
    (SELECT SUM(amount) FROM records WHERE userId = u.id AND type = 1 AND isDeleted = 0),
    0
  ) AS totalIncome,
  COALESCE(
    (SELECT SUM(amount) FROM records WHERE userId = u.id AND type = 2 AND isDeleted = 0),
    0
  ) AS totalExpense,
  COALESCE(
    (SELECT SUM(amount) FROM records WHERE userId = u.id AND type = 1 AND isDeleted = 0),
    0
  ) -
  COALESCE(
    (SELECT SUM(amount) FROM records WHERE userId = u.id AND type = 2 AND isDeleted = 0),
    0
  ) AS balance,
  (SELECT COUNT(*) FROM records WHERE userId = u.id AND isDeleted = 0) AS totalRecords
FROM users u;

-- 今日统计视图
CREATE OR REPLACE VIEW v_today_statistics AS
SELECT
  userId,
  type,
  SUM(amount) AS totalAmount,
  COUNT(*) AS recordCount
FROM records
WHERE recordDate = CURDATE() AND isDeleted = 0
GROUP BY userId, type;

-- ============================================
-- 存储过程创建脚本（单独执行）
-- ============================================
-- 1. 创建存储过程: sp_get_user_statistics
-- 2. 创建存储过程: sp_get_monthly_statistics
-- 3. 创建触发器: trg_record_after_insert
-- 4. 创建触发器: trg_record_after_delete
-- 注意: 存储过程和触发器需要单独使用 mysql 命令行或客户端执行
