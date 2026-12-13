<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { reqHospitalLevelAndRegion } from '@/api/home'
import type { HospitalLevelAndRegion } from '@/api/home/type'

const emit = defineEmits<{
  changeLevel: [value: string]
}>()

const levelArr = ref<HospitalLevelAndRegion[]>([])
const activeValue = ref('')

onMounted(async () => {
  const result = await reqHospitalLevelAndRegion('Hostype')
  if (result.code === 200) {
    levelArr.value = result.data
  }
})

const changeLevel = (value: string) => {
  activeValue.value = value
  emit('changeLevel', value)
}
</script>

<template>
  <div class="level">
    <div class="title">医院等级：</div>
    <ul class="content">
      <li
        :class="{ active: activeValue === '' }"
        @click="changeLevel('')"
      >
        全部
      </li>
      <li
        v-for="level in levelArr"
        :key="level.value"
        :class="{ active: activeValue === level.value }"
        @click="changeLevel(level.value)"
      >
        {{ level.name }}
      </li>
    </ul>
  </div>
</template>

<style scoped lang="scss">
.level {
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