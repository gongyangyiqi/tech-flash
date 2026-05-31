# AI 技术速报小程序 - 架构洞察

> 最后更新：2026-05-27

## 整体架构

**三层分离架构**：
1. **表现层**（miniprogram/pages + components）：6个页面 + 5个自定义组件，全部遵循 Apple 极简风
2. **服务层**（miniprogram/utils）：api.js 统一云函数调用、storage.js 本地缓存、tags.js 标签常量
3. **数据层**（cloud/）：8个云函数 + 云数据库 5+1 个集合

## 核心设计决策

| 决策 | 选型 | 理由 |
|------|------|------|
| 原生 vs 框架 | 原生小程序 | 轻量、无额外构建工具、云开发深度集成 |
| 状态管理 | globalData + Storage | 小程序场景够用，避免过度工程化 |
| 收藏策略 | 乐观更新 + 云端同步 | 提升交互体验，失败自动回滚 |
| 搜索策略 | 当日本地+历史云端 | 当日内容前端过滤无延迟，历史走云数据库 |
| 推送策略 | 分批推送+日志记录 | 避免微信 API 频率限制，可追溯 |

## 模块边界

```
pages/index ──┐
pages/detail ─┤── components/news-card ──── utils/api.js ──── cloud/*
pages/history┐┤── components/search-bar ──── utils/storage.js
pages/favorites┤── components/tag-filter ──── utils/tags.js
pages/subscribe┤── components/collect-btn ──── utils/util.js
              └── components/report-card
```

## 复用关系

- **news-card** 被 index、favorites、history-detail 三页复用
- **search-bar** 被 index、history-detail、favorites 三页复用
- **tag-filter** 被 index、history-detail、favorites 三页复用
- **collect-btn** 被 news-card（内嵌）和 detail 页独立使用
