/**
 * 收藏列表页
 * 展示所有已收藏文章，支持搜索、标签筛选、取消收藏
 */
const api = require('../../utils/api')

Page({
  data: {
    favList: [],
    activeTag: '',
    keyword: '',
    filteredList: [],
    loading: true
  },

  onLoad() {
    this._fetchFavorites()
  },

  onShow() {
    // 每次显示刷新收藏数据（详情页取消收藏后需同步）
    this._fetchFavorites()
  },

  onPullDownRefresh() {
    this._fetchFavorites().then(() => wx.stopPullDownRefresh())
  },

  async _fetchFavorites() {
    this.setData({ loading: true })
    const list = await api.getFavorites()
    this.setData({ favList: list, loading: false })
    this._applyFilter()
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
    const { favList, activeTag, keyword } = this.data
    let result = favList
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

  /** 收藏状态变更（取消收藏后从列表移除） */
  onCollectChange(e) {
    const { newsId, collected } = e.detail
    if (!collected) {
      // 取消收藏，从列表中移除
      const favList = this.data.favList.filter(n => n._id !== newsId)
      this.setData({ favList })
      this._applyFilter()
    }
  }
})
