import { ref } from 'vue'
import { defineStore } from 'pinia'
import QRCode from 'qrcode'
import { ElMessage } from 'element-plus'
import { reqPayUrl, reqQueryPayStatus } from '@/api/order'
import type { PayInfo } from '@/api/order/type'

// 订单支付仓库
export const useOrderStore = defineStore('order', () => {
  const dialogVisible = ref(false)
  const payInfo = ref<PayInfo | null>(null)
  const imgUrl = ref('')
  let timer: ReturnType<typeof setInterval> | null = null

  const closeDialog = () => {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
    dialogVisible.value = false
    imgUrl.value = ''
  }

  // 微信支付：弹出二维码，每 2 秒轮询一次支付结果
  const payOrder = async (orderId: string, cb: () => void) => {
    dialogVisible.value = true
    const result = await reqPayUrl(orderId)
    if (result.code !== 200) {
      ElMessage.error(result.message)
      closeDialog()
      return
    }
    payInfo.value = result.data
    imgUrl.value = await QRCode.toDataURL(result.data.codeUrl, {
      width: 200,
      margin: 1
    })
    timer = setInterval(async () => {
      const res = await reqQueryPayStatus(orderId)
      if (res.code === 200 && res.data) {
        closeDialog()
        ElMessage.success('支付成功')
        cb()
      }
    }, 2000)
  }

  return { dialogVisible, payInfo, imgUrl, payOrder, closeDialog }
})