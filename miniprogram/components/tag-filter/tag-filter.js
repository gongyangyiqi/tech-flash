/**
 * 横向标签筛选栏组件
 * 横向滚动，点击高亮，触发筛选事件
 */
const { PRESET_TAGS } = require('../../utils/tags')

Component({
  properties: {
    /** 当前选中标签（空字符串=全部） */
    activeTag: {
      type: String,
      value: ''
    }
  },

  data: {
    tags: []
  },

  lifetimes: {
    attached() {
      // 构建标签列表：全部 + 预设标签
      const tags = [{ label: '全部', value: '' }]
        .concat(PRESET_TAGS.map(t => ({ label: t, value: t })))
      this.setData({ tags })
    }
  },

  methods: {
    onTapTag(e) {
      const { value } = e.currentTarget.dataset
      if (value === this.properties.activeTag) return
      this.setData({ activeTag: value })
      this.triggerEvent('change', { tag: value })
    }
  }
})
