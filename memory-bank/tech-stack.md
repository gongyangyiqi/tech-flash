# AI 技术速报小程序 - 技术栈文档

> 生成时间：2026-05-27 | 版本：1.0

## 一、前端技术栈

| 类别 | 技术选型 | 说明 |
|------|----------|------|
| 框架 | 微信小程序原生 (WXML+WXSS+JS) | 无第三方框架依赖，轻量稳定 |
| UI 规范 | Apple 极简艺术风 | 色彩/圆角/字体/间距/阴影全套 CSS 变量体系 |
| 状态管理 | globalData + 本地 Storage | 无 Vuex/MobX，利用小程序原生 + 本地缓存 |
| 组件化 | 自定义 Component | news-card、report-card、tag-filter、search-bar、collect-btn |
| 网络请求 | wx.cloud.callFunction | 统一通过 utils/api.js 封装 |

## 二、后端技术栈

| 类别 | 技术选型 | 说明 |
|------|----------|------|
| 基座 | 微信云开发 | 云数据库 + 云函数 + 云存储，全托管免运维 |
| 运行时 | Node.js (云函数) | 每个云函数独立运行环境 |
| 数据库 | 云数据库 (MongoDB) | 5 个集合：news、daily_reports、users、collections、user_subscribe |
| 定时任务 | 云开发定时触发器 | 每日 8:00 触发 fetchAndSummarize |
| 推送 | 微信订阅消息 API | cloud.openapi.subscribeMessage.send |

## 三、AI 与外部服务

| 服务 | 用途 | 调用方式 |
|------|------|----------|
| MiniMax API | 文章摘要生成 + 标签分类 + 每日简报生成 | 云函数内 HTTPS 调用 |
| WeRSS / RSSHub | 公众号文章 RSS 抓取 | 云函数内 HTTPS GET |
| 微信内容安全 API | 内容合规过滤 | 云开发 SDK 调用 |

## 四、设计规范

| 维度 | 规范值 |
|------|--------|
| 主色 | #007AFF (苹果浅蓝) |
| 背景色 | #F7F8FA (极致浅灰) |
| 卡片底色 | #FFFFFF |
| 标题色 | #1D1D1F |
| 正文色 | #6E6E73 |
| 收藏激活色 | #FF3B30 (苹果红) |
| 大卡片圆角 | 16rpx |
| 新闻卡片圆角 | 12rpx |
| 标签/按钮圆角 | 999rpx (胶囊) |
| 页面字体 | -apple-system, PingFang SC |
