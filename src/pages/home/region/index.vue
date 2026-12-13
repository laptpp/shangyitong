<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { reqHospitalLevelAndRegion } from '@/api/home'
import type { HospitalLevelAndRegion } from '@/api/home/type'

const emit = defineEmits<{
  changeRegion: [value: string]
}>()

const regionArr = ref<HospitalLevelAndRegion[]>([])
const activeValue = ref('')

onMounted(async () => {
  const result = await reqHospitalLevelAndRegion('Beijing')
  if (result.code === 200) {
    regionArr.value = result.data
  }
})

const changeRegion = (value: string) => {
  activeValue.value = value
  emit('changeRegion', value)
}
</script>

<template>
  <div class="region">
    <div class="title">所在地区：</div>
    <ul class="content">
      <li
        :class="{ active: activeValue === '' }"
        @click="changeRegion('')"
      >
        全部
      </li>
      <li
        v-for="region in regionArr"
        :key="region.value"
        :class="{ active: activeValue === region.value }"
        @click="changeRegion(region.value)"
      >
        {{ region.name }}
      </li>
    </ul>
  </div>
</template>

<style scoped lang="scss">
.region {
  display: flex;
  padding: 10px 0;
  color: #666;

  .title {
    width: 90px;
    flex-shrink: 0;
    font-weight: bold;
    color: #333;
  }

  .content {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 25px;

    li {
      cursor: pointer;

      &:hover {
        color: #409eff;
      }

      &.active {
        color: #409eff;
        font-weight: bold;
      }
    }
  }
}
</style>