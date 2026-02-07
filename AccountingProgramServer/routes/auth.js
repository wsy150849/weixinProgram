const express = require('express');
const router = express.Router();
const { getOpenIdAndSessionKey, generateSessionToken } = require('../utils/wechat');
const { query } = require('../utils/database');
const { success, badParam, unauthorized, fail } = require('../middleware/errorHandler');

// 微信小程序登录
router.post('/login', async (req, res) => {
  try {
    const { code, userInfo } = req.body;

    if (!code) {
      return res.json(badParam('缺少登录凭证'));
    }

    // 获取 openid 和 session_key
    const wechatData = await getOpenIdAndSessionKey(code);

    // 检查用户是否存在
    const users = await query('SELECT * FROM users WHERE openid = ?', [wechatData.openid]);

    let userId;
    if (users.length === 0) {
      // 新用户，创建账户
      const nickName = userInfo ? userInfo.nickName : '微信用户';
      const avatarUrl = userInfo ? userInfo.avatarUrl : '';

      const result = await query(
        'INSERT INTO users (openid, nickName, avatarUrl, createTime) VALUES (?, ?, ?, NOW())',
        [wechatData.openid, nickName, avatarUrl]
      );
      userId = result.insertId;
    } else {
      userId = users[0].id;
    }

    // 生成自定义登录态
    const sessionToken = generateSessionToken();

    // 存储会话
    await query(
      'INSERT INTO user_sessions (userId, sessionToken, openid, createTime) VALUES (?, ?, ?, NOW())',
      [userId, sessionToken, wechatData.openid]
    );

    res.json(success({
      token: sessionToken,
      userId: userId
    }));
  } catch (error) {
    console.error('登录失败:', error);
    res.json(fail(error.message || '登录失败'));
  }
});

// 验证登录态
router.post('/verify', async (req, res) => {
  try {
    const token = req.headers['authorization'];

    if (!token) {
      return res.json(badParam('缺少token'));
    }

    const sessions = await query(
      'SELECT * FROM user_sessions WHERE sessionToken = ? AND isValid = 1',
      [token]
    );

    if (sessions.length === 0) {
      return res.json(unauthorized('token无效'));
    }

    res.json(success({
      userId: sessions[0].userId
    }, '验证成功'));
  } catch (error) {
    console.error('验证失败:', error);
    res.json(fail('验证失败'));
  }
});

module.exports = router;
