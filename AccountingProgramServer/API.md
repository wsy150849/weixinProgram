# 后端API接口文档

## 接口规范

所有接口统一返回格式：

```json
{
  "code": 200,          // 状态码：200成功 400参数错误 401未授权 404不存在 500服务器错误
  "message": "操作成功",  // 提示消息
  "data": {}            // 返回数据，具体见各接口说明
}
```

---

## 1. 认证接口

### 1.1 用户登录

**接口**: `POST /api/auth/login`

**请求参数**:
```json
{
  "code": "微信登录code",
  "userInfo": {              // 可选
    "nickName": "昵称",
    "avatarUrl": "头像URL"
  }
}
```

**返回数据**:
```json
{
  "token": "会话token",
  "userId": 1
}
```

### 1.2 验证登录态

**接口**: `POST /api/auth/verify`

**请求参数**:
```json
{
  "token": "会话token"
}
```

**返回数据**:
```json
{
  "userId": 1
}
```

---

## 2. 记账接口

### 2.1 添加记录

**接口**: `POST /api/account/add`

**请求参数**:
```json
{
  "token": "会话token",
  "type": 1,              // 1收入 2支出
  "amount": 100.00,        // 金额
  "category": "餐饮",       // 分类
  "remark": "备注",         // 可选
  "date": "2024-01-01"   // 可选，默认今天
}
```

**返回数据**: `null`

### 2.2 获取记录列表

**接口**: `GET /api/account/list`

**请求参数**:
```
token: 会话token (必需)
page: 页码，默认1
pageSize: 每页数量，默认20
type: 类型筛选 1收入 2支出
startDate: 开始日期
endDate: 结束日期
```

**返回数据**:
```json
{
  "list": [
    {
      "id": 1,
      "userId": 1,
      "type": 2,
      "amount": 100.00,
      "category": "餐饮",
      "remark": "备注",
      "recordDate": "2024-01-01",
      "createTime": "2024-01-01 12:00:00"
    }
  ],
  "total": 100,         // 总记录数
  "page": 1,
  "pageSize": 20
}
```

### 2.3 获取统计数据

**接口**: `GET /api/account/statistics`

**请求参数**:
```
token: 会话token (必需)
startDate: 开始日期 (可选)
endDate: 结束日期 (可选)
```

**返回数据**:
```json
{
  "income": [
    {
      "total": 5000.00,
      "category": "工资"
    }
  ],
  "expense": [
    {
      "total": 3000.00,
      "category": "餐饮"
    }
  ],
  "totalIncome": 5000.00,
  "totalExpense": 3000.00,
  "balance": 2000.00
}
```

### 2.4 删除记录

**接口**: `DELETE /api/account/:id`

**请求参数**:
```json
{
  "token": "会话token"
}
```

**URL参数**: `:id` - 记录ID

**返回数据**: `null`

**注意**: 实际为软删除，将 `isDeleted` 标记为 1

---

## 3. 用户接口

### 3.1 获取用户信息

**接口**: `GET /api/user/info`

**请求参数**:
```
token: 会话token (必需)
```

**返回数据**:
```json
{
  "id": 1,
  "openid": "微信openid",
  "nickName": "昵称",
  "avatarUrl": "头像URL",
  "createTime": "2024-01-01 12:00:00"
}
```

### 3.2 更新用户信息

**接口**: `POST /api/user/update`

**请求参数**:
```json
{
  "token": "会话token",
  "nickName": "新昵称",
  "avatarUrl": "新头像URL"
}
```

**返回数据**: `null`

### 3.3 退出登录

**接口**: `POST /api/user/logout`

**请求参数**:
```json
{
  "token": "会话token"
}
```

**返回数据**: `null`

**注意**: 实际是将 token 标记为无效

---

## 错误码说明

| code | 说明 |
|------|------|
| 200 | 操作成功 |
| 400 | 参数错误 |
| 401 | 未登录或token无效 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

---

## 数据字典

### type 字段
- `1`: 收入
- `2`: 支出

### 记录字段说明
| 字段 | 类型 | 说明 |
|------|------|------|
| id | Number | 记录ID |
| userId | Number | 用户ID |
| type | Number | 类型 1收入 2支出 |
| amount | Decimal(10,2) | 金额 |
| category | String(50) | 分类 |
| remark | String(500) | 备注 |
| recordDate | Date | 记账日期 YYYY-MM-DD |
| createTime | DateTime | 创建时间 |
| updateTime | DateTime | 更新时间 |
| isDeleted | TinyInt | 是否删除 1是 0否 |

---

## 使用示例

### cURL 示例

```bash
# 登录
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"code": "071xxx"}'

# 添加记录
curl -X POST http://localhost:3000/api/account/add \
  -H "Content-Type: application/json" \
  -d '{
    "token": "your_token",
    "type": 2,
    "amount": 100.00,
    "category": "餐饮",
    "remark": "午餐"
  }'

# 获取记录列表
curl -X GET "http://localhost:3000/api/account/list?token=your_token&page=1&pageSize=20"

# 获取统计
curl -X GET "http://localhost:3000/api/account/statistics?token=your_token&startDate=2024-01-01&endDate=2024-01-31"
```

---

## 注意事项

1. 所有需要认证的接口都需要在请求中携带 `token`
2. Token 有效期默认为 30 天
3. 删除记录为软删除，数据仍保留在数据库中
4. 日期格式统一为 `YYYY-MM-DD`
5. 金额类型为 `DECIMAL(10,2)`，支持最多 8 位整数 2 位小数
6. 统计接口默认返回全部数据，可通过 `startDate` 和 `endDate` 筛选时间范围
