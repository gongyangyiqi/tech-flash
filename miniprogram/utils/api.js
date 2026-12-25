/**
 * 云函数调用封装
 * 统一管理所有云函数请求，统一错误处理
 * 支持 DEBUG 模式下使用本地模拟数据
 */

const storage = require('./storage')
const { showToast } = require('./util')

/** 开发调试开关：true=使用本地模拟数据，false=调用真实云函数 */
const DEBUG = true
const mockData = DEBUG ? require('./mock-data') : null

/**
 * 通用云函数调用
 * @param {string} name 云函数名
 * @param {object} data 参数
 * @returns {Promise<any>} result
 */
async function callCloud(name, data = {}) {
  try {
    const res = await wx.cloud.callFunction({ name, data })
    if (res.result && res.result.code !== undefined && res.result.code !== 0) {
      console.warn(`[API] ${name} 返回错误:`, res.result)
      showToast(res.result.message || '请求失败')
      return null
    }
    return res.result
  } catch (err) {
    console.error(`[API] 调用 ${name} 失败`, err)
    showToast('网络请求失败')
    return null
  }
}

/**
 * 获取今日新闻列表
 * @param {object} params
 * @param {string} [params.tag] 标签筛选
 * @param {string} [params.keyword] 搜索关键词
 * @returns {Promise<Array>}
 */
async function getNewsList(params = {}) {
  if (DEBUG) {
    let list = mockData.MOCK_NEWS.slice()
    // DEBUG 模式下模拟日期+历史查询（假数据日期一致，直接返回mock）
    if (params.tag) list = list.filter(n => n.tags.includes(params.tag))
    if (params.keyword) {
      const kw = params.keyword.toLowerCase()
      list = list.filter(n => n.title.toLowerCase().includes(kw) || n.summary.toLowerCase().includes(kw))
    }
    if (params.newsId) return { data: list.find(n => n._id === params.newsId) || null }
    return list
  }
  const result = await callCloud('getNewsList', params)
  return (result && result.data) || []
}

/**
 * 获取今日简报内容
 * @param {string} [date] 日期 YYYY-MM-DD，默认今日
 * @returns {Promise<object|null>}
 */
async function getDailyReport(date) {
  // DEBUG 模式：指定日期 → 返回模拟历史数据；默认 → 今日模拟简报
  if (DEBUG) {
    if (date) {
      const historyItem = mockData.MOCK_HISTORY.find(h => h.date === date)
      return historyItem || null
    }
    return mockData.MOCK_REPORT
  }
  const result = await callCloud('getDailyReport', { date })
  // 云函数返回 { code: 0, data: {...} }，解包出 data
  if (result && result.data) return result.data
  return null
}

/**
 * 获取新闻详情
 * @param {string} newsId
 * @returns {Promise<object|null>}
 */
async function getNewsDetail(newsId) {
  if (DEBUG) {
    return mockData.MOCK_NEWS.find(n => n._id === newsId) || null
  }
  const result = await callCloud('getNewsList', { newsId })
  // 云函数返回 { code: 0, data: {...} }，解包出 data
  if (result && result.data) return result.data
  return null
}

/**
 * 收藏/取消收藏文章
 * @param {string} newsId
 * @param {boolean} isCollect true=收藏, false=取消
 * @returns {Promise<boolean>}
 */
async function collectArticle(newsId, isCollect) {
  if (DEBUG) {
    // DEBUG 模式：不调用云函数，本地缓存由调用方（news-card）管理
    return true
  }
  const result = await callCloud('collectArticle', { newsId, isCollect })
  return !!result
}

/**
 * 获取用户收藏列表
 * @returns {Promise<Array>}
 */
async function getFavorites() {
  if (DEBUG) {
    // DEBUG 模式：从本地 mock 数据中筛选已收藏的
    const ids = storage.getFavoriteIds()
    return mockData.MOCK_NEWS.filter(n => ids.includes(n._id))
  }
  const result = await callCloud('getFavorites')
  return (result && result.data) || []
}

/**
 * 拉取云端收藏 ID 列表，覆盖本地缓存
 */
async function syncFavorites() {
  if (DEBUG) return // DEBUG 模式不同步云端
  const result = await callCloud('getFavorites', { onlyIds: true })
  if (result && Array.isArray(result.data)) {
    storage.setFavoriteIds(result.data)
  }
}

/**
 * 更新用户订阅标签
 * @param {string[]} tags
 * @returns {Promise<boolean>}
 */
async function updateSubscription(tags) {
  const result = await callCloud('updateSubscription', { tags })
  if (result) {
    storage.setSubscribedTags(tags)
  }
  return !!result
}

/**
 * 获取用户当前订阅标签，查询失败时返回 null
 * @returns {Promise<string[]|null>}
 */
async function getSubscription() {
  const result = await callCloud('updateSubscription', { action: 'get' })
  return Array.isArray(result?.data) ? result.data : null
}

/**
 * 获取历史简报列表（日期列表）
 * @returns {Promise<Array>}
 */
async function getHistoryList() {
  if (DEBUG) return mockData.MOCK_HISTORY
  const result = await callCloud('getDailyReport', { action: 'list' })
  return (result && result.data) || []
}

/**
 * 搜索历史内容（云数据库正则查询）
 * @param {string} keyword
 * @param {string} [date] 指定日期
 * @returns {Promise<Array>}
 */
async function searchHistory(keyword, date) {
  const result = await callCloud('getNewsList', { keyword, date, isHistory: true })
  return (result && result.data) || []
}

module.exports = {
  callCloud,
  getNewsList,
  getDailyReport,
  getNewsDetail,
  collectArticle,
  getFavorites,
  syncFavorites,
  updateSubscription,
  getSubscription,
  getHistoryList,
  searchHistory
}
