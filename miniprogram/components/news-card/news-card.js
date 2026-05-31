/**
 * 新闻卡片组件
 * 在首页、收藏页、历史详情页中复用
 * 展示：标题、标签徽章、AI摘要、来源时间、收藏图标
 */
const { getTagColor } = require('../../utils/tags')
const { isFavorited, toggleFavoriteLocal } = require('../../utils/storage')
const api = require('../../utils/api')
const { showToast } = require('../../utils/util')

Component({
  properties: {
    /** 新闻数据对象 */
    news: {
      type: Object,
      value: {},
      observer(newVal) {
        if (newVal && newVal._id) {
          this._initTagColors(newVal.tags || [])
          this.setData({ collected: isFavorited(newVal._id) })
        }
      }
    },
    /** 是否显示收藏按钮 */
    showCollect: {
      type: Boolean,
      value: true
    }
  },

  data: {
    tagStyles: [],
    collected: false,
    collectLoading: false
  },

  methods: {
    /** 为标签生成配色样式 */
    _initTagColors(tags) {
      const tagStyles = tags.map(tag => {
        const color = getTagColor(tag)
        return { tag, style: `background:${color.bg};color:${color.text}` }
      })
      this.setData({ tagStyles })
    },

    /** 点击卡片，跳转详情 */
    onTapCard() {
      const { news } = this.properties
      wx.navigateTo({ url: `/pages/detail/detail?id=${news._id}` })
    },

    /** 点击收藏按钮（乐观更新 + 云端同步） */
    async onTapCollect() {
      if (this.data.collectLoading) return
      const { news } = this.properties
      const newsId = news._id
      const newStatus = !this.data.collected

      // 乐观更新
      this.setData({ collected: newStatus, collectLoading: true })
      toggleFavoriteLocal(newsId)

      const ok = await api.collectArticle(newsId, newStatus)
      if (!ok) {
        // 失败回滚
        toggleFavoriteLocal(newsId)
        this.setData({ collected: !newStatus })
        showToast('操作失败，请重试')
      }

      this.setData({ collectLoading: false })
      this.triggerEvent('collect', { newsId, collected: this.data.collected })
    }
  }
})
