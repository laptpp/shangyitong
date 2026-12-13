<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { InfoFilled } from '@element-plus/icons-vue'
import { reqOrderPageList, reqCancelOrder } from '@/api/order'
import type { OrderInfo } from '@/api/order/type'
import { useUserStore } from '@/store/modules/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const isLoggedIn = computed(() => !!userStore.token)

const pageNo = ref(1)
const pageSize = 5
const total = ref(0)
const orderList = ref<OrderInfo[]>([])

// 只查当前医院的订单
const getOrderList = async () => {
  if (!isLoggedIn.value) return
  const result = await reqOrderPageList(pageNo.value, pageSize, {
    patientId: '',
    orderStatus: '',
    hoscode: (route.query.hoscode as string) || ''
  })
  if (result.code === 200) {
    orderList.value = result.data.records
    total.value = result.data.total
  }
}

// 取消预约：号源退回，列表刷新
const cancelOrder = async (row: OrderInfo) => {
  const result = await reqCancelOrder(String(row.id))
  if (result.code === 200) {
    ElMessage.success('取消成功')
    getOrderList()
  } else {
    ElMessage.error(result.message)
  }
}

const goDetail = (row: OrderInfo) => {
  router.push(`/user/order?id=${row.id}`)
}

const changePage = (page: number) => {
  pageNo.value = page
  getOrderList()
}

const statusType = (status: number) =>
  status === 1 ? 'success' : status === -1 ? 'info' : 'warning'

// 在本页完成登录后立刻加载订单
watch(isLoggedIn, (value) => {
  if (value) getOrderList()
})

onMounted(getOrderList)
</script>

<template>
  <div class="query">
    <h2>查询 / 取消挂号</h2>

    <template v-if="isLoggedIn">
      <el-table :data="orderList" border empty-text="该医院暂无挂号订单">
        <el-table-column label="就诊人" prop="patientName" width="90" />
        <el-table-column label="就诊日期" width="150">
          <template #default="{ row }">
            {{ row.reserveDate }} {{ row.reserveTime === 0 ? '上午' : '下午' }}
          </template>
        </el-table-column>
        <el-table-column label="就诊科室" prop="depname" show-overflow-tooltip />
        <el-table-column label="医事服务费" width="100">
          <template #default="{ row }">
            <span class="amount">￥{{ row.amount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="订单状态" width="90">
          <template #default="{ row }">
            <el-tag :type="statusType(row.orderStatus)">
              {{ row.param.orderStatusString }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button link type="primary" @click="goDetail(row)">详情</el-button>
            <el-popconfirm
              v-if="row.orderStatus === 0 || row.orderStatus === 1"
              confirm-button-text="确定"
              cancel-button-text="取消"
              :icon="InfoFilled"
              icon-color="red"
              title="确认取消预约？"
              @confirm="cancelOrder(row)"
            >
              <template #reference>
                <el-button link type="danger">取消预约</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        class="pager"
        layout="prev, pager, next, total"
        :total="total"
        :page-size="pageSize"
        :current-page="pageNo"
        @current-change="changePage"
      />
    </template>

    <div v-else class="empty">
      <el-empty description="登录后可查询或取消挂号">
        <el-button type="primary" @click="userStore.showLogin()">去登录</el-button>
      </el-empty>
    </div>
  </div>
</template>

<style scoped lang="scss">
.query {
  h2 {
    font-size: 16px;
    font-weight: bold;
    padding-bottom: 10px;
    border-bottom: 1px solid #ddd;
    margin-bottom: 15px;
  }

  .amount {
    color: #f00;
    font-weight: bold;
  }

  .pager {
    margin-top: 15px;
    justify-content: flex-end;
  }

  .empty {
    border: 1px solid #ddd;
    padding: 20px 0;
  }
}
</style>