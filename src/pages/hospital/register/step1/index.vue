<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Sunny, Sunrise } from '@element-plus/icons-vue'
import {
  reqBookingScheduleRule,
  reqScheduleList
} from '@/api/hospital'
import type {
  BookingScheduleRule,
  BookingScheduleDate,
  ScheduleItem
} from '@/api/hospital/type'

const route = useRoute()
const router = useRouter()
const hoscode = route.query.hoscode as string
const depcode = route.query.depcode as string

const pageNo = ref(1)
const pageSize = 6
const total = ref(0)
const rule = ref<BookingScheduleRule>({} as BookingScheduleRule)
const checked = ref<BookingScheduleDate>({} as BookingScheduleDate)
const scheduleList = ref<ScheduleItem[]>([])

// 上午 / 下午号源
const morningList = computed(() =>
  scheduleList.value.filter((item) => item.workTime === 0)
)
const afternoonList = computed(() =>
  scheduleList.value.filter((item) => item.workTime === 1)
)

const getRule = async () => {
  const result = await reqBookingScheduleRule(
    pageNo.value,
    pageSize,
    hoscode,
    depcode
  )
  if (result.code === 200) {
    rule.value = result.data
    total.value = result.data.total
  }
}

const getList = async () => {
  const result = await reqScheduleList(hoscode, depcode, checked.value.workDate)
  if (result.code === 200) scheduleList.value = result.data
}

// 点击日期
const checkDate = (item: BookingScheduleDate) => {
  checked.value = item
  getList()
}

// 点击号源进入确认挂号
const goConfirm = (item: ScheduleItem) => {
  router.push({
    path: '/hospital/register/step2',
    query: { hoscode, depcode, scheduleId: item.id }
  })
}

// 即将放号的具体时间点
const nextReleaseTime = computed(() => {
  const release = rule.value.baseMap?.releaseTime ?? '08:30'
  const [hour, minute] = release.split(':').map(Number)
  const now = new Date()
  const passed =
    now.getHours() > hour || (now.getHours() === hour && now.getMinutes() >= minute)
  const d = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + (passed ? 1 : 0),
    hour,
    minute
  )
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
})

const changePage = async (page: number) => {
  pageNo.value = page
  await getRule()
  checked.value = rule.value.bookingScheduleList?.[0] ?? ({} as BookingScheduleDate)
  await getList()
}

onMounted(async () => {
  await getRule()
  checked.value = rule.value.bookingScheduleList?.[0] ?? ({} as BookingScheduleDate)
  await getList()
})
</script>

<template>
  <div class="step1" v-if="rule.baseMap">
    <div class="page-header">
      <span class="hosname" @click="router.back()">{{ rule.baseMap.hosname }}</span>
      <span class="sep">|</span>
      <span>{{ rule.baseMap.bigname }}</span>
      <span class="sep">·</span>
      <span>{{ rule.baseMap.depname }}</span>
    </div>

    <!-- 可预约日期 -->
    <div class="schedule">
      <div class="schedule-title">{{ rule.baseMap.workDateString }}</div>
      <div class="schedule-list">
        <div
          v-for="item in rule.bookingScheduleList"
          :key="item.workDate"
          class="schedule-item"
          :class="{
            checked: item.workDate === checked.workDate,
            gray: item.availableNumber === -1
          }"
          @click="checkDate(item)"
        >
          <div class="date">
            <span>{{ item.workDateMd }}</span>
            <span class="week">{{ item.dayOfWeek }}</span>
          </div>
          <div class="state">
            <template v-if="item.status === 0">
              {{ item.availableNumber === -1 ? '无号' : item.availableNumber === 0 ? '约满' : '有号' }}
            </template>
            <template v-else-if="item.status === 1">即将放号</template>
            <template v-else>停止挂号</template>
          </div>
        </div>
      </div>
      <el-pagination
        layout="prev, pager, next"
        :total="total"
        :page-size="pageSize"
        :current-page="pageNo"
        @current-change="changePage"
      />
    </div>

    <!-- 即将放号 -->
    <div v-show="checked.status === 1" class="future">
      <span class="time">{{ nextReleaseTime }}</span> 放号
    </div>

    <!-- 上下午号源 -->
    <div v-show="checked.status !== 1" class="queue">
      <div class="queue-block">
        <div class="queue-title">
          <el-icon color="#409eff"><Sunny /></el-icon>
          上午号源
        </div>
        <div v-for="item in morningList" :key="item.id" class="queue-row">
          <div class="doc">
            <div class="line1">
              <span>{{ item.title }}</span>
              <span class="sep">|</span>
              <span>{{ item.docname }}</span>
            </div>
            <div class="line2">{{ item.skill }}</div>
          </div>
          <div class="amount">￥{{ item.amount }}</div>
          <el-button
            type="primary"
            class="num-btn"
            :disabled="item.availableNumber === 0 || checked.status === -1"
            @click="goConfirm(item)"
          >
            剩余{{ item.availableNumber }}
          </el-button>
        </div>
        <p v-if="!morningList.length" class="empty">上午无号源</p>
      </div>

      <div class="queue-block">
        <div class="queue-title">
          <el-icon color="#409eff"><Sunrise /></el-icon>
          下午号源
        </div>
        <div v-for="item in afternoonList" :key="item.id" class="queue-row">
          <div class="doc">
            <div class="line1">
              <span>{{ item.title }}</span>
              <span class="sep">|</span>
              <span>{{ item.docname }}</span>
            </div>
            <div class="line2">{{ item.skill }}</div>
          </div>
          <div class="amount">￥{{ item.amount }}</div>
          <el-button
            type="primary"
            class="num-btn"
            :disabled="item.availableNumber === 0 || checked.status === -1"
            @click="goConfirm(item)"
          >
            剩余{{ item.availableNumber }}
          </el-button>
        </div>
        <p v-if="!afternoonList.length" class="empty">下午无号源</p>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
