const config = require('../../config/config');
const api = require('../../utils/api');
const util = require('../../utils/util');

Page({
  data: {
    type: 2,
    amount: '',
    category: '',
    date: '',
    remark: '',
    categories: [],
    categoryIcons: {}
  },

  onLoad(options) {
    if (options.type) {
      this.setData({ type: parseInt(options.type) });
    }
    this.setCategories();
    this.setCategoryIcons();
    this.setDate();
  },

  setCategories() {
    const type = this.data.type;
    const categories = type === 1 ? config.incomeCategories : config.expenseCategories;
    this.setData({ categories });
  },

  setCategoryIcons() {
    const incomeIcons = {
      '工资': '💰',
      '奖金': '🎁',
      '投资': '📈',
      '其他': '◈'
    };
    const expenseIcons = {
      '餐饮': '🍔',
      '交通': '🚗',
      '购物': '🛍️',
      '娱乐': '🎮',
      '医疗': '💊',
      '教育': '📚',
      '住房': '🏠',
      '其他': '◈'
    };
    const icons = this.data.type === 1 ? incomeIcons : expenseIcons;
    this.setData({ categoryIcons: icons });
  },

  setDate() {
    const date = new Date();
    this.setData({ date: util.formatDate(date) });
  },

  selectType(e) {
    const type = parseInt(e.currentTarget.dataset.type);
    this.setData({ type, category: '' });
    this.setCategories();
    this.setCategoryIcons();
  },

  selectCategory(e) {
    const category = e.currentTarget.dataset.category;
    this.setData({ category });
  },

  onAmountInput(e) {
    this.setData({ amount: e.detail.value });
  },

  onCategoryChange(e) {
    const index = e.detail.value;
    const category = this.data.categories[index];
    this.setData({ category });
  },

  onDateChange(e) {
    this.setData({ date: e.detail.value });
  },

  onRemarkInput(e) {
    this.setData({ remark: e.detail.value });
  },

  onSubmit() {
    const { type, amount, category, date, remark } = this.data;

    if (!amount) {
      wx.showToast({ title: '请输入金额', icon: 'none' });
      return;
    }

    if (!category) {
      wx.showToast({ title: '请选择分类', icon: 'none' });
      return;
    }

    if (!date) {
      wx.showToast({ title: '请选择日期', icon: 'none' });
      return;
    }

    const token = wx.getStorageSync('token');
    if (!token) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    api.account.add({
      type,
      amount: parseFloat(amount),
      category,
      remark,
      date
    }).then(() => {
      wx.showToast({ title: '添加成功', icon: 'success' });
      setTimeout(() => {
        wx.navigateBack();
      }, 1500);
    }).catch(err => {
      console.error('添加失败:', err);
    });
  }
});
