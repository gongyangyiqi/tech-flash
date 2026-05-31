/**
 * 本地 Storage 缓存封装
 * 用于缓存 openid、收藏状态、订阅状态，减少重复云请求
 */

const KEYS = {
  OPENID: 'openid',
  FAVORITE_IDS: 'favoriteIds',
  SUBSCRIBED_TAGS: 'subscribedTags',
  LAST_FETCH_TIME: 'lastFetchTime'
}

/**
 * 保存 openid
 * @param {string} openid
 */
function setOpenId(openid) {
  wx.setStorageSync(KEYS.OPENID, openid)
}

/** @returns {string} */
function getOpenId() {
  return wx.getStorageSync(KEYS.OPENID) || ''
}

/**
 * 保存收藏文章 ID 数组
 * @param {string[]} ids
 */
function setFavoriteIds(ids) {
  wx.setStorageSync(KEYS.FAVORITE_IDS, ids)
  const app = getApp()
  if (app) app.globalData.favoriteIds = ids
}

/** @returns {string[]} */
function getFavoriteIds() {
  return wx.getStorageSync(KEYS.FAVORITE_IDS) || []
}

/**
 * 判断某篇文章是否已收藏（本地）
 * @param {string} newsId
 * @returns {boolean}
 */
function isFavorited(newsId) {
  return getFavoriteIds().includes(newsId)
}

/**
 * 本地切换收藏状态
 * @param {string} newsId
 * @returns {boolean} 切换后的新状态
 */
function toggleFavoriteLocal(newsId) {
  const ids = getFavoriteIds()
  const idx = ids.indexOf(newsId)
  if (idx === -1) {
    ids.push(newsId)
  } else {
    ids.splice(idx, 1)
  }
  setFavoriteIds(ids)
  return idx === -1
}

/**
 * 保存订阅标签数组
 * @param {string[]} tags
 */
function setSubscribedTags(tags) {
  wx.setStorageSync(KEYS.SUBSCRIBED_TAGS, tags)
  const app = getApp()
  if (app) app.globalData.subscribedTags = tags
}

/** @returns {string[]} */
function getSubscribedTags() {
  return wx.getStorageSync(KEYS.SUBSCRIBED_TAGS) || []
}

/**
 * 记录最后一次拉取云端数据的时间
 */
function setLastFetchTime(time = Date.now()) {
  wx.setStorageSync(KEYS.LAST_FETCH_TIME, time)
}

/** @returns {number} 时间戳 */
function getLastFetchTime() {
  return wx.getStorageSync(KEYS.LAST_FETCH_TIME) || 0
}

module.exports = {
  setOpenId,
  getOpenId,
  setFavoriteIds,
  getFavoriteIds,
  isFavorited,
  toggleFavoriteLocal,
  setSubscribedTags,
  getSubscribedTags,
  setLastFetchTime,
  getLastFetchTime
}
