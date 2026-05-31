/**
 * 云函数 - getNewsList
 * 获取新闻列表，支持标签筛选、关键词搜索、历史查询、单条详情
 */

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

exports.main = async (event, context) => {
  const { newsId, tag, keyword, date, isHistory } = event

  try {
    // 单条详情查询
    if (newsId) {
      try {
        const res = await db.collection('news').doc(newsId).get()
        // doc().get() 返回 { data: {单个对象} }，不是数组
        return { code: 0, data: res.data || null }
      } catch (e) {
        console.warn('[getNewsList] doc查询失败, newsId:', newsId, e.message)
        return { code: -1, message: '文章不存在', data: null }
      }
    }

    // 构建查询条件
    const condition = {}

    // 日期筛选
    if (date) {
      condition.publish_date = date
    } else if (!isHistory) {
      // 默认查今日
      const today = new Date().toISOString().slice(0, 10)
      condition.publish_date = today
    }

    // 标签筛选（tags 是数组字段，直接用值匹配即可匹配数组元素）
    if (tag) {
      condition.tags = tag
    }

    let query = db.collection('news').where(condition)

    // 关键词搜索（正则模糊匹配）
    if (keyword && keyword.trim()) {
      const regex = db.RegExp({ regexp: keyword.trim(), options: 'i' })
      query = db.collection('news').where(_.and([
        condition,
        _.or([
          { title: regex },
          { summary: regex }
        ])
      ]))
    }

    const { data } = await query
      .orderBy('create_time', 'desc')
      .limit(100)
      .get()

    return { code: 0, data }
  } catch (err) {
    console.error('[getNewsList]', err)
    return { code: -1, message: '查询失败', data: [] }
  }
}
