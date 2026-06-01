# AI 技术速报 — 微信小程序

[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![WeChat](https://img.shields.io/badge/WeChat-Mini%20Program-07C160.svg?logo=wechat)](.)
[![MiniMax](https://img.shields.io/badge/AI-MiniMax-6C5CE7.svg)](.)

> 🎯 **一句话：大厂技术文章太多看不过来？AI 帮你读，每天 3 分钟掌握技术前沿。**

---

## 📖 项目简介

**AI 技术速报**是一款 AI 驱动的技术资讯聚合微信小程序，每日自动抓取腾讯、阿里、字节跳动、华为、美团五大技术团队的精选文章，利用 **MiniMax 大模型** 自动生成摘要、分类标签及 300 字综合简报，让开发者**每天 3 分钟掌握行业技术动态**。

采用 **微信云开发全栈架构**（免运维），具备浏览、搜索、收藏、标签订阅、每日定向推送完整闭环，UI 遵循 **Apple 极简艺术风设计规范**。

---

## ✨ 核心功能

| 功能 | 说明 |
|------|------|
| 📰 **AI 每日简报** | 汇总当日全部文章，MiniMax 生成 300 字连贯综合简报，支持展开/收起 |
| 🏷️ **智能标签分类** | 自动打标（大模型/AI 应用/前端/后端/工程效能/开源/安全），支持横向筛选 |
| 🔍 **全局搜索** | 当日内容前端本地模糊匹配（极速），历史内容云端正则检索 |
| ⭐ **文章收藏** | 乐观更新 + 云端同步 + 失败回滚，多端状态统一 |
| 🔔 **标签订阅推送** | 自定义订阅技术领域，每日 8:00 定向推送更新提醒 |
| 📅 **历史回溯** | 按日期查看过往每日简报，支持搜索+筛选+收藏 |
| 🎨 **Apple 极简风 UI** | 全局苹果原生设计美学（色彩/圆角/字体/阴影/动效），干净高级 |
| ☁️ **云开发全栈** | 微信云函数 + 云数据库 + 云存储，全托管免运维 |
| 🛡️ **内容安全** | 微信内容安全 API 全量过滤，保障合规 |

---

## 🏗️ 系统架构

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

### 每日自动化流程

```
定时触发器 8:00 触发
    │
    ├─ 1. 并发抓取 5 个 RSS 源（Promise.allSettled 容错，单源 5s 超时）
    ├─ 2. URL 去重 + 关键词自动打标
    ├─ 3. 批量入库 news 集合
    ├─ 4. 汇总当日文章 → MiniMax 生成 300 字综合简报 → 入库 daily_reports
    └─ 5. 匹配用户订阅标签 → 分批推送（50条/批）→ 记录 push_logs
```

---

## 🚀 快速开始

### 环境要求

- [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)（最新版）
- 微信云开发环境（需要在微信公众平台注册小程序）

### 1. 克隆仓库

```bash
git clone https://github.com/gongyangyiqi/tech-flash.git
cd tech-flash
```

### 2. 配置云环境

1. 在微信公众平台注册小程序，获取 **AppID**
2. 开通云开发，获取 **云环境 ID**
3. 在 `miniprogram/app.js` 中替换 `env` 为你的云环境 ID
4. 在 `project.config.json` 中替换 `appid` 为你的 AppID

### 3. 配置 MiniMax API

在云函数 `cloud/fetchAndSummarize/` 中配置你的 MiniMax API Key 和模型。

### 4. 创建数据库集合

在云开发控制台创建以下 6 个集合：

```
news            — 新闻文章
daily_reports   — 每日简报
users           — 用户
collections     — 收藏
user_subscribe  — 标签订阅
push_logs       — 推送日志
```

### 5. 部署云函数

在微信开发者工具中，右键每个云函数目录 → 「上传并部署：云端安装依赖」。

### 6. 配置定时触发器

在云函数 `fetchAndSummarize` 的 `config.json` 中配置每日 8:00 触发：

```json
{
  "triggers": [{
    "name": "dailyFetch",
    "type": "timer",
    "config": "0 0 8 * * * *"
  }]
}
```

### 7. 预览运行

在微信开发者工具中点击「编译」，即可在模拟器中预览。真机预览需上传审核通过后扫码体验。

---

## 📁 项目结构

```
tech-flash/
├── miniprogram/                    # 小程序前端
│   ├── app.js                      # 全局入口（云开发初始化 + globalData）
│   ├── app.json                    # 全局配置（页面路由/tabBar）
│   ├── app.wxss                    # 全局样式（Apple 极简风 CSS 变量体系）
│   │
│   ├── pages/                      # 6 个页面
│   │   ├── index/                  # 首页（简报 + 标签筛选 + 新闻流）
│   │   ├── detail/                 # 详情页（完整摘要 + 收藏 + 复制链接）
│   │   ├── history/                # 历史页（日期倒序简报列表）
│   │   ├── history-detail/         # 历史某日简报页（复用首页组件）
│   │   ├── favorites/              # 收藏列表页（搜索 + 筛选 + 取消收藏）
│   │   └── subscribe/              # 标签订阅设置页
│   │
│   ├── components/                 # 5 个可复用组件
│   │   ├── news-card/              # 新闻卡片（标题+标签+摘要+收藏）
│   │   ├── report-card/            # 简报大卡片（展开/收起）
│   │   ├── tag-filter/             # 横向标签筛选栏
│   │   ├── search-bar/             # iOS 风格搜索框
│   │   └── collect-btn/            # 收藏按钮（乐观更新 + 状态同步）
│   │
│   └── utils/                      # 工具函数
│       ├── api.js                  # 云函数调用封装
│       ├── storage.js              # 本地 Storage 缓存管理
│       ├── tags.js                 # 标签常量定义
│       └── util.js                 # 通用工具函数
│
├── cloud/                          # 云函数（Node.js）
│   ├── fetchAndSummarize/          # 定时抓取 + AI 摘要 + 自动打标
│   ├── getNewsList/                # 获取新闻列表（含搜索+筛选）
│   ├── getDailyReport/             # 获取每日简报
│   ├── collectArticle/             # 收藏/取消收藏
│   ├── getFavorites/               # 获取收藏列表
│   ├── updateSubscription/         # 更新标签订阅
│   ├── pushNotification/           # 标签匹配 + 分批推送
│   └── getOpenId/                  # 获取微信 openid
│
├── memory-bank/                    # VibleCoding 文档
│   ├── PRD.md                      # 产品需求文档（完整版）
│   ├── architecture.md             # 架构洞察
│   ├── design-document.md          # 设计文档（ER 图 + 交互流程）
│   ├── tech-stack.md               # 技术栈文档
│   ├── implementation-plan.md      # 实施计划
│   ├── feature-list.json           # 功能点清单（23 features）
│   └── progress.md                 # 开发进度记录
│
├── plan/                           # 原始规划文档
│   └── AI技术速报·微信小程序PRD*.md
│
├── project.config.json             # 小程序项目配置
└── README.md                       # 本文件
```

---

## 🔧 技术栈

| 层级 | 技术选型 | 说明 |
|------|---------|------|
| 前端框架 | 微信小程序原生 (WXML+WXSS+JS) | 无第三方框架，轻量稳定 |
| 后端基座 | 微信云开发 | 云函数 + 云数据库 (MongoDB) + 云存储 |
| 云函数运行时 | Node.js | 8 个独立云函数 |
| AI 服务 | MiniMax API | 文章摘要 + 标签分类 + 每日简报生成 |
| 数据源 | RSSHub | 5 个大厂技术团队 RSS 聚合 |
| 推送 | 微信订阅消息 API | 每日定向推送 |
| 安全 | 微信内容安全 API | 全量内容过滤 |
| UI 规范 | Apple 极简艺术风 | 全套 CSS 变量 + iOS 原生质感 |

---

## 🎨 UI 设计规范

整体遵循 **Apple 原生设计美学**：极简、留白、通透、克制。

| 维度 | 规范值 |
|------|--------|
| 主色 | `#007AFF` (苹果浅蓝) |
| 背景色 | `#F7F8FA` (极致浅灰) |
| 标题色 | `#1D1D1F` (苹果原生黑) |
| 正文色 | `#6E6E73` |
| 收藏激活色 | `#FF3B30` (苹果红) |
| 大卡片圆角 | `16rpx` |
| 新闻卡片圆角 | `12rpx` |
| 标签/按钮圆角 | `999rpx` (胶囊) |
| 字体 | `-apple-system, PingFang SC` |

---

## 📊 项目状态

| 模块 | 进度 |
|------|------|
| 首页（简报+标签+搜索+新闻流） | ✅ 完成 |
| 详情页（摘要+收藏+复制链接） | ✅ 完成 |
| 历史页 + 历史详情页 | ✅ 完成 |
| 收藏模块（乐观更新+云端同步） | ✅ 完成 |
| 标签订阅 + 推送 | ✅ 完成 |
| 8 个云函数 | ✅ 完成 |
| Apple 极简风 UI | ✅ 完成 |
| 数据库 6 集合设计 | ✅ 完成 |
| 定时触发器 | ✅ 完成 |
| 真机联调测试 | ⏳ 待进行 |

---

## 🤝 开发方法论

本项目采用 **VibleCoding** 开发方法：

- **需求驱动**：基于完整 PRD 文档驱动开发
- **小步迭代**：每个功能模块独立实现，逐步验证
- **AI 辅助**：借助 AI 进行架构设计、代码生成和文档维护

---

## 📄 许可证

MIT License

---

> 💡 **面试提示**：如需了解详细的产品设计和架构思路，请参阅 [memory-bank/](./memory-bank/) 目录下的设计文档。
