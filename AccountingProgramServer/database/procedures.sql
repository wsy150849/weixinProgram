-- ============================================
-- 存储过程和触发器（需要单独执行）
-- 执行方式: mysql -u root -p accounting_db < procedures.sql
-- 或在 MySQL 客户端中直接执行
-- ============================================

USE accounting_db;

-- ============================================
-- 存储过程：获取用户统计
-- ============================================
DROP PROCEDURE IF EXISTS sp_get_user_statistics;

CREATE PROCEDURE sp_get_user_statistics(IN p_userId INT, IN p_startDate DATE, IN p_endDate DATE)
BEGIN
  SELECT
    type,
    category,
    SUM(amount) AS totalAmount,
    COUNT(*) AS count
  FROM records
  WHERE userId = p_userId
    AND isDeleted = 0
    AND (p_startDate IS NULL OR recordDate >= p_startDate)
    AND (p_endDate IS NULL OR recordDate <= p_endDate)
  GROUP BY type, category
  ORDER BY type, totalAmount DESC;
END;

-- ============================================
-- 存储过程：获取用户月度统计
-- ============================================
DROP PROCEDURE IF EXISTS sp_get_monthly_statistics;

CREATE PROCEDURE sp_get_monthly_statistics(IN p_userId INT, IN p_year INT, IN p_month INT)
BEGIN
  SELECT
    DAY(recordDate) AS day,
    type,
    SUM(amount) AS totalAmount,
    COUNT(*) AS count
  FROM records
  WHERE userId = p_userId
    AND YEAR(recordDate) = p_year
    AND MONTH(recordDate) = p_month
    AND isDeleted = 0
  GROUP BY DAY(recordDate), type
  ORDER BY day;
END;

-- ============================================
-- 存储过程：获取用户余额
-- ============================================
DROP PROCEDURE IF EXISTS sp_get_user_balance;

CREATE PROCEDURE sp_get_user_balance(IN p_userId INT)
BEGIN
  SELECT
    u.id AS userId,
    u.nickName,
    u.avatarUrl,
    COALESCE((SELECT SUM(amount) FROM records WHERE userId = u.id AND type = 1 AND isDeleted = 0), 0) AS totalIncome,
    COALESCE((SELECT SUM(amount) FROM records WHERE userId = u.id AND type = 2 AND isDeleted = 0), 0) AS totalExpense,
    COALESCE((SELECT SUM(amount) FROM records WHERE userId = u.id AND type = 1 AND isDeleted = 0), 0) -
    COALESCE((SELECT SUM(amount) FROM records WHERE userId = u.id AND type = 2 AND isDeleted = 0), 0) AS balance,
    (SELECT COUNT(*) FROM records WHERE userId = u.id AND isDeleted = 0) AS totalRecords
  FROM users u
  WHERE u.id = p_userId;
END;

-- ============================================
-- 触发器：记录创建时记录日志
-- ============================================
DROP TRIGGER IF EXISTS trg_record_after_insert;

CREATE TRIGGER trg_record_after_insert
AFTER INSERT ON records
FOR EACH ROW
BEGIN
  INSERT INTO operation_logs (userId, action, module, data)
  VALUES (NEW.userId, 'create', 'record', JSON_OBJECT(
    'recordId', NEW.id,
    'type', NEW.type,
    'amount', NEW.amount,
    'category', NEW.category
  ));
END;

-- ============================================
-- 触发器：记录删除时记录日志
-- ============================================
DROP TRIGGER IF EXISTS trg_record_after_delete;

CREATE TRIGGER trg_record_after_delete
AFTER UPDATE ON records
FOR EACH ROW
BEGIN
  IF NEW.isDeleted = 1 AND OLD.isDeleted = 0 THEN
    INSERT INTO operation_logs (userId, action, module, data)
    VALUES (OLD.userId, 'delete', 'record', JSON_OBJECT(
      'recordId', OLD.id,
      'type', OLD.type,
      'amount', OLD.amount,
      'category', OLD.category
    ));
  END IF;
END;

-- ============================================
-- 触发器：用户登录更新最后登录时间
-- ============================================
DROP TRIGGER IF EXISTS trg_user_login;

CREATE TRIGGER trg_user_login
AFTER INSERT ON user_sessions
FOR EACH ROW
BEGIN
  UPDATE users
  SET lastLoginTime = NEW.createTime
  WHERE id = NEW.userId;
END;
