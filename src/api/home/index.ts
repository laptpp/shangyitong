// 首页模块接口（经 vite 代理转发到后端）
import request from '@/utils/request'
import type {
  HospitalResponseData,
  HospitalLevelAndRegionResponseData,
  HospitalInfoResponseData
} from './type'

// 分页查询医院列表，可按等级、地区筛选
export const reqHospital = (
  page: number,
  limit: number,
  hostype = '',
  districtCode = ''
) =>
  request.get<unknown, HospitalResponseData>(
    `/hosp/hospital/${page}/${limit}`,
    { params: { hostype, districtCode } }
  )

// 获取医院等级或地区字典（dictCode: Hostype | Beijing）
export const reqHospitalLevelAndRegion = (dictCode: string) =>
  request.get<unknown, HospitalLevelAndRegionResponseData>(
    `/cmn/dict/findByDictCode/${dictCode}`
  )

// 根据关键字搜索医院
export const reqHospitalInfo = (hosname: string) =>
  request.get<unknown, HospitalInfoResponseData>(
    `/hosp/hospital/findByHosname/${hosname}`
  )