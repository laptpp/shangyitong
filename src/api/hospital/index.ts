// 医院详情模块接口（经 vite 代理转发到后端）
import request from '@/utils/request'
import type {
  HospitalDetailResponseData,
  BookingScheduleRuleResponseData,
  ScheduleListResponseData,
  ScheduleInfoResponseData
} from './type'

// 获取医院详情（医院信息 + 挂号规则 + 科室树）
export const reqHospitalDetail = (hoscode: string) =>
  request.get<unknown, HospitalDetailResponseData>(
    `/hosp/hospital/hospDetail/${hoscode}`
  )

// 可预约日期分页
export const reqBookingScheduleRule = (
  page: number,
  limit: number,
  hoscode: string,
  depcode: string
) =>
  request.get<unknown, BookingScheduleRuleResponseData>(
    `/hosp/hospital/auth/getBookingScheduleRule/${page}/${limit}/${hoscode}/${depcode}`
  )

// 某日上下午号源
export const reqScheduleList = (
  hoscode: string,
  depcode: string,
  workDate: string
) =>
  request.get<unknown, ScheduleListResponseData>(
    `/hosp/hospital/auth/findScheduleList/${hoscode}/${depcode}/${workDate}`
  )

// 单个号源详情
export const reqScheduleInfo = (scheduleId: string) =>
  request.get<unknown, ScheduleInfoResponseData>(
    `/hosp/hospital/getSchedule/${scheduleId}`
  )