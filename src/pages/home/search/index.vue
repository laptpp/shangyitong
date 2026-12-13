<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { reqHospitalInfo } from '@/api/home'

interface Suggestion {
  value: string
  hoscode: string
}

const router = useRouter()
const hosname = ref('')

// 关键字搜索医院
const querySearch = async (
  keyword: string,
  cb: (results: Suggestion[]) => void
) => {
  if (!keyword.trim()) {
    cb([])
    return
  }
  const result = await reqHospitalInfo(keyword.trim())
  if (result.code === 200) {
    cb(
      result.data.map((item) => ({
        value: item.hosname,
        hoscode: item.hoscode
      }))
    )
  } else {
    cb([])
  }
}

const onSelect = (item: Suggestion) => {
  router.push({ path: '/hospital/register', query: { hoscode: item.hoscode } })
}

const onSearch = async () => {
  if (!hosname.value.trim()) {
    ElMessage.warning('请输入医院名称')
    return
  }
  const result = await reqHospitalInfo(hosname.value.trim())
  if (result.code === 200 && result.data.length > 0) {
    router.push({
      path: '/hospital/register',
      query: { hoscode: result.data[0].hoscode }
    })
  } else {
    ElMessage.warning('没有找到相关医院')
  }
}
</script>

<template>
  <div class="search">
    <el-autocomplete
      v-model="hosname"
      :fetch-suggestions="querySearch"
      :trigger-on-focus="false"
      placeholder="请输入医院名称搜索"
      clearable
      class="input"
      @select="onSelect"
    >
      <template #prefix>
        <el-icon><Search /></el-icon>
      </template>
    </el-autocomplete>
    <el-button type="primary" icon="Search" @click="onSearch">搜索</el-button>
  </div>
</template>

<style scoped lang="scss">
.search {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin: 15px 0 20px;

  .input {
    width: 420px;
  }
}
</style>