/**
 * 文章详情页
 * 展示：标题、来源、时间、标签、完整摘要、收藏、复制链接、免责声明
 */
const api = require('../../utils/api')
const { getTagColor } = require('../../utils/tags')
const { copyToClipboard } = require('../../utils/util')

Page({
  data: {
    article: null,
    tagStyles: [],
    loading: true
  },

  onLoad(options) {
    if (options.id) {
      this._fetchDetail(options.id)
    }
  },

  async _fetchDetail(id) {
    this.setData({ loading: true })
    const article = await api.getNewsDetail(id)
    if (article && article._id) {
      const tagStyles = (article.tags || []).map(tag => {
        const color = getTagColor(tag)
        return { tag, style: `background:${color.bg};color:${color.text}` }
      })
      this.setData({ article, tagStyles })
      wx.setNavigationBarTitle({ title: article.title || '文章详情' })
    }
    this.setData({ loading: false })
  },

  /** 复制原文链接 */
  onCopyLink() {
    const { article } = this.data
    if (article && article.url) {
      copyToClipboard(article.url)
    }
  },

  /** 收藏状态变更 */
  onCollectChange(e) {
    // collect-btn 组件自行管理状态
  }
})
