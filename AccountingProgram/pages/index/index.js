const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
  data: {
    isLogin: false,
    userInfo: {
      nickName: '',
      avatarUrl: ''
    },
    todaySummary: {
      income: '0.00',
      expense: '0.00',
      balance: '0.00'
    }
  },

  onLoad() {
    this.checkLogin();
  },

  onShow() {
    if (this.data.isLogin) {
      this.loadTodaySummary();
    }
  },

  // 检查登录状态
  checkLogin() {
    const token = wx.getStorageSync('token');
    const cachedUserInfo = wx.getStorageSync('userInfo');
    this.setData({ isLogin: !!token });

    if (token) {
      if (cachedUserInfo) {
        this.setData({ userInfo: cachedUserInfo });
      }
      this.loadUserInfo();
      this.loadTodaySummary();
    }
  },

  // 加载用户信息
  loadUserInfo() {
    api.user.info().then(res => {
      const data = res.data || {};
      const cachedUserInfo = wx.getStorageSync('userInfo') || {};

      this.setData({
        userInfo: {
          nickName: data.nickName || '微信用户',
          avatarUrl: data.avatarUrl || cachedUserInfo.avatarUrl || ''
        }
      });
    }).catch(err => {
      console.error('加载用户信息失败:', err);
    });
  },

  // 加载今日统计
  loadTodaySummary() {
    const token = wx.getStorageSync('token');
    if (!token) return;

    const todayStr = util.formatDate(new Date());

    api.account.statistics({
      startDate: todayStr,
      endDate: todayStr
    }).then(res => {
      const data = res.data || {};
      const totalIncome = parseFloat(data.totalIncome) || 0;
      const totalExpense = parseFloat(data.totalExpense) || 0;
      const balance = parseFloat(data.balance) || 0;

      this.setData({
        todaySummary: {
          income: totalIncome.toFixed(2),
          expense: totalExpense.toFixed(2),
          balance: balance.toFixed(2)
        }
      });
    }).catch(err => {
      console.error('加载今日统计失败:', err);
    });
  },

  // 微信登录
  onLogin() {
    wx.showLoading({ title: '登录中...' });

    // 先获取用户信息（必须在点击事件中直接调用）
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success: (profileRes) => {
        console.log('用户信息获取成功:', profileRes);
        const userInfo = {
          nickName: profileRes.userInfo.nickName,
          avatarUrl: profileRes.userInfo.avatarUrl
        };

        // 先更新UI显示头像
        this.setData({
          userInfo: userInfo
        });

        // 再进行登录
        wx.login({
          success: (loginRes) => {
            if (loginRes.code) {
              api.auth.login(loginRes.code, userInfo).then(res => {
                const token = res.data.token;
                wx.setStorageSync('token', token);
                wx.setStorageSync('userInfo', userInfo);
                this.setData({
                  isLogin: true
                });
                this.loadTodaySummary();
                wx.hideLoading();
                wx.showToast({ title: '登录成功', icon: 'success' });
              }).catch(err => {
                wx.hideLoading();
                console.error('登录失败:', err);
                wx.showToast({
                  title: err.message || '登录失败，请重试',
                  icon: 'none',
                  duration: 2000
                });
              });
            } else {
              wx.hideLoading();
              wx.showToast({ title: '获取登录凭证失败', icon: 'none' });
            }
          },
          fail: (err) => {
            wx.hideLoading();
            console.error('wx.login失败:', err);
            wx.showToast({ title: '登录失败，请重试', icon: 'none' });
          }
        });
      },
      fail: (err) => {
        wx.hideLoading();
        console.error('获取用户信息失败:', err);
        if (err.errMsg.includes('cancel')) {
          wx.showToast({ title: '您取消了授权', icon: 'none' });
        } else {
          wx.showToast({
            title: '授权失败，请重试',
            icon: 'none'
          });
        }
      }
    });
  },

  // 记收入
  onAddIncome() {
    if (!this.checkLoginStatus()) return;
    wx.navigateTo({
      url: '/pages/add/add?type=1'
    });
  },

  // 记支出
  onAddExpense() {
    if (!this.checkLoginStatus()) return;
    wx.navigateTo({
      url: '/pages/add/add?type=2'
    });
  },

  // 查看账单明细
  onViewList() {
    if (!this.checkLoginStatus()) return;
    wx.switchTab({
      url: '/pages/list/list'
    });
  },

  // 查看统计
  onViewStatistics() {
    if (!this.checkLoginStatus()) return;
    wx.navigateTo({
      url: '/pages/statistics/statistics'
    });
  },

  // 检查登录状态
  checkLoginStatus() {
    if (!this.data.isLogin) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return false;
    }
    return true;
  }
});
