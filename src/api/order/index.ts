// 订单模块接口
import request from '@/utils/request'
import type {
  SubmitOrderResponseData,
  OrderInfoResponseData,
  CancelOrderResponseData,
  PayResponseData,
  QueryPayResponseData,
  OrderPageResponseData,
  StatusListResponseData
} from './type'

// 确定挂号：提交订单
export const reqSubmitOrder = (
  hoscode: string,
  scheduleId: string,
  patientId: string
) =>
  request.post<unknown, SubmitOrderResponseData>(
    `/order/orderInfo/auth/submitOrder/${hoscode}/${scheduleId}/${patientId}`
  )

// 订单详情数据
export const reqOrderInfo = (orderId: string) =>
  request.get<unknown, OrderInfoResponseData>(
    `/order/orderInfo/auth/getOrderInfo/${orderId}`
  )

// 取消预约
export const reqCancelOrder = (orderId: string) =>
  request.get<unknown, CancelOrderResponseData>(
    `/order/orderInfo/auth/cancelOrder/${orderId}`
  )

// 微信支付：获取支付二维码链接
export const reqPayUrl = (orderId: string) =>
  request.get<unknown, PayResponseData>(
    `/order/weixin/createNative/${orderId}`
  )

// 轮询查询支付状态
export const reqQueryPayStatus = (orderId: string) =>
  request.get<unknown, QueryPayResponseData>(
    `/order/weixin/queryPayStatus/${orderId}`
  )

// 挂号订单分页列表
export const reqOrderPageList = (
  page: number,
  limit: number,
  searchObj: { patientId: string; orderStatus: string; hoscode?: string }
) =>
  request.get<unknown, OrderPageResponseData>(
    `/order/orderInfo/auth/${page}/${limit}`,
    { params: searchObj }
  )

// 订单状态字典
export const reqStatusList = () =>
  request.get<unknown, StatusListResponseData>(
    '/order/orderInfo/auth/getStatusList'
  )