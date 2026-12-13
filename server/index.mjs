// 轻量本地后端：提供医院查询、挂号、登录等业务接口。
// 启动：node server/index.mjs（npm run dev 时由 vite 插件自动拉起）
import { createServer } from 'node:http'
import { randomUUID } from 'node:crypto'
import { networkInterfaces } from 'node:os'
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import QRCode from 'qrcode'
import { hospitals, levelDict, regionDict, departments } from './data.mjs'
import {
  bookingScheduleRule,
  scheduleList,
  scheduleById,
  seedPatients,
  findPatients,
  submitOrder,
  findOrder,
  cancelOrder,
  createNative,
  confirmPay,
  queryPayStatus,
  orderPageList,
  orderStatusList,
  getUserAuth,
  saveUserAuth,
  savePatient,
  updatePatient,
  removePatient
} from './booking.mjs'

const PORT = 3333

const send = (res, data) => {
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify({ code: 200, message: '成功', ok: true, data }))
}

const sendFail = (res, message) => {
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify({ code: 201, message, ok: false }))
}

const html = (res, markup) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
  res.end(markup)
}

const readBody = (req) =>
  new Promise((resolve) => {
    let raw = ''
    req.on('data', (c) => (raw += c))
    req.on('end', () => {
      try {
        resolve(JSON.parse(raw || '{}'))
      } catch {
        resolve({})
      }
    })
  })

// 解析 el-upload 的 multipart 表单，取出第一个文件
const parseUpload = (req) =>
  new Promise((resolve) => {
    const chunks = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => {
      const buf = Buffer.concat(chunks)
      const m = /boundary=(.+)$/.exec(req.headers['content-type'] || '')
      if (!m) return resolve(null)
      const boundary = Buffer.from(`--${m[1]}`)
      let start = buf.indexOf(boundary)
      if (start === -1) return resolve(null)
      start += boundary.length
      while (start < buf.length) {
        const next = buf.indexOf(boundary, start)
        if (next === -1) break
        const part = buf.slice(start, next)
        const sep = part.indexOf('\r\n\r\n')
        const fm = /filename="([^"]*)"/.exec(part.slice(0, sep).toString())
        if (sep !== -1 && fm && fm[1]) {
          return resolve({ filename: fm[1], data: part.slice(sep + 4, part.length - 2) })
        }
        start = next + boundary.length
      }
      resolve(null)
    })
  })

// 本机局域网 IP：手机与电脑同一 WiFi 时，扫码才能访问到
const lanIP = () => {
  for (const list of Object.values(networkInterfaces())) {
    for (const item of list ?? []) {
      if (item.family === 'IPv4' && !item.internal) return item.address
    }
  }
  return '127.0.0.1'
}

// 验证码存储：phone -> { code, expires }
const smsStore = new Map()
// 微信扫码票据：state -> { status, code, expires }
const wxTickets = new Map()

// 登录用户存档：token -> { token, name, phone }，落盘防止重启后老登录态失效
const usersByToken = new Map()
try {
  for (const u of JSON.parse(readFileSync('server/users.json', 'utf8'))) {
    usersByToken.set(u.token, u)
  }
} catch {
  // 首次启动无存档
}

