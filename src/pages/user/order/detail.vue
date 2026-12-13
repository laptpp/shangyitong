<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Select, InfoFilled } from '@element-plus/icons-vue'
import codeWechat from '@/assets/images/code_wechat.svg'
import { reqOrderInfo, reqCancelOrder } from '@/api/order'
import type { OrderInfo } from '@/api/order/type'
import { useOrderStore } from '@/store/modules/order'

const route = useRoute()
const orderStore = useOrderStore()

const orderInfo = ref<OrderInfo | null>(null)

// 获取订单详情数据
const getOrderDetailsInfo = async () => {
  const result = await reqOrderInfo(route.query.id as string)
  if (result.code === 200) orderInfo.value = result.data
}

// 取消预约
const cancelOrderReserve = async () => {
  const result = await reqCancelOrder(route.query.id as string)
  if (result.code === 200) {
    await getOrderDetailsInfo()
    ElMessage.success('取消成功')
  } else {
    ElMessage.error(result.message)
  }
}

// 微信支付
const handlePay = () => {
  orderStore.payOrder(route.query.id as string, getOrderDetailsInfo)
}

const statusType = computed(() => {
  const s = orderInfo.value?.orderStatus
  return s === 1 ? 'success' : s === -1 ? 'info' : 'warning'
})

onMounted(getOrderDetailsInfo)
// 离开页面时关掉轮询，防止定时器泄漏
onUnmounted(() => orderStore.closeDialog())
</script>

<template>
  <div class="detail">
    <div class="header">
      <h2>挂号详情</h2>
    </div>

    <template v-if="orderInfo">
      <div class="top">
        <el-tag :type="statusType" effect="dark">
          <el-icon><Select /></el-icon>
          {{ orderInfo.param.orderStatusString }}
        </el-tag>
        <div class="wx-tips">
          <img :src="codeWechat" alt="微信公众号二维码" />
          <p>微信 关注 “北京114预约挂号”<br />“快速预约挂号”</p>
        </div>
      </div>

      <div class="body">
        <div class="left">
          <table class="info">
            <tr><td class="label">就诊人信息</td><td>{{ orderInfo.patientName }}</td></tr>
            <tr>
              <td class="label">就诊日期</td>
              <td>{{ orderInfo.reserveDate }} {{ orderInfo.reserveTime === 0 ? '上午' : '下午' }}</td>
            </tr>
            <tr><td class="label">就诊医院</td><td>{{ orderInfo.hosname }}</td></tr>
            <tr><td class="label">就诊科室</td><td>{{ orderInfo.depname }}</td></tr>
            <tr><td class="label">医生职称</td><td>{{ orderInfo.title }}</td></tr>
            <tr>
              <td class="label">医事服务费</td>
              <td><span class="amount">{{ orderInfo.amount }}元</span></td>
            </tr>
            <tr><td class="label">挂号单号</td><td>{{ orderInfo.outTradeNo }}</td></tr>
            <tr><td class="label">挂号时间</td><td>{{ orderInfo.updateTime }}</td></tr>
          </table>

          <div
            v-if="orderInfo.orderStatus === 0 || orderInfo.orderStatus === 1"
            class="btns"
          >
            <el-popconfirm
              confirm-button-text="确定"
              cancel-button-text="取消"
              :icon="InfoFilled"
              icon-color="red"
              title="确认取消预约？"
              @confirm="cancelOrderReserve"
            >
              <template #reference>
                <el-button>取消预约</el-button>
              </template>
            </el-popconfirm>
            <el-button
              v-if="orderInfo.orderStatus === 0"
              type="primary"
              @click="handlePay"
            >
              支付
            </el-button>
          </div>
        </div>

        <div class="right">
          <div class="notice">
            <div class="notice-header">注意事项</div>
            <ol>
              <li>1.请确认就诊人信息是否准确，若填写错误将无法取号就诊，损失由本人承担；</li>
              <li class="red">
                2.【取号】就诊当天需在{{ orderInfo.fetchTime }}前在医院取号，未取号视为爽约，该号不退不换；
              </li>
              <li>
                3.【退号】在{{ orderInfo.quitTime }}前可在线退号，逾期将不可办理退号退费；
              </li>
              <li>
                4.北京114预约挂号支持自费患者使用身份证预约，同时支持北京市医保患者使用北京社保卡在平台预约挂号。请于就诊当日，携带预约挂号所使用的有效身份证件到院取号；
              </li>
              <li>5.请注意北京市医保患者在住院期间不能使用社保卡在门诊取号。</li>
            </ol>
          </div>
        </div>
      </div>
    </template>
    <p v-else class="loading">订单加载中...</p>

    <!-- 微信支付对话框 -->
    <el-dialog
      v-model="orderStore.dialogVisible"
      title="微信支付"
      width="380px"
      @close="orderStore.closeDialog()"
    >
      <div class="pay-box">
        <img v-if="orderStore.imgUrl" :src="orderStore.imgUrl" alt="支付二维码" />
        <p class="scan-tip">请使用微信扫一扫完成支付</p>
        <p v-if="orderStore.payInfo" class="pay-amount">
          ￥{{ (orderStore.payInfo.totalFee / 100).toFixed(2) }}
        </p>
        <a
          v-if="orderStore.payInfo"
          class="mock-link"
          :href="orderStore.payInfo.codeUrl"
          target="_blank"
        >
          模拟扫码支付
        </a>
      </div>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
// 老式网站风格：直角边框表格
.detail {
  border: 1px solid #ddd;

  .header {
    padding: 12px 15px;
    border-bottom: 1px solid #ddd;
    background-color: #f5f5f5;

    h2 {
      font-size: 18px;
      font-weight: bold;
    }
  }

  .top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px;
    border-bottom: 1px solid #eee;

    .el-tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .wx-tips {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 12px;
      color: #666;

      img {
        width: 45px;
        height: 45px;
        border: 1px solid #ddd;
      }
    }
  }

  .body {
    display: flex;
    gap: 20px;
    padding: 15px;
  }

  .left {
    width: 45%;

    .info {
      width: 100%;
      border: 1px solid #ddd;
      border-collapse: collapse;
      font-size: 13px;

      td {
        padding: 10px;
        border: 1px solid #ddd;

        &.label {
          width: 100px;
          background-color: #fafafa;
          color: #909399;
          text-align: right;
        }
      }

      .amount {
        color: #f00;
        font-weight: bold;
      }
    }

    .btns {
      margin-top: 15px;
      display: flex;
      gap: 10px;
    }
  }

  .right {
    flex: 1;

    .notice {
      border: 1px solid #ddd;

      .notice-header {
        padding: 10px 15px;
        background-color: #f5f5f5;
        border-bottom: 1px solid #ddd;
        font-weight: bold;
      }

      ol {
        padding: 10px 15px;

        li {
          margin-bottom: 10px;
          font-size: 13px;
          color: #666;
          line-height: 1.6;

          &.red {
            color: #f00;
          }
        }
      }
    }
  }

  .loading {
    padding: 40px;
    text-align: center;
    color: #999;
  }
}

.pay-box {
  text-align: center;

  img {
    width: 200px;
    height: 200px;
    border: 1px solid #ddd;
  }

  .scan-tip {
    margin-top: 10px;
    font-size: 13px;
    color: #666;
  }

  .pay-amount {
    margin-top: 8px;
    font-size: 22px;
    font-weight: bold;
    color: #f00;
  }

  .mock-link {
    display: inline-block;
    margin-top: 10px;
    font-size: 12px;
    color: #409eff;
    text-decoration: underline;
  }
}
</style>