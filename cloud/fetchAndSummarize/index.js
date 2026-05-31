/**
 * 云函数 - fetchAndSummarize（定时预计算版本）
 * ── 架构：定时触发器每天自动执行，RSS 抓取 → 直接入库，不经过 AI ──
 * ── 首页纯读库，无超时风险 ──
 */

const cloud = require('wx-server-sdk')
const https = require('https')
const http = require('http')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

// ── RSS 源（5 个大厂技术团队掘金专栏 + 自有 RSS）──
const RSS_SOURCES = [
  { name: '腾讯技术工程',     url: 'https://rsshub.app/juejin/posts/3456520257538830' },
  { name: '阿里开发者',       url: 'https://rsshub.app/juejin/posts/407250135423447' },
  { name: '字节跳动技术团队', url: 'https://rsshub.app/juejin/posts/1838039172387262' },
  { name: '华为技术',         url: 'https://rsshub.app/juejin/posts/3966693685605143' },
  { name: '美团技术团队',     url: 'https://tech.meituan.com/feed/' }
]

const DEADLINE_MS = 50000   // 50s 截止（留 10s 余量）
const RSS_TIMEOUT = 5000    // 单源 5s 超时
const MAX_TOTAL   = 20      // 每次最多入库 20 篇

exports.main = async (event, context) => {
  const today = new Date().toISOString().slice(0, 10)
  const deadline = Date.now() + DEADLINE_MS
  const startTime = Date.now()
  console.log(`[定时fetch] 开始，日期: ${today}`)

  const report = { rssCount: 0, inserted: 0 }

  try {
    // ── 1. 并发抓取 RSS ──
    const allArticles = await fetchAllRSS(RSS_SOURCES, deadline)
    report.rssCount = allArticles.length
    console.log(`[定时fetch] RSS 完成: ${allArticles.length} 篇，${Date.now() - startTime}ms`)

    if (allArticles.length === 0) {
      return done(report, startTime, '今日无新文章')
    }

    // ── 2. 去重 + 批量入库 ──
    report.inserted = await batchInsert(allArticles, today, deadline)
    console.log(`[定时fetch] 入库: ${report.inserted} 篇，${Date.now() - startTime}ms`)

    // ── 3. 生成每日简报 + 异步触发推送 ──
    const reportGen = await generateDailyReport(today, deadline)
    cloud.callFunction({ name: 'pushNotification' }).catch(e => console.warn('[push] 失败', e))

    return done(report, startTime, null, reportGen)
  } catch (err) {
    console.error('[定时fetch] 异常', err)
    return done(report, startTime, err.message)
  }
}

function done(report, startTime, errMsg, reportGen = {}) {
  return {
    code: errMsg ? -1 : 0,
    message: errMsg || '完成',
    ...report,
    ...reportGen,
    costMs: Date.now() - startTime
  }
}

// ════════════════════════════════
//  每日简报生成（入库当天文章汇总）
// ════════════════════════════════

async function generateDailyReport(today, deadline) {
  if (Date.now() > deadline) return { reportInserted: 0 }
  try {
    const { data: articles } = await db.collection('news')
      .where({ publish_date: today })
      .field({ title: true, summary: true, source: true, tags: true })
      .limit(50)
      .get()

    if (articles.length === 0) return { reportInserted: 0 }

    // 汇总各标签覆盖情况
    const tagSet = new Set()
    articles.forEach(a => (a.tags || []).forEach(t => tagSet.add(t)))

    // 拼接简报：前300字概览 + 各篇一句话
    const overview = articles
      .slice(0, 8)
      .map(a => `【${a.source || '未知'}】${(a.summary || a.title || '').slice(0, 80)}`)
      .join('；')

    const reportContent = `今日技术速报涵盖 ${articles.length} 篇优质文章，覆盖 ${[...tagSet].join('、')} 等领域。${overview}`

    // 幂等：同一天不重复写入
    const { data: existing } = await db.collection('daily_reports')
      .where({ date: today }).limit(1).get()

    if (existing.length > 0) {
      await db.collection('daily_reports').doc(existing[0]._id).update({
        data: { content: reportContent, article_count: articles.length }
      })
    } else {
      await db.collection('daily_reports').add({
        data: { date: today, content: reportContent, article_count: articles.length, create_time: new Date() }
      })
    }

    console.log(`[定时fetch] 简报已生成: ${articles.length} 篇 → daily_reports`)
    return { reportInserted: 1 }
  } catch (err) {
    console.error('[定时fetch] 简报生成失败', err)
    return { reportInserted: 0 }
  }
}

// ════════════════════════════════
//  RSS 并发抓取 + deadline 控制
// ════════════════════════════════

