<script setup lang="ts">
import Header from './components/Header.vue'
import Footer from './components/Footer.vue'
import Login from './components/Login/index.vue'
</script>

<template>
  <div class="container">
    <!-- 顶部导航 -->
    <Header />

    <!-- 路由页面出口 -->
    <RouterView />

    <!-- 底部区域 -->
    <Footer />

    <!-- 全局登录对话框 -->
    <Login />
  </div>
</template>

<style scoped>
.container {
  width: 100%;
  min-height: 100vh;
}
</style>