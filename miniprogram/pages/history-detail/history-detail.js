/**
 * 历史某日简报页
 * 完整复用首页组件：搜索、标签筛选、收藏、新闻卡片
 */
const api = require('../../utils/api')
const { formatDateCN, showLoading, hideLoading } = require('../../utils/util')

Page({
  data: {
    date: '',
    dateTitle: '',
    reportContent: '',
    newsList: [],
    activeTag: '',
    keyword: '',
    filteredList: [],
    loading: true
  },

  onLoad(options) {
    const date = options.date || ''
    this.setData({
      date,
      dateTitle: formatDateCN(date) + ' AI 速报'
    })
    wx.setNavigationBarTitle({ title: this.data.dateTitle })
    this._fetchData()
  },

  async _fetchData() {
    showLoading('加载中...')
    this.setData({ loading: true })
    try {
      const [report, newsList] = await Promise.all([
        api.getDailyReport(this.data.date),
        api.getNewsList({ date: this.data.date, isHistory: true })
      ])
      const list = Array.isArray(newsList) ? newsList : []
      this.setData({
        reportContent: (report && report.content) || '当日简报暂未生成',
        newsList: list,
        filteredList: list,
        loading: false
      })
    } catch (err) {
      console.error('[HistoryDetail] 数据加载失败', err)
      this.setData({
        reportContent: '数据加载失败，请下拉刷新重试',
        newsList: [],
        filteredList: [],
        loading: false
      })
    } finally {
      hideLoading()
    }
  },

  onTagChange(e) {
    this.setData({ activeTag: e.detail.tag })
    this._applyFilter()
  },

  onSearch(e) {
    this.setData({ keyword: e.detail.value })
    this._applyFilter()
  },

  onSearchInput(e) {
    this.setData({ keyword: e.detail.value })
    this._applyFilter()
  },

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

  onCollectChange() {
    // collect-btn 组件自行管理状态
  }
})
