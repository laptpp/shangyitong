<script setup lang="ts">
import { computed } from 'vue'
import { useDetailStore } from '@/store/modules/detail'
import { levelName } from '@/utils/dict'

const detailStore = useDetailStore()
const hospital = computed(() => detailStore.hospitalInfo.hospital)
</script>

<template>
  <div class="detail" v-if="hospital">
    <h2 class="name">{{ hospital.hosname }}</h2>
    <el-tag size="small" type="primary">
      {{ levelName[hospital.hostype] }}
    </el-tag>

    <div class="section">
      <h3><el-icon><Location /></el-icon>医院地址</h3>
      <p>{{ hospital.address }}</p>
    </div>

    <div class="section">
      <h3><el-icon><Van /></el-icon>交通路线</h3>
      <p>{{ hospital.route }}</p>
    </div>

    <div class="section">
      <h3><el-icon><Document /></el-icon>医院介绍</h3>
      <p class="intro">{{ hospital.intro }}</p>
    </div>
  </div>
</template>

<style scoped lang="scss">
.detail {
  .name {
    font-size: 20px;
    font-weight: bold;
    margin-bottom: 8px;
  }

  .section {
    margin-top: 25px;

    h3 {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 15px;
      font-weight: bold;
      margin-bottom: 10px;
      color: #333;
    }

    p {
      color: #666;
      line-height: 1.8;
    }

    .intro {
      text-indent: 2em;
    }
  }
}
</style>