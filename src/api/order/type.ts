// 订单模块接口的 TS 类型定义
import type { ResponseData } from '../home/type'

// 确定挂号返回订单 id
export interface SubmitOrderResponseData extends ResponseData {
  data: number
}

// 订单详情
export interface OrderInfo {
  id: number
  outTradeNo: string
  // 0 待支付，1 已支付，-1 已取消
  orderStatus: number
  param: { orderStatusString: string }
  patientName: string
  reserveDate: string
  // 0 上午，1 下午
  reserveTime: number
  hosname: string
  depname: string
  docname: string
  title: string
  amount: number
  updateTime: string
  fetchTime: string
  quitTime: string
}

export interface OrderInfoResponseData extends ResponseData {
  data: OrderInfo
}

// 取消预约
export interface CancelOrderResponseData extends ResponseData {
  data: boolean
}

// 微信支付二维码链接
export interface PayInfo {
  codeUrl: string
  orderId: number
  resultCode: string
  totalFee: number
}

export interface PayResponseData extends ResponseData {
  data: PayInfo
}

// 轮询支付结果
export interface QueryPayResponseData extends ResponseData {
  data: boolean
}

// 订单分页列表
export interface OrderPage {
  records: OrderInfo[]
  total: number
  size: number
  current: number
  pages: number
}

export interface OrderPageResponseData extends ResponseData {
  data: OrderPage
}

// 订单状态字典项
export interface OrderStatusItem {
  status: number
  comment: string
}

export interface StatusListResponseData extends ResponseData {
  data: OrderStatusItem[]
}