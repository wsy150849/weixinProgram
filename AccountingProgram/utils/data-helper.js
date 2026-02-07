/**
 * 数据处理工具函数
 */

/**
 * 安全获取对象的属性值
 * @param {Object} obj - 对象
 * @param {String} key - 属性名
 * @param {*} defaultValue - 默认值
 * @returns {*}
 */
function getSafeValue(obj, key, defaultValue = null) {
  if (!obj || typeof obj !== 'object') return defaultValue;
  return obj[key] !== undefined && obj[key] !== null ? obj[key] : defaultValue;
}

/**
 * 格式化金额为两位小数
 * @param {Number|String} value - 金额值
 * @returns {String}
 */
function formatMoney(value) {
  const num = parseFloat(value) || 0;
  return num.toFixed(2);
}

/**
 * 计算百分比
 * @param {Number} value - 当前值
 * @param {Number} total - 总值
 * @param {Number} fixed - 保留小数位
 * @returns {String}
 */
function calcPercent(value, total, fixed = 1) {
  const numValue = parseFloat(value) || 0;
  const numTotal = parseFloat(total) || 0;
  if (numTotal === 0) return '0.0';
  return ((numValue / numTotal) * 100).toFixed(fixed);
}

/**
 * 格式化日期为 YYYY-MM-DD
 * @param {Date|String} date - 日期
 * @returns {String}
 */
function formatDate(date) {
  if (!date) return '';
  const d = new Date(date);
  if (isNaN(d.getTime())) return date;

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * 格式化日期时间为 YYYY-MM-DD HH:mm
 * @param {Date|String} date - 日期时间
 * @returns {String}
 */
function formatDateTime(date) {
  if (!date) return '';
  const d = new Date(date);
  if (isNaN(d.getTime())) return date;

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

/**
 * 处理API响应数据
 * @param {Object} response - API响应
 * @returns {Object}
 */
function handleApiResponse(response) {
  return {
    code: response.code || 500,
    message: response.message || '请求失败',
    data: response.data || null
  };
}

/**
 * 安全的数组操作
 * @param {Array} arr - 数组
 * @param {Function} callback - 回调函数
 * @returns {Array}
 */
function safeMap(arr, callback) {
  if (!Array.isArray(arr)) return [];
  return arr.map(callback);
}

/**
 * 数组去重
 * @param {Array} arr - 数组
 * @param {String} key - 去重依据的键
 * @returns {Array}
 */
function uniqueArray(arr, key) {
  if (!Array.isArray(arr)) return [];
  const seen = new Set();
  return arr.filter(item => {
    const k = key ? item[key] : item;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/**
 * 按字段排序数组
 * @param {Array} arr - 数组
 * @param {String} field - 排序字段
 * @param {String} order - 排序方式 'asc' | 'desc'
 * @returns {Array}
 */
function sortByField(arr, field, order = 'desc') {
  if (!Array.isArray(arr)) return [];
  return [...arr].sort((a, b) => {
    const valA = parseFloat(a[field]) || 0;
    const valB = parseFloat(b[field]) || 0;
    return order === 'desc' ? valB - valA : valA - valB;
  });
}

module.exports = {
  getSafeValue,
  formatMoney,
  calcPercent,
  formatDate,
  formatDateTime,
  handleApiResponse,
  safeMap,
  uniqueArray,
  sortByField
};
