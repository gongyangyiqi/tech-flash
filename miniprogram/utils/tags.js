/**
 * 预设分类标签库
 * 用于文章打标、标签筛选、用户订阅
 */

/** 全量预设标签 */
const PRESET_TAGS = [
  '大模型',
  'AI 应用',
  '前端',
  '后端/架构',
  '工程效能',
  '开源项目',
  '安全',
  '其他'
]

/** 标签配色映射（用于徽章展示） */
const TAG_COLORS = {
  '大模型':     { bg: '#E8F4FD', text: '#007AFF' },
  'AI 应用':    { bg: '#F3E8FF', text: '#8B5CF6' },
  '前端':       { bg: '#ECFDF5', text: '#10B981' },
  '后端/架构':   { bg: '#FFF7ED', text: '#F59E0B' },
  '工程效能':    { bg: '#EFF6FF', text: '#3B82F6' },
  '开源项目':    { bg: '#F0FDF4', text: '#22C55E' },
  '安全':       { bg: '#FEF2F2', text: '#EF4444' },
  '其他':       { bg: '#F3F4F6', text: '#6B7280' }
}

/**
 * 获取标签配色，无匹配时返回「其他」色
 * @param {string} tag
 * @returns {{ bg: string, text: string }}
 */
function getTagColor(tag) {
  return TAG_COLORS[tag] || TAG_COLORS['其他']
}

module.exports = {
  PRESET_TAGS,
  TAG_COLORS,
  getTagColor
}
