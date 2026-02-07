const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
  data: {
    startDate: '',
    endDate: '',
    overview: {
      income: '0.00',
      expense: '0.00',
      balance: '0.00'
    },
    incomeStats: [],
    expenseStats: []
  },

  onLoad() {
    this.setDefaultDate();
    this.loadStatistics();
  },

  onPullDownRefresh() {
    this.loadStatistics();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 1000);
  },

  // 设置默认日期(本月)
  setDefaultDate() {
    const now = new Date();

    // 本月第一天
    const startDate = `${util.formatMonth(now)}-01`;
    // 今天
    const endDate = util.formatDate(now);

    this.setData({ startDate, endDate });
  },

  // 加载统计数据
  loadStatistics() {
    const token = wx.getStorageSync('token');
    if (!token) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      setTimeout(() => {
        wx.switchTab({ url: '/pages/index/index' });
      }, 1500);
      return;
    }

    const params = {};
    if (this.data.startDate) params.startDate = this.data.startDate;
    if (this.data.endDate) params.endDate = this.data.endDate;

    api.account.statistics(params).then(res => {
      const data = res.data || {};

      // 处理收入数据
      const incomeData = data.income || [];
      const totalIncome = parseFloat(data.totalIncome) || 0;
      const incomeStats = incomeData.map(item => ({
        category: item.category,
        amount: (parseFloat(item.total) || 0).toFixed(2),
        percent: totalIncome > 0 ? ((parseFloat(item.total) / totalIncome) * 100).toFixed(1) : 0
      })).sort((a, b) => parseFloat(b.amount) - parseFloat(a.amount));

      // 处理支出数据
      const expenseData = data.expense || [];
      const totalExpense = parseFloat(data.totalExpense) || 0;
      const expenseStats = expenseData.map(item => ({
        category: item.category,
        amount: (parseFloat(item.total) || 0).toFixed(2),
        percent: totalExpense > 0 ? ((parseFloat(item.total) / totalExpense) * 100).toFixed(1) : 0
      })).sort((a, b) => parseFloat(b.amount) - parseFloat(a.amount));

      this.setData({
        overview: {
          income: totalIncome.toFixed(2),
          expense: totalExpense.toFixed(2),
          balance: (parseFloat(data.balance) || 0).toFixed(2)
        },
        incomeStats,
        expenseStats
      });
    }).catch(err => {
      console.error('加载统计失败:', err);
    });
  },

  // 开始日期
  onStartDateChange(e) {
    this.setData({ startDate: e.detail.value });
    this.loadStatistics();
  },

  // 结束日期
  onEndDateChange(e) {
    this.setData({ endDate: e.detail.value });
    this.loadStatistics();
  }
});
