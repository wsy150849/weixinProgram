/**
 * 统一错误处理中间件
 */

/**
 * API 统一响应格式
 * @param {*} code - 状态码
 * @param {String} message - 消息
 * @param {*} data - 数据
 */
function apiResponse(code = 200, message = 'success', data = null) {
  return {
    code,
    message,
    data
  };
}

/**
 * 成功响应
 */
function success(data = null, message = '操作成功') {
  return apiResponse(200, message, data);
}

/**
 * 失败响应
 */
function fail(message = '操作失败', code = 500, data = null) {
  return apiResponse(code, message, data);
}

/**
 * 参数错误
 */
function badParam(message = '参数错误') {
  return fail(message, 400);
}

/**
 * 未授权
 */
function unauthorized(message = '未登录') {
  return fail(message, 401);
}

/**
 * 禁止访问
 */
function forbidden(message = '无权限') {
  return fail(message, 403);
}

/**
 * 资源不存在
 */
function notFound(message = '资源不存在') {
  return fail(message, 404);
}

/**
 * 服务器错误
 */
function serverError(message = '服务器内部错误') {
  return fail(message, 500);
}

/**
 * 异步路由包装器 - 统一错误处理
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(err => {
      console.error('路由错误:', err);

      // 自定义错误
      if (err.code) {
        return res.json(apiResponse(err.code, err.message || '操作失败', err.data || null));
      }

      // 数据库错误
      if (err.code === 'ECONNREFUSED') {
        return res.json(serverError('数据库连接失败'));
      }
      if (err.code && err.code.includes('ER_')) {
        return res.json(serverError('数据库操作失败'));
      }

      // 其他错误
      res.json(serverError('服务器内部错误'));
    });
  };
}

module.exports = {
  apiResponse,
  success,
  fail,
  badParam,
  unauthorized,
  forbidden,
  notFound,
  serverError,
  asyncHandler
};
