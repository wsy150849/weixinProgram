const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
  data: {
    isLogin: false,
    userInfo: {
      nickName: '',
      avatarUrl: '',
      createTime: ''
    }
  },

  onLoad() {
    this.checkLogin();
  },

  onShow() {
    this.checkLogin();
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
    }
  },

  // 加载用户信息
  loadUserInfo() {
    api.user.info().then(res => {
      const info = res.data || {};
      const cachedUserInfo = wx.getStorageSync('userInfo') || {};

      // 格式化时间: yyyy-mm-dd hh:mm:ss
      let createTime = '';
      if (info.createTime) {
        createTime = util.formatTime(new Date(info.createTime));
      }

      this.setData({
        userInfo: {
          nickName: info.nickName || '微信用户',
          avatarUrl: info.avatarUrl || cachedUserInfo.avatarUrl || '',
          createTime: createTime
        }
      });
    }).catch(err => {
      console.error('加载用户信息失败:', err);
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

  // 退出登录
  onLogout() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          api.user.logout().then(() => {
            wx.removeStorageSync('token');
            wx.removeStorageSync('userInfo');
            this.setData({
              isLogin: false,
              userInfo: {
                nickName: '',
                avatarUrl: '',
                createTime: ''
              }
            });
            wx.showToast({ title: '已退出登录', icon: 'success' });
          }).catch(err => {
            console.error('退出登录失败:', err);
            wx.removeStorageSync('token');
            wx.removeStorageSync('userInfo');
            this.setData({ isLogin: false });
          });
        }
      }
    });
  },

  // 修改资料
  onUpdateInfo() {
    if (!this.data.isLogin) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    wx.showModal({
      title: '修改昵称',
      editable: true,
      placeholderText: '请输入新昵称',
      success: (res) => {
        if (res.confirm && res.content) {
          api.user.update({
            nickName: res.content,
            avatarUrl: this.data.userInfo.avatarUrl
          }).then(() => {
            this.setData({ 'userInfo.nickName': res.content });
            wx.showToast({ title: '修改成功', icon: 'success' });
          }).catch(err => {
            console.error('修改失败:', err);
          });
        }
      }
    });
  },

  // 关于
  onAbout() {
    wx.showModal({
      title: '关于记账小程序',
      content: '这是一个简单的记账小程序，帮助您记录日常收支。',
      showCancel: false
    });
  }
});
