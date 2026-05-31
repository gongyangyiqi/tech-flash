/**
 * 历史简报页
 * 按日期倒序展示历史简报列表，点击进入对应日期简报页
 */
const api = require('../../utils/api')
const { truncate } = require('../../utils/util')

Page({
  data: {
    historyList: [],
    loading: true
  },

  onLoad() {
    this._fetchHistory()
  },

  onPullDownRefresh() {
    this._fetchHistory().then(() => wx.stopPullDownRefresh())
  },

  async _fetchHistory() {
    this.setData({ loading: true })
    const list = await api.getHistoryList()
    // 简报前 30 字截断
    const historyList = (Array.isArray(list) ? list : []).map(item => ({
      ...item,
      preview: truncate(item.content, 30)
    }))
    this.setData({ historyList, loading: false })
  },

  /** 点击历史日期，进入当日简报页 */
  onTapDate(e) {
    const { date } = e.currentTarget.dataset
    wx.navigateTo({ url: `/pages/history-detail/history-detail?date=${date}` })
  }
})
