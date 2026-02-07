// 配置文件
module.exports = {
  // 后端API地址
  // baseUrl: 'http://159.75.35.139:3001/api', // 服务器
  baseUrl: 'http://localhost:3000/api', // 开发

  // 记账类型
  type: {
    INCOME: 1,  // 收入
    EXPENSE: 2  // 支出
  },

  // 收入分类
  incomeCategories: ['工资', '奖金', '理财', '兼职', '其他'],

  // 支出分类
  expenseCategories: ['餐饮', '交通', '购物', '娱乐', '住房', '医疗', '教育', '其他']
};
