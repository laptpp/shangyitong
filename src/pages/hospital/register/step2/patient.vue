<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { User, Edit } from '@element-plus/icons-vue'
import { reqPatientList } from '@/api/user'
import type { PatientInfo } from '@/api/user/type'
import { useUserStore } from '@/store/modules/user'

const router = useRouter()
const userStore = useUserStore()

const patientList = ref<PatientInfo[]>([])

// 当前选中的就诊人
const checkedPatient = computed(
  () => patientList.value.find((item) => item.checked) ?? ({} as PatientInfo)
)

const getPatients = async () => {
  const result = await reqPatientList()
  if (result.code === 200) {
    patientList.value = result.data.map((item) => ({ ...item, checked: false }))
  }
}

// 单选：点谁谁选中，其余取消
const checkPatient = (item: PatientInfo) => {
  patientList.value.forEach((p) => {
    p.checked = p.id === item.id ? !p.checked : false
  })
}

// 添加就诊人
const goPatient = () => {
  router.push('/user/patient')
}

onMounted(() => {
  if (userStore.token) getPatients()
})

defineExpose({ checkedPatient })
</script>

<template>
  <div class="patient">
    <div class="header">
      <h2>请点击选择就诊人</h2>
      <el-button type="success" :icon="User" @click="goPatient">
        添加就诊人
      </el-button>
    </div>

    <!-- 未登录提示 -->
    <div v-if="!userStore.token" class="login-tip">
      <p>请先登录后选择就诊人</p>
      <el-button type="primary" @click="userStore.showLogin()">去登录</el-button>
    </div>

    <div v-else class="cards">
      <div
        v-for="item in patientList"
        :key="item.id"
        class="card"
        :class="{ checked: item.checked }"
        @click="checkPatient(item)"
      >
        <div class="card-header">
          <span class="insure">{{ item.isInsure === 1 ? '医保' : '自费' }}</span>
          <span class="name">{{ item.name }}</span>
          <el-icon class="edit"><Edit /></el-icon>
        </div>
        <table class="info">
          <tr><td>证件类型：</td><td>{{ item.param.certificatesTypeString }}</td></tr>
          <tr><td>证件号码：</td><td>{{ item.certificatesNo }}</td></tr>
          <tr><td>用户性别：</td><td>{{ item.sex === 1 ? '男' : '女' }}</td></tr>
          <tr><td>出生日期：</td><td>{{ item.birthdate }}</td></tr>
          <tr><td>手机号码：</td><td>{{ item.phone }}</td></tr>
          <tr><td>婚姻状况：</td><td>{{ item.isMarry === 1 ? '已婚' : '未婚' }}</td></tr>
          <tr>
            <td>当前住址：</td>
            <td>{{ item.param.provinceString }}/{{ item.param.cityString }}/{{ item.param.districtString }}</td>
          </tr>
          <tr><td>详细地址：</td><td>{{ item.param.fullAddress }}</td></tr>
        </table>
        <div v-if="item.checked" class="stamp">已选择</div>
      </div>
      <p v-if="!patientList.length" class="empty">当前账号下暂无就诊人</p>
    </div>
  </div>
</template>

<style scoped lang="scss">
// 老式网站风格：直角表格卡片、实线边框
.patient {
  border: 1px solid #ddd;

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 15px;
    background-color: #f5f5f5;
    border-bottom: 1px solid #ddd;

    h2 {
      font-size: 16px;
      font-weight: bold;
    }
  }

  .login-tip {
    padding: 40px 0;
    text-align: center;
    color: #666;

    p {
      margin-bottom: 15px;
    }
  }

  .cards {
    display: flex;
    flex-wrap: wrap;
    gap: 15px;
    padding: 15px;
  }

  .card {
    position: relative;
    width: calc(33.33% - 10px);
    border: 1px solid #ccc;
    cursor: pointer;
    overflow: hidden;

    &.checked {
      border: 2px solid #409eff;
    }

    .card-header {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      background-color: #e5e5e5;
      border-bottom: 1px solid #ccc;

      .insure {
        padding: 0 5px;
        background-color: #fff;
        font-size: 12px;
      }

      .name {
        font-size: 15px;
        font-weight: bold;
      }

      .edit {
        margin-left: auto;
        color: #409eff;
      }
    }

    .info {
      width: 100%;
      font-size: 12px;
      color: #666;

      td {
        padding: 5px 10px;
        border-bottom: 1px solid #eee;
        vertical-align: top;

        &:first-child {
          width: 70px;
          color: #999;
          white-space: nowrap;
        }
      }
    }

    // 选中印章（斜盖章效果）
    .stamp {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 120px;
      height: 120px;
      margin: -60px 0 0 -60px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px dashed rgba(255, 0, 0, 0.3);
      border-radius: 50%;
      color: rgba(255, 0, 0, 0.35);
      font-size: 20px;
      transform: rotate(-30deg);
      pointer-events: none;
    }
  }

  .empty {
    padding: 20px;
    color: #999;
  }
}
</style>