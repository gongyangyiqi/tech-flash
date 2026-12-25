const assert = require('node:assert/strict')
const { test } = require('node:test')

const pagePath = require.resolve('../miniprogram/pages/subscribe/subscribe')

const cases = [
  {
    name: 'clears stale subscriptions after a successful empty response',
    result: { code: 0, data: [] },
    expected: []
  },
  {
    name: 'replaces stale subscriptions with the current cloud tags',
    result: { code: 0, data: ['后端/架构'] },
    expected: ['后端/架构']
  },
  {
    name: 'preserves cached subscriptions when the cloud request fails',
    result: { code: -1, message: '查询失败' },
    expected: ['前端']
  }
]

for (const { name, result, expected } of cases) {
  test(name, async (t) => {
    const cache = { subscribedTags: ['前端'] }
    const app = { globalData: { subscribedTags: ['前端'] } }
    let page
    let cloudRequest

    t.mock.method(console, 'warn', () => {})
    global.getApp = () => app
    global.Page = (definition) => {
      page = {
        ...definition,
        setData(data) {
          Object.assign(this.data, data)
        }
      }
    }
    global.wx = {
      getStorageSync: (key) => cache[key],
      setStorageSync: (key, value) => { cache[key] = value },
      showToast() {},
      cloud: {
        async callFunction(request) {
          cloudRequest = request
          return { result }
        }
      }
    }
    t.after(() => {
      delete global.getApp
      delete global.Page
      delete global.wx
      delete require.cache[pagePath]
    })

    require(pagePath)
    page._initTagList()
    await page._syncFromCloud()

    assert.deepEqual(cloudRequest, { name: 'updateSubscription', data: { action: 'get' } })
    assert.deepEqual(cache.subscribedTags, expected)
    assert.deepEqual(app.globalData.subscribedTags, expected)
    assert.deepEqual(page.data.tagList.filter(({ subscribed }) => subscribed).map(({ tag }) => tag), expected)
  })
}
