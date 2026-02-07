const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
  data: {
    list: [],
    type: 0,
    typeOptions: ['全部', '收入', '支出'],
    typeText: '全部',
    startDate: '',
    endDate: '',
    page: 1,
    pageSize: 20,
    hasMore: true,
    summary: {
      income: '0.00',
      expense: '0.00',
      balance: '0.00'
    }
  },

  onLoad() {
    this.loadData();
    this.loadStatistics();
  },
  onShow() {
    console.log('show');
    this.loadData();
    this.loadStatistics();
  },

  onPullDownRefresh() {
    this.setData({ page: 1, list: [], hasMore: true });
    this.loadData();
    this.loadStatistics();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 1000);
  },

  // 加载数据
  loadData() {
    const token = wx.getStorageSync('token');
    if (!token) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      setTimeout(() => {
        wx.switchTab({ url: '/pages/index/index' });
      }, 1500);
      return;
    }

    const params = {
      page: this.data.page,
      pageSize: this.data.pageSize
    };

    if (this.data.type !== 0) {
      params.type = this.data.type;
    }

    if (this.data.startDate) {
      params.startDate = this.data.startDate;
    }

    if (this.data.endDate) {
      params.endDate = this.data.endDate;
    }

    api.account.list(params).then(res => {
      const data = res.data || {};
      const list = (data.list || []).map(item => ({
        ...item,
        createTimeFormatted: item.createTime ? util.formatTime(new Date(item.createTime)) : ''
      }));
      this.setData({
        list: this.data.page === 1 ? list : this.data.list.concat(list),
        hasMore: list.length >= this.data.pageSize
      });
    }).catch(err => {
      console.error('加载失败:', err);
    });
  },

  // 加载统计
  loadStatistics() {
    const token = wx.getStorageSync('token');
    if (!token) return;

    const params = {};
    if (this.data.startDate) params.startDate = this.data.startDate;
    if (this.data.endDate) params.endDate = this.data.endDate;

    api.account.statistics(params).then(res => {
      const data = res.data || {};
      this.setData({
        summary: {
          income: (parseFloat(data.totalIncome) || 0).toFixed(2),
          expense: (parseFloat(data.totalExpense) || 0).toFixed(2),
          balance: (parseFloat(data.balance) || 0).toFixed(2)
        }
      });
    }).catch(err => {
      console.error('统计失败:', err);
    });
  },
  // 类型查看
  viewType(e){
    console.log(e.currentTarget.dataset);
    const index = e.currentTarget.dataset.type;
    this.setData({
      type: index === 'income' ? 1 : 2,
      typeText: index === 'income' ? '收入' : '支出',
      page: 1,
      list: [],
      hasMore: true
    });
    this.loadData();
    this.loadStatistics();
  },
  // 类型筛选
  onTypeChange(e) {
    const index = e.detail.value;
    const typeOptions = ['全部', '收入', '支出'];
    const typeMap = [0, 1, 2];
    this.setData({
      type: typeMap[index],
      typeText: typeOptions[index],
      page: 1,
      list: [],
      hasMore: true
    });
    this.loadData();
    this.loadStatistics();
  },

  // 开始日期
  onStartDateChange(e) {
    this.setData({
      startDate: e.detail.value,
      page: 1,
      list: [],
      hasMore: true
    });
    this.loadData();
    this.loadStatistics();
  },

  // 结束日期
  onEndDateChange(e) {
    this.setData({
      endDate: e.detail.value,
      page: 1,
      list: [],
      hasMore: true
    });
    this.loadData();
    this.loadStatistics();
  },

  // 加载更多
  onLoadMore() {
    if (this.data.hasMore) {
      this.setData({ page: this.data.page + 1 });
      this.loadData();
    }
  },

  // 删除记录
  onDelete(e) {
    const id = e.currentTarget.dataset.id;
    const token = wx.getStorageSync('token');

    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条记录吗？',
      success: (res) => {
        if (res.confirm) {
          api.account.delete(id).then(() => {
            wx.showToast({ title: '删除成功', icon: 'success' });
            this.setData({ page: 1, list: [] });
            this.loadData();
            this.loadStatistics();
          }).catch(err => {
            console.error('删除失败:', err);
          });
        }
      }
    });
  },

  // 添加记录
  onAdd() {
    wx.navigateTo({
      url: '/pages/add/add'
    });
  }
});
