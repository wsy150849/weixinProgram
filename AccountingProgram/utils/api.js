const config = require('../config/config');

const BASE_URL = config.baseUrl;

// 封装请求
function request(url, method = 'GET', data = {}) {
  return new Promise((resolve, reject) => {
    const token = wx.getStorageSync('token') || '';

    wx.request({
      url: `${BASE_URL}${url}`,
      method: method,
      data: data,
      header: {
        'Content-Type': 'application/json',
        'Authorization': token || ''
      },
      success: (res) => {
        if (res.data.code === 200) {
          resolve(res.data);
        } else {
          wx.showToast({
            title: res.data.message || '请求失败',
            icon: 'none'
          });
          reject(res.data);
        }
      },
      fail: (err) => {
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
        reject(err);
      }
    });
  });
}

// 认证相关API
const auth = {
  // 登录
  login: (code, userInfo) => request('/auth/login', 'POST', { code, userInfo }),

  // 验证登录
  verify: () => request('/auth/verify', 'POST', {})
};

// 记账相关API
const account = {
  // 添加记录
  add: (data) => request('/account/add', 'POST', data),

  // 获取记录列表
  list: (params) => request('/account/list', 'GET', params),

  // 获取统计数据
  statistics: (params) => request('/account/statistics', 'GET', params),

  // 删除记录
  delete: (id) => request(`/account/${id}`, 'DELETE', {})
};

// 用户相关API
const user = {
  // 获取用户信息
  info: () => request('/user/info', 'GET', {}),

  // 更新用户信息
  update: (data) => request('/user/update', 'POST', data),

  // 退出登录
  logout: () => request('/user/logout', 'POST', {})
};

module.exports = {
  auth,
  account,
  user
};
