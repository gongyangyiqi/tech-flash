/**
 * 云函数 - pushNotification
 * 每日定时推送：匹配用户订阅标签与当日文章标签，下发订阅消息
 */

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

// 订阅消息模板 ID
const TEMPLATE_ID = 'lcYc8_OB7Rn-pjlVXrTas5Ow7w5CGa_g4ysPJ4E6SaE'

exports.main = async (event, context) => {
  const today = new Date().toISOString().slice(0, 10)

  try {
    // 1. 获取今日全部文章
    const { data: newsList } = await db.collection('news')
      .where({ publish_date: today })
      .get()

    if (newsList.length === 0) {
      return { code: 0, message: '今日无新内容', pushed: 0 }
    }

    // 2. 提取今日所有标签
    const todayTags = new Set()
    newsList.forEach(n => (n.tags || []).forEach(t => todayTags.add(t)))

    // 3. 获取全部订阅用户
    const { data: subscribers } = await db.collection('user_subscribe')
      .where({
        subscribe_tags: _.exists(true)
      })
      .limit(1000)
      .get()

    // 4. 标签匹配 & 推送
    let pushedCount = 0
    const failList = []      // 记录失败 openid
    const batchSize = 50     // 分批推送，避免超限

    for (let i = 0; i < subscribers.length; i += batchSize) {
      const batch = subscribers.slice(i, i + batchSize)

      await Promise.all(batch.map(async (user) => {
        const userTags = new Set(user.subscribe_tags || [])
        const matched = [...todayTags].filter(t => userTags.has(t))

        if (matched.length === 0) return

        try {
          await cloud.openapi.subscribeMessage.send({
            touser: user.openid,
            templateId: TEMPLATE_ID,
            page: 'pages/index/index',
            data: {
              thing1: { value: `今日 ${matched.join('、')} 领域技术速报已更新` },
              time2: { value: today }
            }
          })
          pushedCount++
        } catch (err) {
          failList.push({ openid: user.openid, errCode: err.errCode, errMsg: err.errMsg })
          console.warn(`[Push] 推送 ${user.openid} 失败`, err.errCode, err.errMsg)
        }
      }))
    }

    // 5. 记录推送日志（含失败明细）
    await db.collection('push_logs').add({
      data: {
        date: today,
        pushed_count: pushedCount,
        failed_count: failList.length,
        fail_list: failList.length > 0 ? failList.slice(0, 100) : [],
        total_subscribers: subscribers.length,
        create_time: new Date()
      }
    })

    return { code: 0, message: '推送完成', pushed: pushedCount }
  } catch (err) {
    console.error('[pushNotification]', err)
    return { code: -1, message: '推送失败' }
  }
}
