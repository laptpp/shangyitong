<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import bannerImg from '@/assets/images/banner.png'
import { reqHospital } from '@/api/home'
import type { Hospital } from '@/api/home/type'
import Level from './level/index.vue'
import Region from './region/index.vue'
import Search from './search/index.vue'
import Card from './card/index.vue'
import Carousel from './carousel/index.vue'

const hospitalArr = ref<Hospital[]>([])
const pageNo = ref(1)
const pageSize = ref(10)
const total = ref(0)
const hostype = ref('')
const districtCode = ref('')

const getHospitalInfo = async () => {
  const result = await reqHospital(
    pageNo.value,
    pageSize.value,
    hostype.value,
    districtCode.value
  )
  if (result.code === 200) {
    hospitalArr.value = result.data.content
    total.value = result.data.totalElements
  }
}

onMounted(getHospitalInfo)

watch([pageNo, pageSize], getHospitalInfo)

// 等级 / 地区筛选变化：回到第一页重新查询
const changeLevel = (value: string) => {
  hostype.value = value
  pageNo.value = 1
  getHospitalInfo()
}

const changeRegion = (value: string) => {
  districtCode.value = value
  pageNo.value = 1
  getHospitalInfo()
}
</script>

<template>
  <div class="home">
    <div class="banner">
      <img :src="bannerImg" alt="尚医通 Banner" />
    </div>

    <div class="content">
      <div class="left">
        <Level @change-level="changeLevel" />
        <Region @change-region="changeRegion" />
        <Search />
        <Card
          v-model:page-no="pageNo"
          v-model:page-size="pageSize"
          :hospital-arr="hospitalArr"
          :total="total"
        />
      </div>
      <div class="right">
        <Carousel />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.home {
  .banner {
    width: 100%;
    height: 350px;
    overflow: hidden;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .content {
    width: 1200px;
    margin: 25px auto;
    display: flex;
    gap: 30px;

    .left {
      flex: 1;
      min-width: 0;
    }

    .right {
      width: 290px;
      flex-shrink: 0;
    }
  }
}
</style>