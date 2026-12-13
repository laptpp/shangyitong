<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

// 倒计时组件：从 countdown 秒倒数到 0，通知父组件
const props = withDefaults(defineProps<{ countdown?: number }>(), {
  countdown: 5
})
const emit = defineEmits<{ finish: [] }>()

const time = ref(props.countdown)
let timer: number

onMounted(() => {
  timer = window.setInterval(() => {
    time.value--
    if (time.value <= 0) {
      window.clearInterval(timer)
      emit('finish')
    }
  }, 1000)
})

onUnmounted(() => window.clearInterval(timer))
</script>

<template>
  <span>{{ time }}s 后重新获取</span>
</template>