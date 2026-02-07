const axios = require('axios');
const config = require('../config/config');

// 微信登录获取 session_key 和 openid
async function getOpenIdAndSessionKey(code) {
  try {
    const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${config.wechat.appId}&secret=${config.wechat.appSecret}&js_code=${code}&grant_type=authorization_code`;

    const response = await axios.get(url);

    if (response.data.errcode) {
      throw new Error(`微信登录失败: ${response.data.errmsg}`);
    }

    return {
      openid: response.data.openid,
      session_key: response.data.session_key,
      unionid: response.data.unionid
    };
  } catch (error) {
    console.error('获取微信 openid 失败:', error);
    throw error;
  }
}

// 生成自定义登录态
function generateSessionToken() {
  return Date.now().toString() + Math.random().toString(36).substr(2);
}

module.exports = {
  getOpenIdAndSessionKey,
  generateSessionToken
};