const makeUser = (name, phone) => {
  const user = { token: randomUUID(), name, phone }
  usersByToken.set(user.token, user)
  writeFileSync(
    'server/users.json',
    JSON.stringify([...usersByToken.values()])
  )
  return user
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`)
  const path = decodeURIComponent(url.pathname)

  // 分页查询医院列表，支持等级 / 地区筛选
  const pageMatch = path.match(/^\/hosp\/hospital\/(\d+)\/(\d+)$/)
  if (pageMatch) {
    const page = Number(pageMatch[1])
    const limit = Number(pageMatch[2])
    const hostype = url.searchParams.get('hostype') || ''
    const districtCode = url.searchParams.get('districtCode') || ''
    const filtered = hospitals.filter(
      (h) =>
        (!hostype || h.hostype === hostype) &&
        (!districtCode || h.districtCode === districtCode)
    )
    const start = (page - 1) * limit
    return send(res, {
      content: filtered.slice(start, start + limit),
      totalElements: filtered.length,
      totalPages: Math.ceil(filtered.length / limit),
      size: limit,
      number: page - 1
    })
  }

  // 字典数据（医院等级 / 地区）
  const dictMatch = path.match(/^\/cmn\/dict\/findByDictCode\/(\w+)$/)
  if (dictMatch) {
    const dicts = {
      Hostype: levelDict,
      Beijing: regionDict,
      // 证件类型字典
      CertificatesType: [
        { value: '10', name: '身份证' },
        { value: '20', name: '护照' },
        { value: '30', name: '军官证' }
      ]
    }
    return send(res, dicts[dictMatch[1]] ?? [])
  }

  // 关键字搜索医院
  const searchMatch = path.match(/^\/hosp\/hospital\/findByHosname\/(.+)$/)
  if (searchMatch) {
    const keyword = searchMatch[1]
    return send(res, hospitals.filter((h) => h.hosname.includes(keyword)))
  }

  // 医院详情（医院信息 + 挂号规则 + 科室树）
  const detailMatch = path.match(/^\/hosp\/hospital\/hospDetail\/(.+)$/)
  if (detailMatch) {
    const target = hospitals.find((h) => h.hoscode === detailMatch[1]) ?? hospitals[0]
    return send(res, {
      hospital: target,
      bookingRule: JSON.parse(target.bookingRule),
      department: departments
    })
  }

  // 获取手机验证码：没有真实短信服务，直接把验证码返回
  const smsMatch = path.match(/^\/sms\/send\/(\d{11})$/)
  if (smsMatch) {
    const code = String(Math.floor(100000 + Math.random() * 900000))
    smsStore.set(smsMatch[1], { code, expires: Date.now() + 5 * 60 * 1000 })
    return send(res, code)
  }

  // 手机号 + 验证码登录
  if (path === '/user/login' && req.method === 'POST') {
    const { phone, code } = await readBody(req)
    const record = smsStore.get(phone)
    if (!record || record.expires < Date.now()) {
      return sendFail(res, '验证码已过期，请重新获取')
    }
    if (record.code !== code) {
      return sendFail(res, '验证码不正确')
    }
    smsStore.delete(phone)
    const user = makeUser(`用户${phone.slice(-4)}`, phone)
    seedPatients(user.token)
    return send(res, user)
  }

  // 可预约日期
  const ruleMatch = path.match(
    /^\/hosp\/hospital\/auth\/getBookingScheduleRule\/(\d+)\/(\d+)\/([^/]+)\/([^/]+)$/
  )
  if (ruleMatch) {
    return send(
      res,
      bookingScheduleRule(
        Number(ruleMatch[1]),
        Number(ruleMatch[2]),
        ruleMatch[3],
        ruleMatch[4]
      )
    )
  }

  // 某日上下午号源
  const listMatch = path.match(
    /^\/hosp\/hospital\/auth\/findScheduleList\/([^/]+)\/([^/]+)\/([^/]+)$/
  )
  if (listMatch) {
    return send(res, scheduleList(listMatch[1], listMatch[2], listMatch[3]))
  }

  // 单个号源详情
  const scheduleMatch = path.match(/^\/hosp\/hospital\/getSchedule\/(.+)$/)
  if (scheduleMatch) {
    const item = scheduleById(scheduleMatch[1])
    return item ? send(res, item) : sendFail(res, '号源不存在')
  }

  // 当前账号下就诊人
  if (path === '/user/patient/auth/findAll') {
    return send(res, findPatients(req.headers.token || ''))
  }

  // 添加就诊人
  if (path === '/user/patient/auth/save' && req.method === 'POST') {
    const patient = await readBody(req)
    return send(res, savePatient(req.headers.token || '', patient))
  }

  // 更新就诊人
  if (path === '/user/patient/auth/update' && req.method === 'POST') {
    const patient = await readBody(req)
    return send(res, updatePatient(req.headers.token || '', patient))
  }

  // 删除就诊人
  const removeMatch = path.match(/^\/user\/patient\/auth\/remove\/(\w+)$/)
  if (removeMatch) {
    return send(res, removePatient(req.headers.token || '', removeMatch[1]))
  }

  // 确定挂号
  const orderMatch = path.match(
    /^\/order\/orderInfo\/auth\/submitOrder\/([^/]+)\/([^/]+)\/([^/]+)$/
  )
  if (orderMatch && req.method === 'POST') {
    const result = submitOrder(
      req.headers.token || '',
      orderMatch[1],
      orderMatch[2],
      orderMatch[3]
    )
    return result.error ? sendFail(res, result.error) : send(res, result.id)
  }

  // 订单详情数据
  const infoMatch = path.match(/^\/order\/orderInfo\/auth\/getOrderInfo\/(.+)$/)
  if (infoMatch) {
    const order = findOrder(infoMatch[1])
    return order ? send(res, order) : sendFail(res, '订单不存在')
  }

  // 取消预约
  const cancelMatch = path.match(/^\/order\/orderInfo\/auth\/cancelOrder\/(.+)$/)
  if (cancelMatch) {
    const result = cancelOrder(cancelMatch[1])
    return result.error ? sendFail(res, result.error) : send(res, true)
  }

  // 微信支付：生成支付二维码链接
  const nativeMatch = path.match(/^\/order\/weixin\/createNative\/(.+)$/)
  if (nativeMatch) {
    const result = createNative(nativeMatch[1], `http://${lanIP()}:${PORT}`)
    return result.error ? sendFail(res, result.error) : send(res, result)
  }

  // 轮询支付结果
  const payStatusMatch = path.match(/^\/order\/weixin\/queryPayStatus\/(.+)$/)
  if (payStatusMatch) {
    return send(res, queryPayStatus(payStatusMatch[1]))
  }

  // 手机扫码打开的付款确认页（本地模拟微信收银台）
  if (path === '/wxpay/scan') {
    const order = findOrder(url.searchParams.get('orderId') || '')
    if (!order) return html(res, '<p>订单不存在</p>')
    return html(
      res,
      `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>微信支付</title></head>
<body style="font-family:sans-serif;background:#f5f5f5;margin:0;padding:30px 15px;text-align:center">
<div style="max-width:360px;margin:0 auto;background:#fff;border:1px solid #ddd;padding:25px 20px">
<h2 style="font-size:18px;margin:0 0 20px">微信支付</h2>
<p style="color:#666;font-size:14px">${order.hosname} · ${order.depname}</p>
<p style="font-size:30px;font-weight:bold;margin:15px 0">￥${order.amount}</p>
<p style="color:#999;font-size:12px">挂号单号：${order.outTradeNo}</p>
<form method="POST" action="/wxpay/confirm">
<input type="hidden" name="orderId" value="${order.id}">
<button style="width:100%;padding:12px;background:#07c160;color:#fff;border:none;font-size:16px;cursor:pointer">确认支付</button>
</form>
</div></body></html>`
    )
  }

  if (path === '/wxpay/confirm' && req.method === 'POST') {
    let raw = ''
    req.on('data', (c) => (raw += c))
    req.on('end', () => {
      const orderId = new URLSearchParams(raw).get('orderId') || ''
      const result = confirmPay(orderId)
      html(
        res,
        `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="font-family:sans-serif;text-align:center;padding-top:80px">
<p style="font-size:20px;color:${result.error ? '#f00' : '#07c160'}">${result.error ?? '支付成功'}</p>
<p style="color:#999;font-size:13px">可关闭本页面，电脑端会自动更新订单状态</p>
</body></html>`
      )
    })
    return
  }

  // 当前登录用户信息 + 实名认证状态
  if (path === '/user/auth/getUserInfo') {
    const token = req.headers.token || ''
    const user = usersByToken.get(token)
    if (!user) return sendFail(res, '未登录')
    const auth = getUserAuth(token)
    return send(res, {
      name: user.name,
      phone: user.phone,
      authStatus: auth ? 1 : 0,
      certificatesType: auth?.certificatesType ?? '',
      certificatesNo: auth?.certificatesNo ?? '',
      certificatesUrl: auth?.certificatesUrl ?? ''
    })
  }

  // 提交实名认证
  if (path === '/user/auth/userAuah' && req.method === 'POST') {
    const token = req.headers.token || ''
    if (!usersByToken.has(token)) return sendFail(res, '未登录')
    const info = await readBody(req)
    saveUserAuth(token, info)
    return send(res, true)
  }

  // 修改昵称
  if (path === '/user/auth/updateUser' && req.method === 'POST') {
    const token = req.headers.token || ''
    const user = usersByToken.get(token)
    if (!user) return sendFail(res, '未登录')
    const { name } = await readBody(req)
    if (!name || !name.trim()) return sendFail(res, '昵称不能为空')
    user.name = name.trim().slice(0, 20)
    writeFileSync(
      'server/users.json',
      JSON.stringify([...usersByToken.values()])
    )
    return send(res, true)
  }

  // 意见反馈：追加到本机存档
  if (path === '/user/feedback/save' && req.method === 'POST') {
    const token = req.headers.token || ''
    if (!usersByToken.has(token)) return sendFail(res, '未登录')
    const { content, contact } = await readBody(req)
    if (!content || content.trim().length < 5) {
      return sendFail(res, '反馈内容至少5个字')
    }
    let list = []
    try {
      list = JSON.parse(readFileSync('server/feedback.json', 'utf8'))
    } catch {
      // 首次提交无存档
    }
    list.push({
      token,
      content: content.trim(),
      contact: contact || '',
      time: new Date().toLocaleString('zh-CN')
    })
    writeFileSync('server/feedback.json', JSON.stringify(list))
    return send(res, true)
  }

  // 证件图片上传（存本机 server/uploads）
  if (path === '/oss/file/fileUpload' && req.method === 'POST') {
    const file = await parseUpload(req)
    if (!file) return sendFail(res, '未收到文件')
    mkdirSync('server/uploads', { recursive: true })
    const safe = `${Date.now()}-${file.filename.replace(/[^\w.\-]/g, '_')}`
    writeFileSync(`server/uploads/${safe}`, file.data)
    return send(res, `http://localhost:${PORT}/uploads/${safe}`)
  }

  if (path.startsWith('/uploads/')) {
    const name = path.slice('/uploads/'.length).replace(/[^\w.\-]/g, '')
    const file = `server/uploads/${name}`
    if (!existsSync(file)) {
      res.writeHead(404)
      return res.end('not found')
    }
    const ext = name.split('.').pop().toLowerCase()
    const types = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp' }
    res.writeHead(200, { 'Content-Type': types[ext] ?? 'application/octet-stream' })
    return res.end(readFileSync(file))
  }

  // 订单状态字典
  if (path === '/order/orderInfo/auth/getStatusList') {
    return send(res, orderStatusList)
  }

  // 挂号订单分页列表
  const orderPageMatch = path.match(/^\/order\/orderInfo\/auth\/(\d+)\/(\d+)$/)
  if (orderPageMatch) {
    return send(
      res,
      orderPageList(
        req.headers.token || '',
        Number(orderPageMatch[1]),
        Number(orderPageMatch[2]),
        url.searchParams.get('patientId') || '',
        url.searchParams.get('orderStatus') ?? '',
        url.searchParams.get('hoscode') || ''
      )
    )
  }

  // 微信扫码登录：获取登录参数
  if (path === '/user/wxLogin/getLoginParam') {
    const state = randomUUID().replace(/-/g, '').slice(0, 16)
    wxTickets.set(state, {
      status: 'pending',
      code: '',
      expires: Date.now() + 5 * 60 * 1000
    })
    return send(res, {
      appid: 'wxLocalDemoAppID',
      scope: 'snsapi_login',
      redirectUri: url.searchParams.get('wxRedirectUri') || '',
      state
    })
  }

  // 二维码页面：嵌在 login 组件的 iframe 里（替代微信官方 WxLogin 二维码）
  if (path === '/user/wxLogin/qrPage') {
    const state = url.searchParams.get('state') || ''
    const ticket = wxTickets.get(state)
    if (!ticket) return html(res, '<p>二维码已失效，请关闭后重试</p>')
    const scanUrl = `http://${lanIP()}:${PORT}/wx/scan?state=${state}`
    const qrSvg = await QRCode.toString(scanUrl, {
      type: 'svg',
      margin: 1,
      width: 170
    })
    return html(
      res,
      `<!doctype html><html><head><meta charset="utf-8"><style>
        body{margin:0;padding:10px;text-align:center;font-family:"Microsoft Yahei",sans-serif;background:#fff}
        p{font-size:12px;color:#666;line-height:1.6;margin:8px 0}
        a{color:#409eff;font-size:12px}
        .qr{width:170px;height:170px;margin:0 auto;border:1px solid #ddd}
      </style></head><body>
        <p>微信扫描二维码登录</p>
        <div class="qr">${qrSvg}</div>
        <p>手机与电脑需连接同一WiFi<br>扫码后在手机上点击“确认登录”</p>
        <p><a href="/wx/scan?state=${state}" target="_blank">没有手机？点这里模拟扫码</a></p>
        <script>
          const timer = setInterval(async () => {
            const r = await fetch('scanStatus?state=${state}')
            const j = await r.json()
            if (j.data && j.data.status === 'confirmed') {
              clearInterval(timer)
              location.replace('callback?code=' + j.data.code + '&state=${state}')
            }
          }, 1500)
        </script>
      </body></html>`
    )
  }

  // 二维码页面轮询扫码状态
  if (path === '/user/wxLogin/scanStatus') {
    const ticket = wxTickets.get(url.searchParams.get('state') || '')
    if (!ticket || ticket.expires < Date.now()) {
      return send(res, { status: 'expired' })
    }
    return send(res, { status: ticket.status, code: ticket.code })
  }

  // 手机扫码后打开的确认页
  if (path === '/wx/scan') {
    const state = url.searchParams.get('state') || ''
    const ticket = wxTickets.get(state)
    const tip =
      !ticket || ticket.expires < Date.now()
        ? '二维码已失效，请在电脑上重新打开登录框'
        : ticket.status === 'confirmed'
          ? '已确认，请返回电脑查看'
          : ''
    return html(
      res,
      `<!doctype html><html><head><meta charset="utf-8">
      <meta name="viewport" content="width=device-width,initial-scale=1">
      <style>
        body{margin:0;padding:40px 20px;text-align:center;font-family:"Microsoft Yahei",sans-serif}
        h3{font-size:18px}
        button{margin-top:20px;padding:12px 40px;font-size:16px;background:#00b050;color:#fff;border:0}
        p{color:#666;font-size:14px}
      </style></head><body>
        <h3>尚医通登录确认</h3>
        ${
          tip
            ? `<p>${tip}</p>`
            : `<p>确认在电脑端登录尚医通？</p>
               <button onclick="confirmLogin(this)">确认登录</button>`
        }
        <script>
          async function confirmLogin(btn) {
            btn.disabled = true
            const r = await fetch('/wx/confirm?state=${state}', { method: 'POST' })
            const j = await r.json()
            document.body.innerHTML = '<h3>' + (j.code === 200 ? '已确认，请返回电脑查看' : j.message) + '</h3>'
          }
        </script>
      </body></html>`
    )
  }

  // 手机端点击确认
  if (path === '/wx/confirm' && req.method === 'POST') {
    const ticket = wxTickets.get(url.searchParams.get('state') || '')
    if (!ticket || ticket.expires < Date.now()) {
      return sendFail(res, '二维码已失效')
    }
    ticket.status = 'confirmed'
    ticket.code = randomUUID().replace(/-/g, '').slice(0, 12)
    return send(res, null)
  }

  // 扫码确认后的回调：二维码页面轮询到确认后跳转到这里。
  // 返回的页面与主页面同源，把 token 写进 localStorage，主页面轮询发现即登录成功
  if (path === '/user/wxLogin/callback') {
    const state = url.searchParams.get('state') || ''
    const code = url.searchParams.get('code') || ''
    const ticket = wxTickets.get(state)
    if (!ticket || ticket.status !== 'confirmed' || ticket.code !== code) {
      return html(res, '<p>登录凭证无效，请重新扫码</p>')
    }
    wxTickets.delete(state)
    const user = makeUser(`微信用户${code.slice(0, 4)}`, '')
    seedPatients(user.token)
    return html(
      res,
      `<!doctype html><html><head><meta charset="utf-8"><style>
        body{margin:0;padding:60px 20px;text-align:center;font-family:"Microsoft Yahei",sans-serif}
        p{color:#00b050;font-size:16px}
      </style></head><body>
        <p>登录成功，请返回电脑查看</p>
        <script>
          localStorage.setItem('TOKEN', ${JSON.stringify(user.token)});
          localStorage.setItem('USER', ${JSON.stringify(JSON.stringify(user))});
        </script>
      </body></html>`
    )
  }

  res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' })
  res.end(JSON.stringify({ code: 404, message: `接口不存在：${path}`, ok: false }))
})

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`[api] 端口 ${PORT} 已有服务在运行，直接复用`)
    process.exit(0)
  }
  console.error('[api] 服务启动失败：', err)
  process.exit(1)
})

server.listen(PORT, () => {
  console.log(`[api] 本地后端已启动：http://localhost:${PORT}`)
})