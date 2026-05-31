# AI 技术速报小程序 - 设计文档

> 生成时间：2026-05-27 | 版本：1.0

## 一、系统架构

```
┌─────────────────────────────────────────────────┐
│                 微信小程序前端                      │
│  ┌─────────┬─────────┬──────────┬──────────┐    │
│  │ 首页    │ 详情页   │ 历史页   │ 收藏/订阅 │    │
│  └────┬────┴────┬────┴────┬─────┴────┬─────┘    │
│       │  utils/api.js  (统一请求层)               │
│       │  utils/storage.js (本地缓存)              │
└───────┼──────────────────────────────────────────┘
        │  wx.cloud.callFunction
┌───────┼──────────────────────────────────────────┐
│       ▼         微信云开发后端                      │
│  ┌──────────────────────────────────────────┐    │
│  │  getNewsList  │  getDailyReport          │    │
│  │  collectArticle │  getFavorites          │    │
│  │  updateSubscription │ pushNotification   │    │
│  │  fetchAndSummarize │ getOpenId           │    │
│  └──────────────────────────────────────────┘    │
│       │                                           │
│       ▼         云数据库 (MongoDB)                 │
│  ┌──────────────────────────────────────────┐    │
│  │  news │ daily_reports │ users             │    │
│  │  collections │ user_subscribe │ push_logs │    │
│  └──────────────────────────────────────────┘    │
└──────────────────────────────────────────────────┘
        │
        ▼  外部服务
  ┌──────────┬──────────────┬──────────────────┐
  │ RSSHub   │ MiniMax API  │ 微信订阅消息API   │
  └──────────┴──────────────┴──────────────────┘
```

## 二、数据库 ER 设计

### 2.1 集合：news（新闻文章）
| 字段 | 类型 | 说明 |
|------|------|------|
| _id | ObjectId | 主键 |
| title | String | 文章标题 |
| source | String | 来源公众号 |
| url | String | 原文链接 |
| summary | String | AI 50字摘要 |
| tags | Array<String> | 1-2个分类标签 |
| publish_date | String | 发布日期 YYYY-MM-DD |
| create_time | Date | 入库时间 |
**索引**：publish_date、tags、url(去重)

### 2.2 集合：daily_reports（每日简报）
| 字段 | 类型 | 说明 |
|------|------|------|
| _id | ObjectId | 主键 |
| date | String | 日期 YYYY-MM-DD |
| content | String | 300字综合简报 |
| article_count | Number | 当日文章数 |
| create_time | Date | 生成时间 |
**索引**：date(唯一)

### 2.3 集合：users（用户）
| 字段 | 类型 | 说明 |
|------|------|------|
| _openid | String | 微信openid (主键) |
| create_time | Date | 首次访问时间 |

### 2.4 集合：collections（收藏）
| 字段 | 类型 | 说明 |
|------|------|------|
| _id | ObjectId | 主键 |
| openid | String | 用户标识 |
| news_id | String | 关联文章ID |
| create_time | Date | 收藏时间 |
**索引**：openid、news_id、openid+news_id(联合唯一)

### 2.5 集合：user_subscribe（标签订阅）
| 字段 | 类型 | 说明 |
|------|------|------|
| _id | ObjectId | 主键 |
| openid | String | 用户标识 |
| subscribe_tags | Array<String> | 订阅标签数组 |
| update_time | Date | 最后修改时间 |
**索引**：openid(唯一)

## 三、核心交互流程

### 3.1 收藏流程
```
用户点击收藏 → 乐观更新本地状态 → 调用 collectArticle 云函数
    ├─ 成功：状态保持
    └─ 失败：回滚本地状态 + Toast 提示重试
```

### 3.2 每日推送流程
```
定时触发器 8:00 → fetchAndSummarize
    ├─ RSS 抓取 → MiniMax 生成摘要+标签 → 入库 news
    ├─ MiniMax 生成综合简报 → 入库 daily_reports
    └─ 调用 pushNotification
         ├─ 获取今日全部文章标签
         ├─ 遍历订阅用户 → 标签匹配
         ├─ 分批推送订阅消息
         └─ 记录推送日志 → push_logs
```

### 3.3 搜索流程
```
用户输入关键词
    ├─ 当日内容：前端本地模糊匹配标题+摘要（无云调用）
    └─ 历史内容：调用 getNewsList 云函数 → 云数据库正则查询
```
