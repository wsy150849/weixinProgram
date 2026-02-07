const express = require('express');
const router = express.Router();
const { query, beginTransaction, commitTransaction, rollbackTransaction } = require('../utils/database');
const { success, unauthorized, fail } = require('../middleware/errorHandler');

// 添加记账记录
router.post('/add', async (req, res) => {
  const connection = await beginTransaction();
  try {
    const token = req.headers['authorization'];
    const { type, amount, category, remark, date } = req.body;

    if (!token) {
      await rollbackTransaction(connection);
      return res.json(unauthorized('未登录'));
    }

    // 验证token获取用户ID
    const sessions = await query('SELECT userId FROM user_sessions WHERE sessionToken = ? AND isValid = 1', [token]);
    if (sessions.length === 0) {
      await rollbackTransaction(connection);
      return res.json(unauthorized('未登录'));
    }
    const userId = sessions[0].userId;

    // 插入记账记录
    await query(
      'INSERT INTO records (userId, type, amount, category, remark, recordDate, createTime) VALUES (?, ?, ?, ?, ?, ?, NOW())',
      [userId, type, amount, category, remark || '', date || new Date()]
    );

    await commitTransaction(connection);

    res.json(success(null, '添加成功'));
  } catch (error) {
    await rollbackTransaction(connection);
    console.error('添加记录失败:', error);
    res.json(fail(error.message || '添加失败'));
  }
});

// 获取记账记录列表
router.get('/list', async (req, res) => {
  try {
    const { page = 1, pageSize = 20, type, startDate, endDate } = req.query;
    const token = req.headers['authorization'];

    if (!token) {
      return res.json(unauthorized('未登录'));
    }

    // 验证token获取用户ID
    const sessions = await query('SELECT userId FROM user_sessions WHERE sessionToken = ? AND isValid = 1', [token]);
    if (sessions.length === 0 || !sessions[0].userId) {
      return res.json(unauthorized('未登录'));
    }
    const userId = parseInt(sessions[0].userId);

    console.log('userId:', userId, 'type:', typeof userId);

    // 确保分页参数是有效的数字
    const pageNum = Math.max(1, parseInt(page) || 1);
    const pageSizeNum = Math.max(1, Math.min(100, parseInt(pageSize) || 20));

    console.log('pageNum:', pageNum, 'type:', typeof pageNum);
    console.log('pageSizeNum:', pageSizeNum, 'type:', typeof pageSizeNum);

    // 构建查询条件
    let whereSql = 'WHERE userId = ?';
    let params = [userId];

    if (type !== undefined && type !== null && type !== '') {
      whereSql += ' AND type = ?';
      params.push(type);
    }

    if (startDate !== undefined && startDate !== null && startDate !== '') {
      whereSql += ' AND recordDate >= ?';
      params.push(startDate);
    }

    if (endDate !== undefined && endDate !== null && endDate !== '') {
      whereSql += ' AND recordDate <= ?';
      params.push(endDate);
    }

    // 查询总数
    const countResult = await query(`SELECT COUNT(*) as total FROM records ${whereSql}`, params);
    const total = countResult[0].total;

    // 查询数据
    const offset = (pageNum - 1) * pageSizeNum;

    // LIMIT 和 OFFSET 必须直接嵌入SQL，不能作为参数传递（MySQL2的限制）
    const records = await query(
      `SELECT * FROM records ${whereSql} ORDER BY createTime DESC LIMIT ${pageSizeNum} OFFSET ${offset}`,
      params
    );

    res.json(success({
      list: records,
      total: total,
      page: pageNum,
      pageSize: pageSizeNum
    }, '查询成功'));
  } catch (error) {
    console.error('查询记录失败:', error);
    res.json(fail(error.message || '查询失败'));
  }
});

// 获取统计数据
router.get('/statistics', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const token = req.headers['authorization'];

    if (!token) {
      return res.json({ code: 401, message: '未登录', data: null });
    }

    // 验证token获取用户ID
    const sessions = await query('SELECT userId FROM user_sessions WHERE sessionToken = ? AND isValid = 1', [token]);
    if (sessions.length === 0) {
      return res.json({ code: 401, message: '未登录', data: null });
    }
    const userId = sessions[0].userId;

    // 构建时间条件
    let dateCondition = '';
    let params = [userId];
    if (startDate && endDate && startDate.trim() && endDate.trim()) {
      dateCondition = 'AND recordDate >= ? AND recordDate <= ?';
      params.push(startDate.trim(), endDate.trim());
    }

    // 收入统计
    const incomeResult = await query(
      `SELECT SUM(amount) as total, category FROM records WHERE userId = ? AND type = 1 ${dateCondition} GROUP BY category`,
      params
    );

    // 支出统计
    const expenseResult = await query(
      `SELECT SUM(amount) as total, category FROM records WHERE userId = ? AND type = 2 ${dateCondition} GROUP BY category`,
      params
    );

    // 总计
    const totalIncome = incomeResult.reduce((sum, item) => sum + parseFloat(item.total || 0), 0);
    const totalExpense = expenseResult.reduce((sum, item) => sum + parseFloat(item.total || 0), 0);

    res.json({
      code: 200,
      message: '查询成功',
      data: {
        income: incomeResult,
        expense: expenseResult,
        totalIncome,
        totalExpense,
        balance: totalIncome - totalExpense
      }
    });
  } catch (error) {
    console.error('统计失败:', error);
    res.json({ code: 500, message: '统计失败', data: null });
  }
});

// 删除记账记录
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const token = req.headers['authorization'];

    if (!token) {
      return res.json(unauthorized('未登录'));
    }

    // 验证token获取用户ID
    const sessions = await query('SELECT userId FROM user_sessions WHERE sessionToken = ? AND isValid = 1', [token]);
    if (sessions.length === 0) {
      return res.json(unauthorized('未登录'));
    }
    const userId = sessions[0].userId;

    // 删除记录（标记为已删除）
    await query('UPDATE records SET isDeleted = 1 WHERE id = ? AND userId = ?', [id, userId]);

    res.json(success(null, '删除成功'));
  } catch (error) {
    console.error('删除失败:', error);
    res.json(fail(error.message || '删除失败'));
  }
});

module.exports = router;
