/**
 * 云函数 - updateSubscription
 * 更新/获取用户标签订阅状态
 */

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { action, tags } = event

  try {
    // 查询当前订阅
    const { data } = await db.collection('user_subscribe')
      .where({ openid })
      .limit(1)
      .get()

    if (action === 'get') {
      return { code: 0, data: data.length > 0 ? data[0].subscribe_tags : [] }
    }

    // 更新订阅标签
    if (!Array.isArray(tags)) {
      return { code: -1, message: 'tags 必须为数组' }
    }

    if (data.length > 0) {
      // 更新已有记录
      await db.collection('user_subscribe').doc(data[0]._id).update({
        data: {
          subscribe_tags: tags,
          update_time: new Date()
        }
      })
    } else {
      // 创建新记录
      await db.collection('user_subscribe').add({
        data: {
          openid,
          subscribe_tags: tags,
          update_time: new Date()
        }
      })
    }

    return { code: 0 }
  } catch (err) {
    console.error('[updateSubscription]', err)
    return { code: -1, message: '更新订阅失败' }
  }
}
