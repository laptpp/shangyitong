<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { reqUserInfo, reqUpdateUser } from '@/api/user'
import type { AuthUserInfo } from '@/api/user/type'
import { useUserStore } from '@/store/modules/user'

const userStore = useUserStore()

const info = ref<AuthUserInfo | null>(null)
const name = ref('')
const saving = ref(false)

const getUserInfo = async () => {
  const result = await reqUserInfo()
  if (result.code === 200) {
    info.value = result.data
    name.value = result.data.name
  }
}

// 证件号打码显示
const maskNo = (no: string) =>
  no ? `${no.slice(0, 6)}********${no.slice(-4)}` : ''

const saveName = async () => {
  const value = name.value.trim()
  if (!value) {
    ElMessage.warning('昵称不能为空')
    return
  }
  saving.value = true
  const result = await reqUpdateUser(value)
  saving.value = false
  if (result.code === 200) {
    ElMessage.success('修改成功')
    // 同步仓库与本地存档，顶部导航的昵称跟着变
    if (userStore.userInfo) {
      userStore.userInfo.name = value
      localStorage.setItem('USER', JSON.stringify(userStore.userInfo))
    }
    if (info.value) info.value.name = value
  } else {
    ElMessage.error(result.message)
  }
}

onMounted(getUserInfo)
</script>

<template>
  <div class="page">
    <h2>帐号信息</h2>

    <table v-if="info" class="info">
      <tr>
        <td class="label">昵称</td>
        <td>
          <div class="name-row">
            <el-input v-model="name" maxlength="20" class="name-input" />
            <el-button type="primary" :loading="saving" @click="saveName">
              保存
            </el-button>
          </div>
        </td>
      </tr>
      <tr>
        <td class="label">手机号</td>
        <td>{{ info.phone || '未绑定（微信登录）' }}</td>
      </tr>
      <tr>
        <td class="label">实名认证</td>
        <td>
          <el-tag v-if="info.authStatus === 1" type="success">已认证</el-tag>
          <template v-else>
            <el-tag type="info">未认证</el-tag>
            <RouterLink class="auth-link" to="/user/certification">
              去认证
            </RouterLink>
          </template>
        </td>
      </tr>
      <tr v-if="info.authStatus === 1">
        <td class="label">证件号码</td>
        <td>{{ maskNo(info.certificatesNo) }}</td>
      </tr>
    </table>
    <p v-else class="loading">加载中...</p>
  </div>
</template>

<style scoped lang="scss">
.page {
  h2 {
    font-size: 16px;
    font-weight: bold;
    padding-bottom: 10px;
    border-bottom: 1px solid #ddd;
    margin-bottom: 15px;
  }

  .info {
    width: 100%;
    border: 1px solid #ddd;
    border-collapse: collapse;
    font-size: 13px;

    td {
      padding: 12px 10px;
      border: 1px solid #ddd;

      &.label {
        width: 100px;
        background-color: #fafafa;
        color: #909399;
        text-align: right;
      }
    }
  }

  .name-row {
    display: flex;
    gap: 10px;

    .name-input {
      width: 220px;
    }
  }

  .auth-link {
    margin-left: 10px;
    color: #409eff;
    text-decoration: underline;
  }

  .loading {
    padding: 40px;
    text-align: center;
    color: #999;
  }
}

// 老式网站风格：直角输入框和按钮
:deep(.el-input__wrapper),
:deep(.el-button) {
  border-radius: 0;
}
</style>