// 用户模块接口返回数据的 TS 类型

// 服务器返回数据的通用结构
export interface ResponseData {
  code: number
  message: string
  ok: boolean
}

// 登录成功后返回的用户信息（携带 token）
export interface UserInfo {
  token: string
  name: string
  phone: string
}

export interface LoginResponseData extends ResponseData {
  data: UserInfo
}

// 获取验证码接口：本地后端直接把验证码返回（没有真实短信服务）
export interface CodeResponseData extends ResponseData {
  data: string
}

// 微信扫码登录参数
export interface WxLoginParam {
  appid: string
  scope: string
  redirectUri: string
  state: string
}

export interface WxLoginParamResponseData extends ResponseData {
  data: WxLoginParam
}

// 就诊人
export interface PatientInfo {
  id: string
  name: string
  certificatesType: string
  certificatesNo: string
  sex: number
  birthdate: string
  phone: string
  isMarry: number
  isInsure: number
  // 前端选择标记，服务器不返回
  checked?: boolean
  param: {
    certificatesTypeString: string
    provinceString: string
    cityString: string
    districtString: string
    fullAddress: string
  }
}

export interface PatientListResponseData extends ResponseData {
  data: PatientInfo[]
}

// 添加 / 更新 / 删除就诊人
export interface PatientOperateResponseData extends ResponseData {
  data: boolean
}

// 当前用户信息 + 实名认证状态
export interface AuthUserInfo {
  name: string
  phone: string
  // 0 未认证，1 已认证
  authStatus: number
  certificatesType: string
  certificatesNo: string
  certificatesUrl: string
}

export interface AuthUserInfoResponseData extends ResponseData {
  data: AuthUserInfo
}

// 证件类型字典项
export interface CertType {
  value: string
  name: string
}

export interface CertTypeListResponseData extends ResponseData {
  data: CertType[]
}

// 提交实名认证
export interface UserAuthResponseData extends ResponseData {
  data: boolean
}

// 修改昵称
export interface UpdateUserResponseData extends ResponseData {
  data: boolean
}

// 提交意见反馈
export interface FeedbackResponseData extends ResponseData {
  data: boolean
}