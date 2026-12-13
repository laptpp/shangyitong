import { defineStore } from 'pinia'
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { reqLogin } from '@/api/user'
import type { UserInfo } from '@/api/user/type'

// 用户仓库：登录弹窗开关、token、用户信息
export const useUserStore = defineStore('user', () => {
  // 控制登录对话框显示隐藏
  const visiable = ref(false)
  // token 与用户信息做持久化，刷新页面不丢登录状态
  const token = ref(localStorage.getItem('TOKEN') || '')
  const userInfo = ref<UserInfo | null>(
    JSON.parse(localStorage.getItem('USER') || 'null')
  )

  // 微信扫码轮询定时器
  let timer: number | undefined

  const showLogin = () => {
    visiable.value = true
  }

  const hideLogin = () => {
    visiable.value = false
  }

  // 手机验证码登录：发请求拿 token，存仓库 + localStorage，关弹窗
  const login = async (phone: string, code: string) => {
    const result = await reqLogin(phone, code)
    if (result.code === 200) {
      token.value = result.data.token
      userInfo.value = result.data
      localStorage.setItem('TOKEN', result.data.token)
      localStorage.setItem('USER', JSON.stringify(result.data))
      visiable.value = false
      return true
    }
    ElMessage.error(result.message)
    return false
  }

  // 微信扫码：每2秒查一次 localStorage 里有没有 token
  // 扫码确认后回调页（与主页面同源的 iframe）会把 token 写进来
  const queryLoginStatus = () => {
    timer = window.setInterval(() => {
      const localToken = localStorage.getItem('TOKEN')
      if (localToken) {
        clearTimer()
        token.value = localToken
        userInfo.value = JSON.parse(localStorage.getItem('USER') || 'null')
        visiable.value = false
        ElMessage.success('登录成功')
      }
    }, 2000)
  }

  const clearTimer = () => {
    window.clearInterval(timer)
    timer = undefined
  }

  // 退出登录
  const logout = () => {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('TOKEN')
    localStorage.removeItem('USER')
  }

  return {
    visiable,
    token,
    userInfo,
    showLogin,
    hideLogin,
    login,
    queryLoginStatus,
    clearTimer,
    logout
  }
})