/**
 * 云函数 - collectArticle
 * 收藏/取消收藏文章
 */

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { newsId, isCollect } = event

  if (!newsId) {
    return { code: -1, message: '缺少文章ID' }
  }

  try {
    if (isCollect) {
      // 收藏：检查是否已存在
      const existing = await db.collection('collections')
        .where({ openid, news_id: newsId })
        .limit(1)
        .get()

      if (existing.data.length > 0) {
        return { code: 0, message: '已收藏' }
      }

      // 写入收藏记录
      await db.collection('collections').add({
        data: {
          openid,
          news_id: newsId,
          create_time: new Date()
        }
      })
    } else {
      // 取消收藏：直接批量删除
      await db.collection('collections')
        .where({ openid, news_id: newsId })
        .remove()
    }

    return { code: 0 }
  } catch (err) {
    console.error('[collectArticle]', err)
    return { code: -1, message: '操作失败' }
  }
}
