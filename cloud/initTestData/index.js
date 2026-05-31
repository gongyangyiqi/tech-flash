// cloudfunction/initTestData/index.js
// 初始化测试数据：向 news 和 daily_reports 集合写入模拟数据
// 使用方法：在微信开发者工具中右键此云函数 → 上传并部署 → 云端调用

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

const today = new Date().toISOString().slice(0, 10)

// 8篇测试新闻，覆盖所有标签
const TEST_NEWS = [
  {
    title: 'OpenAI 发布 GPT-5：多模态推理能力大幅提升',
    source: 'TechCrunch',
    url: 'https://example.com/gpt5',
    summary: 'OpenAI 正式发布 GPT-5 模型，在数学推理、代码生成和多模态理解方面较 GPT-4 提升约 40%，支持最长 100 万 token 上下文窗口。',
    tags: ['大模型'],
    publish_date: today,
    create_time: new Date()
  },
  {
    title: 'Google DeepMind 推出 AlphaFold 3：蛋白质药物设计进入新纪元',
    source: 'Nature',
    url: 'https://example.com/alphafold3',
    summary: 'AlphaFold 3 不仅能预测蛋白质结构，还能模拟蛋白质与药物分子的相互作用，有望将新药研发周期从 5 年缩短至 1 年。',
    tags: ['AI 应用'],
    publish_date: today,
    create_time: new Date()
  },
  {
    title: 'React 21 正式发布：Server Components 成为默认渲染模式',
    source: 'React Blog',
    url: 'https://example.com/react21',
    summary: 'React 21 将 Server Components 设为默认渲染模式，新增 useOptimistic Hook 和 Actions API，大幅简化表单处理和数据提交流程。',
    tags: ['前端'],
    publish_date: today,
    create_time: new Date()
  },
  {
    title: 'Bun 2.0 发布：JavaScript 运行时性能再创新高',
    source: 'Bun Blog',
    url: 'https://example.com/bun2',
    summary: 'Bun 2.0 带来全新的 JIT 编译器和垃圾回收机制，HTTP 服务器性能比 Node.js 快 4 倍，内置 SQLite 支持。',
    tags: ['后端/架构'],
    publish_date: today,
    create_time: new Date()
  },
  {
    title: 'GitHub Copilot Workspace 全面开放：AI 驱动的开发工作流',
    source: 'GitHub Blog',
    url: 'https://example.com/copilot-workspace',
    summary: 'Copilot Workspace 从 Issue 到 PR 全程 AI 辅助，支持自然语言描述需求自动生成代码、测试和部署配置。',
    tags: ['工程效能'],
    publish_date: today,
    create_time: new Date()
  },
  {
    title: 'Deno 3.0 发布：完全兼容 Node.js 生态',
    source: 'Deno Blog',
    url: 'https://example.com/deno3',
    summary: 'Deno 3.0 实现了对 npm 包的 100% 兼容，新增企业级权限管理和分布式部署功能，正式进入生产就绪阶段。',
    tags: ['开源项目'],
    publish_date: today,
    create_time: new Date()
  },
  {
    title: 'AI 生成代码的安全隐患：OWASP 发布 LLM 应用安全指南',
    source: 'OWASP',
    url: 'https://example.com/owasp-llm',
    summary: 'OWASP 更新 LLM 应用安全 Top 10 风险清单，重点提示提示注入、数据泄露和模型投毒三大威胁，并给出具体防御建议。',
    tags: ['安全'],
    publish_date: today,
    create_time: new Date()
  },
  {
    title: 'Anthropic 推出 Claude 4：推理速度和安全性双突破',
    source: 'Anthropic Blog',
    url: 'https://example.com/claude4',
    summary: 'Claude 4 在复杂推理任务上较前代提升 60%，并引入全新的 Constitutional AI 训练方法，大幅降低幻觉和有害输出。',
    tags: ['大模型', 'AI应用'],
    publish_date: today,
    create_time: new Date()
  }
]

// 测试简报
const TEST_REPORT = {
  date: today,
  content: '今日技术动态速览：OpenAI 发布 GPT-5，多模态推理能力提升 40%；Google DeepMind 推出 AlphaFold 3，有望加速新药研发；前端领域，React 21 将 Server Components 设为默认渲染模式；后端方面，Bun 2.0 性能再创新高，比 Node.js 快 4 倍；工程效能上，GitHub Copilot Workspace 全面开放；开源项目 Deno 3.0 实现 npm 生态 100% 兼容；安全领域，OWASP 更新 LLM 应用安全指南；Anthropic 发布 Claude 4，推理速度和安全性均取得突破。',
  article_count: 8,
  create_time: new Date()
}

exports.main = async (event, context) => {
  console.log('[initTestData] 开始写入测试数据...')

  // 1. 写入新闻数据
  let newsCount = 0
  for (const article of TEST_NEWS) {
    try {
      await db.collection('news').add({ data: article })
      newsCount++
    } catch (err) {
      console.error(`[initTestData] 写入新闻失败: ${article.title}`, err)
    }
  }

  // 2. 写入简报数据
  let reportCount = 0
  try {
    await db.collection('daily_reports').add({ data: TEST_REPORT })
    reportCount = 1
  } catch (err) {
    console.error('[initTestData] 写入简报失败', err)
  }

  const result = {
    code: 0,
    message: `测试数据写入完成：${newsCount} 篇新闻 + ${reportCount} 份简报`,
    newsCount,
    reportCount
  }

  console.log('[initTestData]', result.message)
  return result
}
