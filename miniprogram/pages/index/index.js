/**
 * 首页 - AI 技术速报
 * 结构：日期标题 → 搜索框 → 简报卡片 → 标签筛选 → 新闻卡片流
 */
const api = require('../../utils/api')
const { formatDateCN, getToday } = require('../../utils/util')

Page({
  data: {
    /** 今日日期中文展示 */
    dateTitle: '',
    /** 今日简报内容 */
    reportContent: '',
    /** 新闻列表（全量） */
    newsList: [],
    /** 当前筛选标签 */
    activeTag: '',
    /** 搜索关键词 */
    keyword: '',
    /** 过滤后的列表 */
    filteredList: [],
    loading: true
  },

  onLoad() {
    this.setData({ dateTitle: formatDateCN(new Date()) + ' AI 速报' })
    this._fetchData()
  },

  onShow() {
    // 每次展示同步云端收藏状态
    api.syncFavorites()
  },

  onPullDownRefresh() {
    this._fetchData().then(() => wx.stopPullDownRefresh())
  },

  /** 拉取今日简报 + 新闻列表（带超时保护） */
  async _fetchData() {
    this.setData({ loading: true })
    // 超时保护：10秒后强制停止 loading
    const timeout = setTimeout(() => {
      if (this.data.loading) {
        this.setData({ loading: false, reportContent: '数据加载超时，请下拉刷新重试' })
      }
    }, 10000)

    try {
      const [report, newsList] = await Promise.all([
        api.getDailyReport(),
        api.getNewsList()
      ])
      clearTimeout(timeout)
      this.setData({
        reportContent: (report && report.content) || '今日简报暂未生成',
        newsList: Array.isArray(newsList) ? newsList : [],
        filteredList: Array.isArray(newsList) ? newsList : [],
        loading: false
      })
    } catch (err) {
      clearTimeout(timeout)
      console.error('[Index] 数据加载失败', err)
      this.setData({ loading: false, reportContent: '数据加载失败，请下拉刷新重试' })
    }
  },

  /** 标签筛选变更 */
  onTagChange(e) {
    const tag = e.detail.tag
    this.setData({ activeTag: tag })
    this._applyFilter()
  },

  /** 搜索触发 */
  onSearch(e) {
    this.setData({ keyword: e.detail.value })
    this._applyFilter()
  },

  /** 搜索输入（实时过滤当日内容） */
  onSearchInput(e) {
    this.setData({ keyword: e.detail.value })
    this._applyFilter()
  },

  /** 应用标签 + 搜索双重过滤 */
  _applyFilter() {
    const { newsList, activeTag, keyword } = this.data
    let result = newsList

    if (activeTag) {
      result = result.filter(n => (n.tags || []).includes(activeTag))
    }

    if (keyword.trim()) {
      const kw = keyword.trim().toLowerCase()
      result = result.filter(n =>
        (n.title || '').toLowerCase().includes(kw) ||
        (n.summary || '').toLowerCase().includes(kw)
      )
    }

    this.setData({ filteredList: result })
  },

  /** 收藏状态变更回调 */
  onCollectChange() {
    // 收藏状态由 collect-btn 组件自行管理
  },

  /** 跳转订阅设置页 */
  onGoSubscribe() {
    wx.navigateTo({ url: '/pages/subscribe/subscribe' })
  }
})
