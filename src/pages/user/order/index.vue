<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Detail from './detail.vue'
import { reqOrderPageList, reqStatusList } from '@/api/order'
import type { OrderInfo, OrderStatusItem } from '@/api/order/type'
import { reqPatientList } from '@/api/user'
import type { PatientInfo } from '@/api/user/type'

const route = useRoute()
const router = useRouter()

const pageNo = ref(1)
const pageSize = 5
const total = ref(0)
const orderList = ref<OrderInfo[]>([])
const patientList = ref<PatientInfo[]>([])
const statusList = ref<OrderStatusItem[]>([])

const searchObj = reactive({
  patientId: '',
  orderStatus: ''
})

// 获取订单列表
const getOrderList = async () => {
  const result = await reqOrderPageList(pageNo.value, pageSize, searchObj)
  if (result.code === 200) {
    orderList.value = result.data.records
    total.value = result.data.total
  }
}

const search = () => {
  pageNo.value = 1
  getOrderList()
}

const reset = () => {
  searchObj.patientId = ''
  searchObj.orderStatus = ''
  search()
}

const changePage = (page: number) => {
  pageNo.value = page
  getOrderList()
}

// 查看详情：带订单 id 跳转，本页切换为详情组件
const goDetail = (row: OrderInfo) => {
  router.push(`/user/order?id=${row.id}`)
}

const statusType = (status: number) =>
  status === 1 ? 'success' : status === -1 ? 'info' : 'warning'

onMounted(async () => {
  getOrderList()
  const [patients, statuses] = await Promise.all([
    reqPatientList(),
    reqStatusList()
  ])
  if (patients.code === 200) patientList.value = patients.data
  if (statuses.code === 200) statusList.value = statuses.data
})
</script>

<template>
  <!-- 带 id 时展示挂号详情，否则展示订单列表 -->
  <Detail v-if="route.query.id" />
  <div v-else class="order">
    <div class="search">
      <el-form :inline="true">
        <el-form-item label="就诊人">
          <el-select v-model="searchObj.patientId" placeholder="全部" clearable>
            <el-option
              v-for="item in patientList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="订单状态">
          <el-select v-model="searchObj.orderStatus" placeholder="全部" clearable>
            <el-option
              v-for="item in statusList"
              :key="item.status"
              :label="item.comment"
              :value="String(item.status)"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="search">查询</el-button>
          <el-button @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <el-table :data="orderList" border empty-text="暂无挂号订单">
      <el-table-column label="就诊人" prop="patientName" width="90" />
      <el-table-column label="就诊日期" width="150">
        <template #default="{ row }">
          {{ row.reserveDate }} {{ row.reserveTime === 0 ? '上午' : '下午' }}
        </template>
      </el-table-column>
      <el-table-column label="就诊医院" prop="hosname" show-overflow-tooltip />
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
      <el-table-column label="操作" width="80">
        <template #default="{ row }">
          <el-button link type="primary" @click="goDetail(row)">详情</el-button>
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
  </div>
</template>

<style scoped lang="scss">
.order {
  .search {
    padding: 12px 15px;
    border: 1px solid #ddd;
    border-bottom: none;
    background-color: #f5f5f5;

    .el-form-item {
      margin-bottom: 0;
    }

    .el-select {
      width: 140px;
    }
  }

  .amount {
    color: #f00;
    font-weight: bold;
  }

  .pager {
    margin-top: 15px;
    justify-content: flex-end;
  }
}
</style>