// 首页模块接口的 TS 类型定义

// 接口返回数据的公共结构
export interface ResponseData {
  code: number
  message: string
  ok: boolean
}

// 单个医院信息
export interface Hospital {
  id: string
  hoscode: string
  hosname: string
  hostype: string
  provinceCode: string
  cityCode: string
  districtCode: string
  address: string
  logoData: string
  intro: string
  route: string
  status: number
  bookingRule: string
}

// 分页查询医院列表返回的数据
export interface HospitalResponseData extends ResponseData {
  data: {
    content: Hospital[]
    totalElements: number
    totalPages: number
    size: number
    number: number
  }
}

// 医院等级 / 地区字典项
export interface HospitalLevelAndRegion {
  id: number
  parentId: number
  name: string
  value: string
  dictCode: string
}

// 等级 / 地区字典接口返回的数据
export interface HospitalLevelAndRegionResponseData extends ResponseData {
  data: HospitalLevelAndRegion[]
}

// 关键字搜索医院接口返回的数据
export interface HospitalInfoResponseData extends ResponseData {
  data: Hospital[]
}