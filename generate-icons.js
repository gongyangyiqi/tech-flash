/**
 * 生成 tabBar 占位图标（6张 81x81 PNG）
 * 使用纯 Node.js，无需额外依赖
 * 运行: node generate-icons.js
 */

const zlib = require('zlib')
const fs = require('fs')
const path = require('path')

const SIZE = 81
const OUT_DIR = path.join(__dirname, 'miniprogram', 'assets', 'icons')

// 颜色定义
const GRAY = { r: 156, g: 163, b: 175 }   // #9CA3AF - tabBar 未选中
const BLUE = { r: 0, g: 122, b: 255 }     // #007AFF - tabBar 选中
const TRANSPARENT = { r: 0, g: 0, b: 0, a: 0 }

/**
 * 创建 81x81 像素矩阵，默认透明
 */
function createCanvas() {
  const canvas = []
  for (let y = 0; y < SIZE; y++) {
    canvas[y] = []
    for (let x = 0; x < SIZE; x++) {
      canvas[y][x] = { ...TRANSPARENT }
    }
  }
  return canvas
}

/**
 * 设置像素颜色
 */
function setPixel(canvas, x, y, color) {
  if (x >= 0 && x < SIZE && y >= 0 && y < SIZE) {
    canvas[y][x] = { ...color, a: 255 }
  }
}

/**
 * 画水平线
 */
function drawHLine(canvas, x1, x2, y, color) {
  for (let x = x1; x <= x2; x++) setPixel(canvas, x, y, color)
}

/**
 * 画垂直线
 */
function drawVLine(canvas, x, y1, y2, color) {
  for (let y = y1; y <= y2; y++) setPixel(canvas, x, y, color)
}

/**
 * 画矩形
 */
function drawRect(canvas, x1, y1, x2, y2, color) {
  drawHLine(canvas, x1, x2, y1, color)
  drawHLine(canvas, x1, x2, y2, color)
  drawVLine(canvas, x1, y1, y2, color)
  drawVLine(canvas, x2, y1, y2, color)
}

/**
 * 画填充圆
 */
function drawFilledCircle(canvas, cx, cy, r, color) {
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      if (x * x + y * y <= r * r) {
        setPixel(canvas, cx + x, cy + y, color)
      }
    }
  }
}

/**
 * 画圆（空心）
 */
function drawCircle(canvas, cx, cy, r, color) {
  for (let angle = 0; angle < 360; angle += 0.5) {
    const rad = angle * Math.PI / 180
    const x = Math.round(cx + r * Math.cos(rad))
    const y = Math.round(cy + r * Math.sin(rad))
    setPixel(canvas, x, y, color)
  }
}

/**
 * 画斜线
 */
function drawLine(canvas, x1, y1, x2, y2, color) {
  const dx = Math.abs(x2 - x1)
  const dy = Math.abs(y2 - y1)
  const sx = x1 < x2 ? 1 : -1
  const sy = y1 < y2 ? 1 : -1
  let err = dx - dy
  let x = x1, y = y1

  while (true) {
    setPixel(canvas, x, y, color)
    if (x === x2 && y === y2) break
    const e2 = 2 * err
    if (e2 > -dy) { err -= dy; x += sx }
    if (e2 < dx) { err += dx; y += sy }
  }
}

// ======== 图标绘制 ========

/**
 * 首页图标：一个新闻/报纸形状
 */
function drawHomeIcon(color) {
  const canvas = createCanvas()
  // 报纸外形 - 矩形
  drawRect(canvas, 16, 12, 64, 68, color)
  // 标题线
  drawHLine(canvas, 22, 58, 22, color)
  drawHLine(canvas, 22, 58, 23, color)
  // 内容线 - 左列
  drawHLine(canvas, 22, 38, 30, color)
  drawHLine(canvas, 22, 38, 36, color)
  drawHLine(canvas, 22, 38, 42, color)
  drawHLine(canvas, 22, 38, 48, color)
  drawHLine(canvas, 22, 38, 54, color)
  drawHLine(canvas, 22, 38, 60, color)
  // 内容线 - 右列
  drawHLine(canvas, 44, 58, 30, color)
  drawHLine(canvas, 44, 58, 36, color)
  drawHLine(canvas, 44, 58, 42, color)
  drawHLine(canvas, 44, 58, 48, color)
  // 分隔线
  drawVLine(canvas, 41, 28, 62, color)
  return canvas
}

/**
 * 历史图标：时钟形状
 */
