/**
 * 云函数 - getDailyReport
 * 获取每日简报内容，支持历史列表查询
 */

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { action, date } = event

  try {
    // 获取历史简报列表（仅日期+前30字）
    if (action === 'list') {
      const { data } = await db.collection('daily_reports')
        .orderBy('date', 'desc')
        .limit(60)
        .get()
      return {
        code: 0,
        data: data.map(item => ({
          date: item.date,
          content: item.content
        }))
      }
    }

    // 获取指定日期简报（默认今日）
    const targetDate = date || new Date().toISOString().slice(0, 10)
    const { data } = await db.collection('daily_reports')
      .where({ date: targetDate })
      .limit(1)
      .get()

    if (data.length === 0) {
      return { code: 0, data: null }
    }
    return { code: 0, data: data[0] }
  } catch (err) {
    console.error('[getDailyReport]', err)
    return { code: -1, message: '查询简报失败' }
  }
}
