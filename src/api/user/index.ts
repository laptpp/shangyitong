import request from '@/utils/request'
import type {
  CodeResponseData,
  LoginResponseData,
  WxLoginParamResponseData,
  PatientInfo,
  PatientListResponseData,
  PatientOperateResponseData,
  AuthUserInfoResponseData,
  CertTypeListResponseData,
  UserAuthResponseData,
  UpdateUserResponseData,
  FeedbackResponseData
} from './type'

// 获取手机验证码
export const reqCode = (phone: string) =>
  request.get<unknown, CodeResponseData>(`/sms/send/${phone}`)

// 手机号 + 验证码登录
export const reqLogin = (phone: string, code: string) =>
  request.post<unknown, LoginResponseData>('/user/login', { phone, code })

// 获取微信扫码登录参数：appid / 回调地址 / state
export const reqWxLoginParam = (wxRedirectUri: string) =>
  request.get<unknown, WxLoginParamResponseData>(
    '/user/wxLogin/getLoginParam',
    { params: { wxRedirectUri } }
  )

// 当前账号下全部就诊人
export const reqPatientList = () =>
  request.get<unknown, PatientListResponseData>('/user/patient/auth/findAll')

// 添加就诊人
export const reqSavePatient = (data: PatientInfo) =>
  request.post<unknown, PatientOperateResponseData>('/user/patient/auth/save', data)

// 更新就诊人
export const reqUpdatePatient = (data: PatientInfo) =>
  request.post<unknown, PatientOperateResponseData>(
    '/user/patient/auth/update',
    data
  )

// 删除就诊人
export const reqRemovePatient = (id: string) =>
  request.get<unknown, PatientOperateResponseData>(
    `/user/patient/auth/remove/${id}`
  )

// 当前用户信息（含实名认证状态）
export const reqUserInfo = () =>
  request.get<unknown, AuthUserInfoResponseData>('/user/auth/getUserInfo')

// 证件类型字典
export const reqCertTypeList = () =>
  request.get<unknown, CertTypeListResponseData>(
    '/cmn/dict/findByDictCode/CertificatesType'
  )

// 提交实名认证
export const reqUserAuth = (data: {
  name: string
  certificatesType: string
  certificatesNo: string
  certificatesUrl: string
}) => request.post<unknown, UserAuthResponseData>('/user/auth/userAuah', data)

// 修改昵称
export const reqUpdateUser = (name: string) =>
  request.post<unknown, UpdateUserResponseData>('/user/auth/updateUser', { name })

// 提交意见反馈
export const reqSaveFeedback = (data: { content: string; contact: string }) =>
  request.post<unknown, FeedbackResponseData>('/user/feedback/save', data)