function drawHistoryIcon(color) {
  const canvas = createCanvas()
  const cx = 40, cy = 42, r = 24
  // 外圆
  drawCircle(canvas, cx, cy, r, color)
  drawCircle(canvas, cx, cy, r - 1, color) // 加粗
  // 时针 - 指向12点
  drawVLine(canvas, cx, cy - 14, cy, color)
  drawVLine(canvas, cx - 1, cy - 14, cy, color) // 加粗
  // 分针 - 指向3点
  drawHLine(canvas, cx, cx + 16, cy, color)
  drawHLine(canvas, cx, cx + 16, cy - 1, color) // 加粗
  // 中心点
  setPixel(canvas, cx, cy, color)
  setPixel(canvas, cx - 1, cy, color)
  setPixel(canvas, cx, cy - 1, color)
  setPixel(canvas, cx - 1, cy - 1, color)
  // 顶部小圆钮
  drawFilledCircle(canvas, cx, 14, 3, color)
  return canvas
}

/**
 * 收藏图标：星形/书签形状
 */
function drawFavIcon(color) {
  const canvas = createCanvas()
  // 书签形状
  drawVLine(canvas, 20, 10, 65, color) // 左边
  drawVLine(canvas, 21, 10, 65, color)
  drawVLine(canvas, 60, 10, 65, color) // 右边
  drawVLine(canvas, 59, 10, 65, color)
  drawHLine(canvas, 20, 60, 10, color) // 顶部
  drawHLine(canvas, 20, 60, 11, color)
  // 底部 V 形
  drawLine(canvas, 20, 65, 40, 55, color)
  drawLine(canvas, 60, 65, 40, 55, color)
  // 内部星形装饰
  const starCx = 40, starCy = 36, starR = 10
  for (let i = 0; i < 5; i++) {
    const angle = -90 + i * 72
    const rad = angle * Math.PI / 180
    const sx = Math.round(starCx + starR * Math.cos(rad))
    const sy = Math.round(starCy + starR * Math.sin(rad))
    drawFilledCircle(canvas, sx, sy, 2, color)
  }
  return canvas
}

// ======== PNG 编码 ========

function encodePNG(canvas) {
  // 构建 RGBA raw data (每行开头加 filter byte 0)
  const rawData = Buffer.alloc(SIZE * (1 + SIZE * 4))
  for (let y = 0; y < SIZE; y++) {
    rawData[y * (1 + SIZE * 4)] = 0 // filter: none
    for (let x = 0; x < SIZE; x++) {
      const px = canvas[y][x]
      const offset = y * (1 + SIZE * 4) + 1 + x * 4
      rawData[offset] = px.r || 0
      rawData[offset + 1] = px.g || 0
      rawData[offset + 2] = px.b || 0
      rawData[offset + 3] = px.a !== undefined ? px.a : 255
    }
  }

  const compressed = zlib.deflateSync(rawData)

  // PNG 文件结构
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

  // IHDR chunk
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(SIZE, 0)  // width
  ihdr.writeUInt32BE(SIZE, 4)  // height
  ihdr[8] = 8   // bit depth
  ihdr[9] = 6   // color type: RGBA
  ihdr[10] = 0  // compression
  ihdr[11] = 0  // filter
  ihdr[12] = 0  // interlace

  const ihdrChunk = makeChunk('IHDR', ihdr)
  const idatChunk = makeChunk('IDAT', compressed)
  const iendChunk = makeChunk('IEND', Buffer.alloc(0))

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk])
}

function makeChunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length, 0)
  const typeBuffer = Buffer.from(type, 'ascii')
  const crcData = Buffer.concat([typeBuffer, data])
  const crc = crc32(crcData)
  const crcBuffer = Buffer.alloc(4)
  crcBuffer.writeUInt32BE(crc >>> 0, 0)
  return Buffer.concat([length, typeBuffer, data, crcBuffer])
}

function crc32(buf) {
  let crc = 0xFFFFFFFF
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i]
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0)
    }
  }
  return crc ^ 0xFFFFFFFF
}

// ======== 主逻辑 ========

function main() {
  if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true })
  }

  const icons = [
    { name: 'tab-home', draw: drawHomeIcon },
    { name: 'tab-history', draw: drawHistoryIcon },
    { name: 'tab-fav', draw: drawFavIcon }
  ]

  icons.forEach(({ name, draw }) => {
    // 未选中（灰色）
    const grayCanvas = draw(GRAY)
    const grayPng = encodePNG(grayCanvas)
    const grayPath = path.join(OUT_DIR, `${name}.png`)
    fs.writeFileSync(grayPath, grayPng)
    console.log(`✓ ${name}.png (${grayPng.length} bytes)`)

    // 选中（蓝色）
    const blueCanvas = draw(BLUE)
    const bluePng = encodePNG(blueCanvas)
    const bluePath = path.join(OUT_DIR, `${name}-active.png`)
    fs.writeFileSync(bluePath, bluePng)
    console.log(`✓ ${name}-active.png (${bluePng.length} bytes)`)
  })

  console.log(`\n全部 6 张图标已生成到: ${OUT_DIR}`)
}

main()
