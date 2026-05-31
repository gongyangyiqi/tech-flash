/**
 * 标签订阅设置页
 * 展示全量预设标签，支持多选订阅/取消，实时保存云端
 */
const { PRESET_TAGS, getTagColor } = require('../../utils/tags')
const storage = require('../../utils/storage')
const api = require('../../utils/api')
const { showToast } = require('../../utils/util')

Page({
  data: {
    /** 标签列表（含选中状态） */
    tagList: []
  },

  onLoad() {
    this._initTagList()
    this._syncFromCloud()
  },

  /** 初始化标签列表 */
  _initTagList() {
    const subscribed = new Set(storage.getSubscribedTags())
    const tagList = PRESET_TAGS.map(tag => {
      const color = getTagColor(tag)
      return {
        tag,
        subscribed: subscribed.has(tag),
        style: `background:${color.bg};color:${color.text}`
      }
    })
    this.setData({ tagList })
  },

  /** 从云端同步订阅状态 */
  async _syncFromCloud() {
    const tags = await api.getSubscription()
    if (tags && tags.length) {
      storage.setSubscribedTags(tags)
      this._initTagList()
    }
  },

  /** 切换标签订阅状态 */
  async onTapTag(e) {
    const { tag } = e.currentTarget.dataset
    const tagList = this.data.tagList.map(item => {
      if (item.tag === tag) {
        return { ...item, subscribed: !item.subscribed }
      }
      return item
    })

    const newSubscribed = tagList.filter(t => t.subscribed).map(t => t.tag)

    // 乐观更新
    this.setData({ tagList })
    storage.setSubscribedTags(newSubscribed)

    // 同步云端
    const ok = await api.updateSubscription(newSubscribed)
    if (!ok) {
      showToast('保存失败，请重试')
      this._syncFromCloud()
    }
  },

  /** 申请订阅消息授权 */
  onRequestAuth() {
    wx.requestSubscribeMessage({
      tmplIds: ['lcYc8_OB7Rn-pjlVXrTas5Ow7w5CGa_g4ysPJ4E6SaE'],
      success(res) {
        console.log('[Subscribe] 授权结果', res)
        showToast('授权完成')
      },
      fail(err) {
        console.warn('[Subscribe] 授权失败', err)
      }
    })
  }
})
