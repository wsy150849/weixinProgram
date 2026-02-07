const NODE_ENV = process.env.NODE_ENV || 'development';

module.exports = {
  // 环境配置
  env: NODE_ENV,
  isDevelopment: NODE_ENV === 'development',
  isProduction: NODE_ENV === 'production',

  // 服务器配置
  server: {
    port: process.env.PORT || 3000
  },

  // 微信小程序配置
  wechat: {
    appId: process.env.WECHAT_APP_ID || 'your_app_id',
    appSecret: process.env.WECHAT_APP_SECRET || 'your_app_secret'
  },

  // 数据库配置
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
    database: process.env.DB_NAME || 'accounting_db'
  }
};
