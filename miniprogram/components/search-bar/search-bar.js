/**
 * 搜索框组件
 * iOS 原生搜索样式：浅灰底、无粗边框、极简放大镜
 */

Component({
  properties: {
    /** 搜索占位文字 */
    placeholder: {
      type: String,
      value: '搜索技术资讯'
    },
    /** 搜索关键词（双向绑定） */
    value: {
      type: String,
      value: ''
    }
  },

  data: {
    inputVal: ''
  },

  observers: {
    'value'(val) {
      if (val !== this.data.inputVal) {
        this.setData({ inputVal: val })
      }
    }
  },

  methods: {
    onInput(e) {
      const val = e.detail.value
      this.setData({ inputVal: val })
      this.triggerEvent('input', { value: val })
    },

    onSearch() {
      const val = this.data.inputVal.trim()
      this.setData({ inputVal: val })
      this.triggerEvent('search', { value: val })
    },

    onClear() {
      this.setData({ inputVal: '' })
      this.triggerEvent('search', { value: '' })
      this.triggerEvent('clear')
    }
  }
})
