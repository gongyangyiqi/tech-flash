/**
 * AI 技术速报小程序 - 全局入口
 * 负责云开发环境初始化、全局状态管理
 */

App({
  /** 全局状态 */
  globalData: {
    openid: '',
    /** 收藏文章 ID 集合（本地缓存，启动时拉取云端覆盖） */
    favoriteIds: [],
    /** 用户订阅标签数组 */
    subscribedTags: [],
    /** 是否已初始化（拉取过云端收藏/订阅数据） */
    initialized: false
  },

  onLaunch() {
    this._initCloud()
    this._loadLocalCache()
  },

  /**
   * 初始化云开发环境
   * 注意：请将 env 替换为你实际的云开发环境 ID
   */
  _initCloud() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
      return
    }
    wx.cloud.init({
      env: 'cloud1-d1g6x4sxx24c43295',
      traceUser: true
    })
    console.log('[App] 云开发环境初始化完成')
  },

  /**
   * 加载本地 Storage 缓存（收藏、订阅、openid）
   */
  _loadLocalCache() {
    const openid = wx.getStorageSync('openid')
    if (openid) this.globalData.openid = openid

    const favoriteIds = wx.getStorageSync('favoriteIds')
    if (favoriteIds) this.globalData.favoriteIds = favoriteIds

    const subscribedTags = wx.getStorageSync('subscribedTags')
    if (subscribedTags) this.globalData.subscribedTags = subscribedTags
  },

  /**
   * 获取用户 openid（优先本地，否则调用云函数）
   * @returns {Promise<string>}
   */
  async getOpenId() {
    if (this.globalData.openid) return this.globalData.openid
    try {
      const { result } = await wx.cloud.callFunction({ name: 'getOpenId' })
      this.globalData.openid = result.openid
      wx.setStorageSync('openid', result.openid)
      return result.openid
    } catch (err) {
      console.error('[App] 获取 openid 失败', err)
      return ''
    }
  }
})
