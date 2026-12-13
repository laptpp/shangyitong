// element-china-area-data v5 是纯 JS 包，官方不带类型，这里补声明
declare module 'element-china-area-data' {
  export interface AreaItem {
    value: string
    label: string
    children?: AreaItem[]
  }
  export const regionData: AreaItem[]
  export const provinceAndCityData: AreaItem[]
  export const CodeToText: Record<string, string>
  // 汉字多级嵌套对象：TextToCode[省][市][区].code
  export const TextToCode: Record<string, any>
}