// 老式网站风格：直角、实线边框、无阴影
.step1 {
  .page-header {
    padding-bottom: 10px;
    border-bottom: 1px solid #ddd;
    color: #666;

    .hosname {
      font-weight: bold;
      color: #333;
      cursor: pointer;

      &:hover {
        color: #409eff;
      }
    }

    .sep {
      margin: 0 8px;
      color: #ccc;
    }
  }

  .schedule {
    margin-top: 25px;
    text-align: center;

    .schedule-title {
      font-weight: bold;
      margin-bottom: 15px;
    }

    .schedule-list {
      display: flex;
      gap: 15px;
      margin-bottom: 15px;
    }

    .schedule-item {
      flex: 1;
      border: 1px solid #409eff;
      cursor: pointer;

      .date {
        display: flex;
        justify-content: center;
        gap: 5px;
        padding: 8px 0;
        background-color: #e8f2ff;
        font-weight: bold;

        .week {
          font-weight: normal;
          font-size: 12px;
        }
      }

      .state {
        padding: 8px 0;
        font-size: 13px;
        color: #666;
      }

      &.checked {
        border: 2px solid #409eff;
        color: #409eff;

        .state {
          color: #409eff;
          font-weight: bold;
        }
      }

      &.gray {
        border-color: #ccc;

        .date {
          background-color: #eee;
          color: #999;
        }

        .state {
          color: #999;
        }
      }
    }
  }

  .future {
    margin-top: 40px;
    text-align: center;
    font-size: 18px;
    color: #666;

    .time {
      color: #409eff;
      font-weight: bold;
    }
  }

  .queue {
    margin-top: 25px;

    .queue-block {
      margin-bottom: 25px;
    }

    .queue-title {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 16px;
      font-weight: bold;
      padding-bottom: 8px;
      border-bottom: 2px solid #409eff;
    }

    .queue-row {
      display: flex;
      align-items: center;
      padding: 12px 5px;
      border-bottom: 1px solid #ddd;

      .doc {
        flex: 1;

        .line1 {
          color: #409eff;
          font-size: 15px;

          .sep {
            margin: 0 8px;
            color: #ccc;
          }
        }

        .line2 {
          margin-top: 6px;
          font-size: 12px;
          color: #999;
        }
      }

      .amount {
        width: 80px;
        text-align: center;
        color: #f60;
        font-weight: bold;
      }

      .num-btn {
        width: 100px;
        border-radius: 0;
      }
    }

    .empty {
      padding: 15px 0;
      color: #999;
      font-size: 13px;
    }
  }
}
</style>