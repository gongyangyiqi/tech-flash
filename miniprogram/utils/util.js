/**
 * 通用工具函数
 */

/**
 * 格式化日期为 YYYY-MM-DD
 * @param {Date} date
 * @returns {string}
 */
function formatDate(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/**
 * 格式化日期为中文展示：YYYY年M月D日
 * @param {Date|string} date
 * @returns {string}
 */
function formatDateCN(date = new Date()) {
  if (typeof date === 'string') {
    // 避免 new Date('YYYY-MM-DD') 的时区偏移，手动解析
    const parts = date.split('-')
    const y = parseInt(parts[0], 10)
    const m = parseInt(parts[1], 10)
    const d = parseInt(parts[2], 10)
    if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
      return `${y}年${m}月${d}日`
    }
  }
  const y = date.getFullYear()
  const m = date.getMonth() + 1
  const d = date.getDate()
  return `${y}年${m}月${d}日`
}

/**
 * 获取今日日期字符串 YYYY-MM-DD
 * @returns {string}
 */
function getToday() {
  return formatDate(new Date())
}

/**
 * 截断字符串并加省略号
 * @param {string} str
 * @param {number} max 最大字符数
 * @returns {string}
 */
function truncate(str = '', max = 30) {
  if (str.length <= max) return str
  return str.slice(0, max) + '...'
}

/**
 * 显示轻提示（Toast）
 * @param {string} title 提示文字
 * @param {'success'|'none'} icon
 */
function showToast(title, icon = 'none') {
  wx.showToast({ title, icon, duration: 1500 })
}

/**
 * 显示加载中
 * @param {string} title
 */
function showLoading(title = '加载中...') {
  wx.showLoading({ title, mask: true })
}

/** 隐藏加载 */
function hideLoading() {
  wx.hideLoading()
}

/**
 * 复制文本到剪贴板
 * @param {string} text
 */
function copyToClipboard(text) {
  wx.setClipboardData({
    data: text,
    success() {
      showToast('已复制')
    }
  })
}

module.exports = {
  formatDate,
  formatDateCN,
  getToday,
  truncate,
  showToast,
  showLoading,
  hideLoading,
  copyToClipboard
}
