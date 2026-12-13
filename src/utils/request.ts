// 引入 Axios
import axios from 'axios'

// 创建 Axios 实例
const request = axios.create({
  // 请求的基础路径
  baseURL: '/api',

  // 请求超时时间：5秒
  timeout: 5000
})

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    // 登录后统一携带 token
    const token = localStorage.getItem('TOKEN')
    if (token) {
      config.headers.token = token
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    // 请求成功，返回服务器响应的数据
    return response.data
  },
  (error) => {
    // 请求失败，统一处理错误
    console.error('请求失败：', error.message)

    return Promise.reject(error)
  }
)

// 暴露请求工具
export default request