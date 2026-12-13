// 预约挂号业务数据：排班日期、上下午号源、就诊人、订单
import { hospitals, departments } from './data.mjs'

// 简单种子随机：同一家医院同一个科室每次生成的号源一致
const seedOf = (text) => {
  let h = 2166136261
  for (const ch of text) {
    h ^= ch.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
const rng = (seed) => {
  let s = seed
  return () => {
    s |= 0
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
const fmt = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const findHospital = (hoscode) => hospitals.find((h) => h.hoscode === hoscode)
const findDep = (depcode) => {
  for (const big of departments) {
    const child = big.children?.find((c) => c.depcode === depcode)
    if (child) return { bigname: big.depname, depname: child.depname }
  }
  return { bigname: '其他科室', depname: '普通门诊' }
}

const DOCTORS = ['张伟', '王芳', '李强', '赵敏', '刘洋', '陈静', '杨帆', '周婷']
const TITLES = [
  { title: '主任医师', amount: 100 },
  { title: '副主任医师', amount: 60 },
  { title: '主治医师', amount: 50 }
]

// 号源被预约后的扣减记录：scheduleId -> 已约数量
const booked = new Map()

const buildDaySchedules = (hoscode, depcode, workDate, dayIndex) => {
  if (dayIndex === 4) return [] // 该日无号
  const { depname } = findDep(depcode)
  const rand = rng(seedOf(`${hoscode}${depcode}${workDate}`))
  const list = []
  for (let i = 0; i < 4; i++) {
    const workTime = i < 2 ? 0 : 1
    const t = TITLES[Math.floor(rand() * TITLES.length)]
    const id = `${hoscode}-${depcode}-${workDate}-${i}`
    let availableNumber = Math.floor(rand() * 15) + 1
    if (dayIndex === 2) availableNumber = 0 // 该日约满
    availableNumber -= booked.get(id) ?? 0
    list.push({
      id,
      hoscode,
      depcode,
      workDate,
      workTime,
      docname: DOCTORS[Math.floor(rand() * DOCTORS.length)],
      title: t.title,
      amount: t.amount,
      skill: `擅长${depname}常见病、多发病的诊断与治疗，从事临床工作多年。`,
      availableNumber: Math.max(availableNumber, 0),
      param: {
        dayOfWeek: WEEK[new Date(workDate).getDay()],
        hosname: findHospital(hoscode)?.hosname ?? '',
        depname
      }
    })
  }
  return list
}

// 可预约日期列表（分页）
export const bookingScheduleRule = (page, limit, hoscode, depcode) => {
  const hospital = findHospital(hoscode)
  const cycle = hospital ? JSON.parse(hospital.bookingRule).cycle : 10
  const { bigname, depname } = findDep(depcode)
  const all = []
  const today = new Date()
  for (let i = 0; i < cycle; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i)
    const workDate = fmt(d)
    const schedules = buildDaySchedules(hoscode, depcode, workDate, i)
    const sum = schedules.reduce((s, x) => s + x.availableNumber, 0)
    all.push({
      workDate,
      workDateMd: workDate.slice(5),
      dayOfWeek: WEEK[d.getDay()],
      availableNumber: i === 4 ? -1 : sum,
      status: i < 7 ? 0 : i < 9 ? 1 : -1
    })
  }
  const slice = all.slice((page - 1) * limit, page * limit)
  return {
    baseMap: {
      hosname: hospital?.hosname ?? '',
      bigname,
      depname,
      workDateString: `${slice[0]?.workDate ?? ''} 至 ${slice[slice.length - 1]?.workDate ?? ''}`,
      releaseTime: hospital ? JSON.parse(hospital.bookingRule).releaseTime : '08:30'
    },
    bookingScheduleList: slice,
    total: all.length
  }
}

export const scheduleList = (hoscode, depcode, workDate) => {
  const today = new Date()
  for (let i = 0; i < 10; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i)
    if (fmt(d) === workDate) return buildDaySchedules(hoscode, depcode, workDate, i)
  }
  return []
}

export const scheduleById = (id) => {
  const parts = id.split('-')
  const [hoscode, depcode] = parts
  const workDate = parts.slice(2, 5).join('-')
  return scheduleList(hoscode, depcode, workDate).find((s) => s.id === id)
}

// 就诊人：登录时按 token  seeded 一份
const patientsByToken = new Map()
export const seedPatients = (token) => {
  if (patientsByToken.has(token)) return
  patientsByToken.set(token, [
    {
      id: '1',
      name: '张三',
      certificatesType: '10',
      certificatesNo: '110101199001011234',
      sex: 1,
      birthdate: '1990-01-01',
      phone: '13800138000',
      isMarry: 1,
      isInsure: 1,
      param: {
        certificatesTypeString: '身份证',
        provinceString: '北京市',
        cityString: '市辖区',
        districtString: '东城区',
        fullAddress: '北京市东城区帅府园一号'
      }
    },
    {
      id: '2',
      name: '李四',
      certificatesType: '10',
      certificatesNo: '110101199203052345',
      sex: 0,
      birthdate: '1992-03-05',
      phone: '13900139000',
      isMarry: 0,
      isInsure: 0,
      param: {
        certificatesTypeString: '身份证',
        provinceString: '北京市',
        cityString: '市辖区',
        districtString: '海淀区',
        fullAddress: '北京市海淀区颐和园路5号'
      }
    },
    {
      id: '3',
      name: '张小明',
      certificatesType: '10',
      certificatesNo: '110101201506013456',
      sex: 1,
      birthdate: '2015-06-01',
      phone: '13800138000',
      isMarry: 0,
      isInsure: 1,
      param: {
        certificatesTypeString: '身份证',
        provinceString: '北京市',
        cityString: '市辖区',
        districtString: '东城区',
        fullAddress: '北京市东城区帅府园一号'
      }
    }
  ])
}
export const findPatients = (token) => {
  // 后端重启后内存清空，凭有效 token 懒补一份，避免老登录态查不到就诊人
  if (token && !patientsByToken.has(token)) seedPatients(token)
  return patientsByToken.get(token) ?? []
}

// 添加就诊人
let patientSeq = 3
export const savePatient = (token, patient) => {
  findPatients(token).push({ ...patient, id: String(++patientSeq) })
  return true
}

// 更新就诊人
export const updatePatient = (token, patient) => {
  const list = findPatients(token)
  const index = list.findIndex((p) => p.id === patient.id)
  if (index === -1) return false
  list[index] = { ...list[index], ...patient }
  return true
}

// 删除就诊人
export const removePatient = (token, id) => {
  const list = findPatients(token)
  const index = list.findIndex((p) => p.id === id)
  if (index === -1) return false
  list.splice(index, 1)
  return true
}

// 订单
const orders = new Map()
let orderSeq = 1000
export const submitOrder = (token, hoscode, scheduleId, patientId) => {
  const patient = findPatients(token).find((p) => p.id === patientId)
  const schedule = scheduleById(scheduleId)
  if (!patient) return { error: '就诊人不存在' }
  if (!schedule) return { error: '号源不存在' }
  if (schedule.availableNumber <= 0) return { error: '该号源已约满' }
  booked.set(scheduleId, (booked.get(scheduleId) ?? 0) + 1)
  const id = ++orderSeq
  const hospital = findHospital(hoscode)
  const rule = hospital ? JSON.parse(hospital.bookingRule) : { quitTime: '15:30' }
  const now = new Date()
  orders.set(String(id), {
    id,
    token,
    patientId,
    scheduleId,
    hoscode,
    outTradeNo: `YYGH${Date.now()}${id}`,
    orderStatus: 0,
    param: { orderStatusString: '待支付' },
    patientName: patient.name,
    reserveDate: schedule.workDate,
    reserveTime: schedule.workTime,
    hosname: schedule.param.hosname,
    depname: schedule.param.depname,
    docname: schedule.docname,
    title: schedule.title,
    amount: schedule.amount,
    updateTime: `${fmt(now)} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
    fetchTime: '08:30',
    quitTime: rule.quitTime
  })
  return { id }
}
export const findOrder = (id) => orders.get(String(id))

// 取消预约：0 待支付 / 1 已支付 可取消，号源退回
export const cancelOrder = (id) => {
  const order = orders.get(String(id))
  if (!order) return { error: '订单不存在' }
  if (order.orderStatus !== 0 && order.orderStatus !== 1) {
    return { error: '该订单不可取消' }
  }
  order.orderStatus = -1
  order.param.orderStatusString = '已取消'
  const n = booked.get(order.scheduleId) ?? 0
  if (n > 0) booked.set(order.scheduleId, n - 1)
  return { ok: true }
}

// 微信支付：本地服务器扮演微信，codeUrl 指向本机"扫码付款页"
const paidOrders = new Set()

export const createNative = (id, baseUrl) => {
  const order = orders.get(String(id))
  if (!order) return { error: '订单不存在' }
  if (order.orderStatus !== 0) return { error: '该订单无需支付' }
  return {
    codeUrl: `${baseUrl}/wxpay/scan?orderId=${id}`,
    orderId: order.id,
    resultCode: 'SUCCESS',
    totalFee: order.amount * 100
  }
}

export const confirmPay = (id) => {
  const order = orders.get(String(id))
  if (!order) return { error: '订单不存在' }
  if (order.orderStatus !== 0) return { error: '该订单无需支付' }
  paidOrders.add(String(id))
  order.orderStatus = 1
  order.param.orderStatusString = '已支付'
  const now = new Date()
  order.updateTime = `${fmt(now)} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  return { ok: true }
}

export const queryPayStatus = (id) => paidOrders.has(String(id))

// 挂号订单分页列表
export const orderPageList = (token, page, limit, patientId, orderStatus, hoscode) => {
  const all = [...orders.values()]
    .filter((o) => o.token === token)
    .filter((o) => !patientId || o.patientId === patientId)
    .filter((o) => orderStatus === '' || o.orderStatus === Number(orderStatus))
    .filter((o) => !hoscode || o.hoscode === hoscode)
    .sort((a, b) => b.id - a.id)
  return {
    records: all.slice((page - 1) * limit, page * limit),
    total: all.length,
    size: limit,
    current: page,
    pages: Math.ceil(all.length / limit)
  }
}

// 订单状态字典
export const orderStatusList = [
  { status: -1, comment: '已取消' },
  { status: 0, comment: '待支付' },
  { status: 1, comment: '已支付' }
]

// 实名认证信息：token -> 认证资料
const authByToken = new Map()

export const getUserAuth = (token) => authByToken.get(token) ?? null

export const saveUserAuth = (token, info) => {
  authByToken.set(token, { ...info, authStatus: 1 })
  return true
}