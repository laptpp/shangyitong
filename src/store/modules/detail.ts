import { defineStore } from 'pinia'
import { ref } from 'vue'
import { reqHospitalDetail } from '@/api/hospital'
import type { HospitalDetail } from '@/api/hospital/type'

// 存储医院详情数据，供详情页各子路由共享
export const useDetailStore = defineStore('detail', () => {
  const hospitalInfo = ref<HospitalDetail>({} as HospitalDetail)

  const getHospitalDetail = async (hoscode: string) => {
    const result = await reqHospitalDetail(hoscode)
    if (result.code === 200) {
      hospitalInfo.value = result.data
    }
  }

  return { hospitalInfo, getHospitalDetail }
})