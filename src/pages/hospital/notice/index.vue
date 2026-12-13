<script setup lang="ts">
import { computed } from 'vue'
import { useDetailStore } from '@/store/modules/detail'

const detailStore = useDetailStore()
const bookingRule = computed(() => detailStore.hospitalInfo.bookingRule)
</script>

<template>
  <div class="notice" v-if="bookingRule">
    <h2>预约通知</h2>
    <p class="tip">
      预约挂号前请仔细阅读以下通知，放号时间：每日
      {{ bookingRule.releaseTime }}，停挂时间：{{ bookingRule.stopTime }}。
    </p>
    <ol>
      <li v-for="(item, index) in bookingRule.rule" :key="index">
        {{ item }}
      </li>
    </ol>
  </div>
</template>

<style scoped lang="scss">
.notice {
  h2 {
    font-size: 18px;
    font-weight: bold;
    margin-bottom: 12px;
  }

  .tip {
    color: #e6a23c;
    background-color: #fdf6ec;
    padding: 10px 15px;
    border-radius: 4px;
    margin-bottom: 18px;
  }

  ol {
    padding-left: 20px;
    list-style: decimal;

    li {
      margin-bottom: 12px;
      color: #666;
      line-height: 1.8;
    }
  }
}
</style>