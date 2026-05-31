/**
 * 简报大卡片组件
 * 展示 300 字 AI 综合简报，支持展开/收起
 */

Component({
  properties: {
    /** 简报内容 */
    content: {
      type: String,
      value: ''
    },
    /** 日期标题 */
    dateTitle: {
      type: String,
      value: ''
    }
  },

  data: {
    /** 是否展开（默认收起） */
    expanded: false
  },

  methods: {
    toggleExpand() {
      this.setData({ expanded: !this.data.expanded })
    }
  }
})
