/**
 * 开发环境模拟数据
 * 用途：本地开发调试时使用，无需云后端即可预览全部页面
 * 上线时通过 app.js 中 DEBUG 开关切换
 */

/** 使用当天日期，确保与云函数"默认查今日"逻辑一致 */
const TODAY = new Date().toISOString().slice(0, 10)

/** 模拟新闻列表 */
const MOCK_NEWS = [
  {
    _id: 'n001',
    title: 'GPT-5 发布在即：多模态能力大幅提升，推理速度降低 40%',
    source: '机器之心',
    url: 'https://example.com/article/001',
    summary: 'OpenAI 预告 GPT-5 即将发布，新增视觉理解、代码执行等多模态能力，推理效率显著提升。',
    tags: ['大模型', 'AI 应用'],
    publish_date: TODAY,
    create_time: new Date().toISOString()
  },
  {
    _id: 'n002',
    title: 'React 20 正式发布：Server Components 全面落地',
    source: '前端早读课',
    url: 'https://example.com/article/002',
    summary: 'React 20 带来全新 Server Components 架构，简化数据获取流程，首屏加载性能提升显著。',
    tags: ['前端'],
    publish_date: TODAY,
    create_time: new Date().toISOString()
  },
  {
    _id: 'n003',
    title: 'LangChain 发布 v0.3：Agent 编排能力再升级',
    source: 'InfoQ',
    url: 'https://example.com/article/003',
    summary: 'LangChain v0.3 推出全新 Agent 编排框架，支持多模型协作与复杂工具链调用。',
    tags: ['AI 应用', '开源项目'],
    publish_date: TODAY,
    create_time: new Date().toISOString()
  },
  {
    _id: 'n004',
    title: 'Kubernetes 1.32 发布：Sidecar 容器正式 GA',
    source: 'DockOne',
    url: 'https://example.com/article/004',
    summary: 'K8s 1.32 版本中 Sidecar 容器功能正式可用，简化服务网格和日志收集部署。',
    tags: ['后端/架构', '工程效能'],
    publish_date: TODAY,
    create_time: new Date().toISOString()
  },
  {
    _id: 'n005',
    title: 'GitHub Copilot Workspace 开放公测：AI 全流程编程时代来临',
    source: '开源中国',
    url: 'https://example.com/article/005',
    summary: 'GitHub Copilot Workspace 从规划到编码到测试全链路 AI 辅助，开发效率提升 3 倍。',
    tags: ['工程效能', 'AI 应用'],
    publish_date: TODAY,
    create_time: new Date().toISOString()
  },
  {
    _id: 'n006',
    title: 'Claude 4 发布：上下文窗口扩展至 100 万 Token',
    source: '机器之心',
    url: 'https://example.com/article/006',
    summary: 'Anthropic 发布 Claude 4，上下文窗口达百万 Token，长文档理解能力行业领先。',
    tags: ['大模型'],
    publish_date: TODAY,
    create_time: new Date().toISOString()
  },
  {
    _id: 'n007',
    title: '零信任架构实践：某大厂内部安全体系全解析',
    source: '安全客',
    url: 'https://example.com/article/007',
    summary: '深入解析某互联网大厂零信任安全架构落地实践，涵盖身份认证、网络隔离、数据加密。',
    tags: ['安全', '后端/架构'],
    publish_date: TODAY,
    create_time: new Date().toISOString()
  },
  {
    _id: 'n008',
    title: 'Vite 7.0 发布：原生 ESM 构建速度再提升 50%',
    source: '前端早读课',
    url: 'https://example.com/article/008',
    summary: 'Vite 7.0 重构构建管线，开发服务器启动与 HMR 速度大幅提升，支持增量编译。',
    tags: ['前端', '开源项目'],
    publish_date: TODAY,
    create_time: new Date().toISOString()
  }
]

/** 模拟每日简报 */
const MOCK_REPORT = {
  date: TODAY,
  content: '今日技术速报涵盖 8 篇优质文章。大模型领域，GPT-5 即将发布，多模态能力全面升级，Claude 4 上下文窗口扩展至百万 Token，长文档理解能力行业领先。AI 应用方面，LangChain v0.3 推出全新 Agent 编排框架，GitHub Copilot Workspace 开放公测，AI 全流程编程时代加速到来。前端领域，React 20 正式发布，Server Components 全面落地，Vite 7.0 构建速度再提升 50%。后端与架构方面，Kubernetes 1.32 中 Sidecar 容器正式 GA。安全领域，某大厂零信任架构实践深度解析。开源项目方面，多个热门工具迎来重要更新。整体来看，AI 与开发工具的融合持续加速，技术生态正在快速演进。',
  article_count: 8
}

/** 模拟历史简报列表 */
const MOCK_HISTORY = [
  { date: '2026-05-26', content: '今日重点：Gemini 2.0 发布多模态实时交互能力...' },
  { date: '2026-05-25', content: '今日重点：Rust 语言在后端服务中的采用率持续上升...' },
  { date: '2026-05-24', content: '今日重点：Next.js 15 引入部分预渲染（PPR）新范式...' },
  { date: '2026-05-23', content: '今日重点：OpenAI 推出 Codex 命令行工具引发关注...' },
  { date: '2026-05-22', content: '今日重点：Docker 发布新一代容器运行时...' }
]

module.exports = {
  MOCK_NEWS,
  MOCK_REPORT,
  MOCK_HISTORY
}
