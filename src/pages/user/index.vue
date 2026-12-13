<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()

const menus = [
  { path: '/user/certification', title: '实名认证' },
  { path: '/user/order', title: '挂号订单' },
  { path: '/user/patient', title: '就诊人管理' },
  { path: '/user/profile', title: '帐号信息' },
  { path: '/user/feedback', title: '意见反馈' }
]
</script>

<template>
  <div class="user">
    <el-breadcrumb separator=">">
      <el-breadcrumb-item :to="{ path: '/home' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>会员中心</el-breadcrumb-item>
    </el-breadcrumb>

    <div class="content">
      <div class="menu">
        <h2>会员中心</h2>
        <ul>
          <li v-for="menu in menus" :key="menu.path">
            <RouterLink
              :to="menu.path"
              :class="{ active: route.path.startsWith(menu.path) }"
            >
              {{ menu.title }}
            </RouterLink>
          </li>
        </ul>
      </div>

      <div class="main">
        <RouterView />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.user {
  width: 1200px;
  margin: 25px auto;

  .content {
    display: flex;
    gap: 30px;
    margin-top: 20px;
  }

  .menu {
    width: 130px;
    flex-shrink: 0;

    h2 {
      font-size: 16px;
      font-weight: bold;
      margin-bottom: 10px;
    }

    li {
      margin-bottom: 5px;

      a {
        display: block;
        padding: 10px 12px;
        color: #666;
        border-radius: 4px;

        &:hover {
          color: #409eff;
        }

        &.active {
          color: #409eff;
          font-weight: bold;
          background-color: #ecf5ff;
        }
      }
    }
  }

  .main {
    flex: 1;
    min-width: 0;
  }
}
</style>