async function fetchAllRSS(sources, deadline) {
  const results = await Promise.allSettled(
    sources.map(source =>
      Promise.race([
        fetchSingleSource(source),
        new Promise((_, reject) => setTimeout(() => reject(new Error('RSS超时')), RSS_TIMEOUT))
      ])
    )
  )
  const all = []
  for (let i = 0; i < results.length; i++) {
    if (Date.now() > deadline) break
    if (results[i].status === 'fulfilled') {
      console.log(`[RSS] ${sources[i].name}: ${results[i].value.length} 篇`)
      all.push(...results[i].value)
    } else {
      console.warn(`[RSS] ${sources[i].name} 失败:`, results[i].reason?.message || results[i].reason)
    }
    if (all.length >= MAX_TOTAL) break
  }
  return all.slice(0, MAX_TOTAL)
}

async function fetchSingleSource(source) {
  const xml = await httpGet(source.url)
  return parseRSSItems(xml, source.name)
}

// ════════════════════════════════
//  HTTP 工具（可靠超时）
// ════════════════════════════════

function httpGet(url) {
  return new Promise((resolve, reject) => {
    let settled = false
    const timer = setTimeout(() => {
      if (!settled) { settled = true; reject(new Error('HTTP超时')) }
    }, RSS_TIMEOUT)
    const client = url.startsWith('https') ? https : http
    const req = client.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        let loc = res.headers.location
        if (loc.startsWith('/')) { const u = new URL(url); loc = `${u.protocol}//${u.host}${loc}` }
        res.resume()
        if (!settled) { settled = true; clearTimeout(timer); httpGet(loc).then(resolve, reject) }
        return
      }
      let data = ''
      res.on('data', c => data += c)
      res.on('end', () => {
        if (!settled) { settled = true; clearTimeout(timer); resolve(data) }
      })
    })
    req.on('error', (e) => {
      if (!settled) { settled = true; clearTimeout(timer); reject(e) }
    })
  })
}

// ════════════════════════════════
//  RSS 解析
// ════════════════════════════════

function parseRSSItems(xml, source) {
  const items = []
  const re = /<(?:item|entry)>([\s\S]*?)<\/(?:item|entry)>/g
  let m
  while ((m = re.exec(xml)) !== null) {
    const body = m[1]
    const title = extractField(body, 'title')
    const link = extractLink(body)
    const desc = extractField(body, 'description') || extractField(body, 'summary') || ''
    if (title) {
      items.push({ title: stripHtml(title), url: link, description: stripHtml(desc).slice(0, 500), source })
    }
    if (items.length >= 10) break
  }
  return items
}

function extractField(xml, tag) {
  const cdata = xml.match(new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>`, 'i'))
  if (cdata) return cdata[1].trim()
  const text = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'i'))
  return text ? text[1].trim() : ''
}

function extractLink(xml) {
  const m1 = xml.match(/<link>([\s\S]*?)<\/link>/i)
  if (m1) return m1[1].trim()
  const m2 = xml.match(/<link[^>]*href="([^"]+)"/)
  return m2 ? m2[1] : ''
}

function stripHtml(s) {
  return (s || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').trim()
}

// ════════════════════════════════
//  数据库去重 + 批量写入
// ════════════════════════════════

async function batchInsert(articles, today, deadline) {
  if (Date.now() > deadline) return 0

  const urls = articles.map(a => a.url)
  const { data: existing } = await db.collection('news').where({ url: _.in(urls) }).field({ url: true }).limit(50).get()
  const existingSet = new Set(existing.map(e => e.url))

  const newArticles = articles
    .filter(a => !existingSet.has(a.url))
    .slice(0, MAX_TOTAL)
    .map(a => ({
      title: a.title,
      source: a.source,
      url: a.url,
      summary: (a.description || '').slice(0, 150) || '暂无摘要',
      tags: autoTag(a.title + ' ' + (a.description || '')),
      publish_date: today,
      create_time: new Date()
    }))

  if (newArticles.length === 0) return 0

  const results = await Promise.allSettled(newArticles.map(a => db.collection('news').add({ data: a })))
  let count = 0
  for (const r of results) {
    if (r.status === 'fulfilled') count++
  }
  return count
}

// ── 简单关键词自动打标（无 AI）──
function autoTag(text) {
  const rules = [
    { tag: '大模型',     keys: ['大模型', 'LLM', 'GPT', 'Claude', 'Transformer'] },
    { tag: 'AI 应用',    keys: ['AI', '智能', '机器学习', '深度学习', 'NLP', 'CV'] },
    { tag: '前端',      keys: ['前端', 'React', 'Vue', '小程序', 'CSS', 'HTML', 'JavaScript'] },
    { tag: '后端/架构',  keys: ['后端', '架构', '微服务', 'K8s', 'Docker', '分布式'] },
    { tag: '工程效能',   keys: ['效能', 'CI/CD', 'DevOps', '测试', '质量'] },
    { tag: '开源项目',   keys: ['开源', 'GitHub', 'Apache'] },
    { tag: '安全',      keys: ['安全', '漏洞', '攻击', '加密'] }
  ]
  const tags = []
  for (const rule of rules) {
    if (rule.keys.some(k => text.toLowerCase().includes(k.toLowerCase()))) {
      tags.push(rule.tag)
    }
  }
  return tags.length > 0 ? tags.slice(0, 2) : ['其他']
}
