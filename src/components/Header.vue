<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store/modules/user'

const router = useRouter()
const userStore = useUserStore()

// 退出登录
const logout = () => {
  userStore.logout()
  ElMessage.success('已退出登录')
  router.push('/home')
}
</script>

<template>
  <div class="header">
    <div class="content">
      <div class="logo" @click="router.push('/home')">
        <img src="/favicon.svg" alt="尚医通" />
        <div class="name">
          <h1>尚医通</h1>
          <p>预约挂号统一平台</p>
        </div>
      </div>

      <div class="right">
        <span class="help" @click="router.push('/help')">帮助中心</span>
        <el-divider direction="vertical" />
        <template v-if="userStore.userInfo">
          <span class="username" @click="router.push('/user')">{{
            userStore.userInfo.name
          }}</span>
          <el-divider direction="vertical" />
          <span @click="logout">退出登录</span>
        </template>
        <span v-else class="login" @click="userStore.showLogin()">
          登录 / 注册
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.header {
  position: sticky;
  top: 0;
  z-index: 100;
  background-color: #fff;
  border-bottom: 1px solid #ddd;

  .content {
    width: 1200px;
    height: 70px;
    margin: 0 auto;
    display: flex;
    justify-content: space-between;
    align-items: center;

    .logo {
      display: flex;
      align-items: center;
      gap: 10px;
      cursor: pointer;

      img {
        width: 44px;
        height: 44px;
      }

      .name {
        h1 {
          font-size: 22px;
          font-weight: bold;
          color: #409eff;
        }

        p {
          font-size: 12px;
          color: #999;
        }
      }
    }

    .right {
      display: flex;
      align-items: center;
      color: #666;

      span {
        cursor: pointer;

        &:hover {
          color: #409eff;
        }
      }
    }
  }
}
</style>