// 表单自定义校验用的正则工具

// 手机号：1开头，第二位3-9，共11位
export const mobile = (value: string) => /^1[3-9]\d{9}$/.test(value)

// 验证码：指定位数的纯数字
export const code = (value: string, len = 6) =>
  new RegExp(`^\\d{${len}}$`).test(value)