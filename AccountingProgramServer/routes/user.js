const express = require('express');
const router = express.Router();
const { query } = require('../utils/database');
const { success, unauthorized, fail, badParam } = require('../middleware/errorHandler');

// 获取用户信息
router.get('/info', async (req, res) => {
  try {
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

    // 获取用户信息
    const users = await query('SELECT id, openid, nickName, avatarUrl, createTime FROM users WHERE id = ?', [userId]);

    if (users.length === 0) {
      return res.json(fail('用户不存在', 404));
    }

    res.json(success(users[0], '查询成功'));
  } catch (error) {
    console.error('查询用户信息失败:', error);
    res.json(fail(error.message || '查询失败'));
  }
});

// 更新用户信息
router.post('/update', async (req, res) => {
  try {
    const token = req.headers['authorization'];
    const { nickName, avatarUrl } = req.body;

    if (!token) {
      return res.json(unauthorized('未登录'));
    }

    // 验证token获取用户ID
    const sessions = await query('SELECT userId FROM user_sessions WHERE sessionToken = ? AND isValid = 1', [token]);
    if (sessions.length === 0) {
      return res.json(unauthorized('未登录'));
    }
    const userId = sessions[0].userId;

    // 更新用户信息
    await query(
      'UPDATE users SET nickName = ?, avatarUrl = ? WHERE id = ?',
      [nickName, avatarUrl, userId]
    );

    res.json(success(null, '更新成功'));
  } catch (error) {
    console.error('更新用户信息失败:', error);
    res.json(fail(error.message || '更新失败'));
  }
});

// 退出登录
router.post('/logout', async (req, res) => {
  try {
    const token = req.headers['authorization'];

    if (!token) {
      return res.json(fail('缺少token'));
    }

    // 标记token为无效
    await query('UPDATE user_sessions SET isValid = 0 WHERE sessionToken = ?', [token]);

    res.json(success(null, '退出成功'));
  } catch (error) {
    console.error('退出登录失败:', error);
    res.json(fail(error.message || '退出失败'));
  }
});

module.exports = router;
