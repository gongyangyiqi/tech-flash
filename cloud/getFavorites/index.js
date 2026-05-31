/**
 * 云函数 - getFavorites
 * 获取用户收藏列表，支持仅返回 ID 列表
 */

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { onlyIds } = event

  try {
    // 获取收藏记录
    const { data: collections } = await db.collection('collections')
      .where({ openid })
      .orderBy('create_time', 'desc')
      .limit(200)
      .get()

    // 仅返回 ID 列表
    if (onlyIds) {
      return {
        code: 0,
        data: collections.map(c => c.news_id)
      }
    }

    // 获取完整文章数据
    if (collections.length === 0) {
      return { code: 0, data: [] }
    }

    const newsIds = collections.map(c => c.news_id)
    const { data: newsList } = await db.collection('news')
      .where({ _id: _.in(newsIds) })
      .get()

    // 按收藏时间排序
    const idOrder = new Map(newsIds.map((id, i) => [id, i]))
    newsList.sort((a, b) => (idOrder.get(a._id) || 0) - (idOrder.get(b._id) || 0))

    return { code: 0, data: newsList }
  } catch (err) {
    console.error('[getFavorites]', err)
    return { code: -1, message: '获取收藏失败', data: [] }
  }
}
