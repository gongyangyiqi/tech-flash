/**
 * 收藏按钮组件
 * 独立封装，确保首页/详情页/收藏页状态双向同步
 */
const storage = require('../../utils/storage')
const api = require('../../utils/api')
const { showToast } = require('../../utils/util')

Component({
  properties: {
    /** 文章 ID */
    newsId: {
      type: String,
      value: '',
      observer(id) {
        if (id) {
          this.setData({ collected: storage.isFavorited(id) })
        }
      }
    },
    /** 按钮尺寸：normal | large */
    size: {
      type: String,
      value: 'normal'
    }
  },

  data: {
    collected: false,
    loading: false
  },

  methods: {
    async onTap() {
      if (this.data.loading || !this.properties.newsId) return
      const { newsId } = this.properties
      const newStatus = !this.data.collected

      // 乐观更新：先切换本地状态，再同步云端
      this.setData({ collected: newStatus, loading: true })
      storage.toggleFavoriteLocal(newsId)

      const ok = await api.collectArticle(newsId, newStatus)
      if (!ok) {
        // 失败回滚
        storage.toggleFavoriteLocal(newsId)
        this.setData({ collected: !newStatus })
        showToast('操作失败，请重试')
      }

      this.setData({ loading: false })
      this.triggerEvent('change', { newsId, collected: this.data.collected })
    }
  }
})
