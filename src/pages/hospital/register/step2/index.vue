<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import Patient from './patient.vue'
import { reqScheduleInfo } from '@/api/hospital'
import type { ScheduleItem } from '@/api/hospital/type'
import { reqSubmitOrder } from '@/api/order'

const route = useRoute()
const router = useRouter()

const scheduleInfo = ref<ScheduleItem | null>(null)
const patientRef = ref<InstanceType<typeof Patient>>()

const checkedPatient = computed(() => patientRef.value?.checkedPatient ?? null)

const getScheduleInfo = async () => {
  const result = await reqScheduleInfo(route.query.scheduleId as string)
  if (result.code === 200) scheduleInfo.value = result.data
}

// 确认挂号
const submitOrder = async () => {
  if (!scheduleInfo.value || !checkedPatient.value?.id) return
  const result = await reqSubmitOrder(
    scheduleInfo.value.hoscode,
    route.query.scheduleId as string,
    checkedPatient.value.id
  )
  if (result.code === 200) {
    router.push(`/user/order?id=${result.data}`)
  } else {
    ElMessage.error(result.message)
  }
}

onMounted(getScheduleInfo)
</script>

<template>
  <div class="step2">
    <Patient ref="patientRef" />

    <div class="confirm">
      <h2>确认挂号信息</h2>
      <el-descriptions
        v-if="scheduleInfo"
        class="info"
        :column="2"
        border
      >
        <el-descriptions-item label="就诊日期">
          {{ scheduleInfo.workDate }} {{ scheduleInfo.param.dayOfWeek }}
          {{ scheduleInfo.workTime === 0 ? '上午' : '下午' }}
        </el-descriptions-item>
        <el-descriptions-item label="就诊医院">
          {{ scheduleInfo.param.hosname }}
        </el-descriptions-item>
        <el-descriptions-item label="就诊科室">
          {{ scheduleInfo.param.depname }}
        </el-descriptions-item>
        <el-descriptions-item label="医生姓名">
          {{ scheduleInfo.docname }}
        </el-descriptions-item>
        <el-descriptions-item label="医生职称">
          {{ scheduleInfo.title }}
        </el-descriptions-item>
        <el-descriptions-item label="医生专长">
          {{ scheduleInfo.skill }}
        </el-descriptions-item>
        <el-descriptions-item label="医事服务费">
          <span class="amount">￥{{ scheduleInfo.amount }}</span>
        </el-descriptions-item>
      </el-descriptions>

      <div class="btns">
        <el-button
          type="primary"
          size="large"
          :disabled="!checkedPatient?.id"
          @click="submitOrder"
        >
          确认挂号
        </el-button>
        <p v-if="!checkedPatient?.id" class="tip">请先在上方选择就诊人</p>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.step2 {
  .confirm {
    margin-top: 25px;

    h2 {
      font-size: 16px;
      font-weight: bold;
      margin-bottom: 15px;
      padding-bottom: 10px;
      border-bottom: 1px solid #ddd;
    }

    .amount {
      color: #f00;
      font-weight: bold;
    }

    .btns {
      margin-top: 20px;
      text-align: center;

      .tip {
        margin-top: 10px;
        font-size: 12px;
        color: #999;
      }
    }
  }
}
</style>