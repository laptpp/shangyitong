<script setup lang="ts">
import { useRouter } from 'vue-router'
import type { Hospital } from '@/api/home/type'
import { levelName } from '@/utils/dict'

defineProps<{
  hospitalArr: Hospital[]
  total: number
  pageNo: number
  pageSize: number
}>()

const emit = defineEmits<{
  'update:pageNo': [page: number]
  'update:pageSize': [size: number]
}>()

const router = useRouter()

// 点击医院卡片，携带 hoscode 跳转医院详情
const goDetail = (hoscode: string) => {
  router.push({ path: '/hospital/register', query: { hoscode } })
}
</script>

<template>
  <div class="card">
    <el-empty
      v-if="hospitalArr.length === 0"
      description="没有找到符合条件的医院"
    />

    <el-card
      v-for="hospital in hospitalArr"
      :key="hospital.id"
      class="hospital-card"
      shadow="hover"
      @click="goDetail(hospital.hoscode)"
    >
      <div class="info">
        <div class="left">
          <h3 class="name">{{ hospital.hosname }}</h3>
          <div class="meta">
            <el-tag size="small" type="primary">
              {{ levelName[hospital.hostype] }}
            </el-tag>
            <span class="address">{{ hospital.address }}</span>
          </div>
        </div>
        <div class="right">
          <img :src="hospital.logoData" :alt="hospital.hosname" />
        </div>
      </div>
    </el-card>

    <el-pagination
      class="pagination"
      :current-page="pageNo"
      :page-size="pageSize"
      :page-sizes="[10, 20, 30, 40]"
      :total="total"
      :disabled="total === 0"
      layout="prev, pager, next, jumper, ->, sizes, total"
      @current-change="emit('update:pageNo', $event)"
      @size-change="emit('update:pageSize', $event)"
    />
  </div>
</template>

<style scoped lang="scss">
.card {
  .hospital-card {
    margin-bottom: 15px;
    cursor: pointer;

    .info {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .left {
        .name {
          font-size: 17px;
          font-weight: bold;
          margin-bottom: 10px;
        }

        .meta {
          display: flex;
          align-items: center;
          gap: 12px;

          .address {
            color: #999;
            font-size: 13px;
          }
        }
      }

      .right img {
        width: 60px;
        height: 60px;
      }
    }
  }

  .pagination {
    margin: 20px 0;
  }
}
</style>