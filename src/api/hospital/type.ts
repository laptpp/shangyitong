// 医院详情模块接口的 TS 类型定义
import type { ResponseData, Hospital } from '../home/type'

// 预约挂号规则
export interface BookingRule {
  cycle: number
  releaseTime: string
  stopTime: string
  quitDay: number
  quitTime: string
  rule: string[]
}

// 科室（大科室含 children 子科室）
export interface Department {
  depcode: string
  depname: string
  children?: Department[]
}

// 医院详情数据
export interface HospitalDetail {
  hospital: Hospital
  bookingRule: BookingRule
  department: Department[]
}

export interface HospitalDetailResponseData extends ResponseData {
  data: HospitalDetail
}

// 可预约日期
export interface BookingScheduleDate {
  workDate: string
  workDateMd: string
  dayOfWeek: string
  // -1 无号，0 约满，>0 有号
  availableNumber: number
  // 0 可约，1 即将放号，-1 停止挂号
  status: number
}

export interface BookingScheduleRule {
  baseMap: {
    hosname: string
    bigname: string
    depname: string
    workDateString: string
    releaseTime: string
  }
  bookingScheduleList: BookingScheduleDate[]
  total: number
}

export interface BookingScheduleRuleResponseData extends ResponseData {
  data: BookingScheduleRule
}

// 号源（医生排班）
export interface ScheduleItem {
  id: string
  hoscode: string
  depcode: string
  workDate: string
  // 0 上午，1 下午
  workTime: number
  docname: string
  title: string
  amount: number
  skill: string
  availableNumber: number
  param: {
    dayOfWeek: string
    hosname: string
    depname: string
  }
}

export interface ScheduleListResponseData extends ResponseData {
  data: ScheduleItem[]
}

export interface ScheduleInfoResponseData extends ResponseData {
  data: ScheduleItem
}