<script setup lang="ts">
import carousel1 from '@/assets/images/carousel1.svg'
import carousel2 from '@/assets/images/carousel2.svg'
import carousel3 from '@/assets/images/carousel3.svg'

const banners = [carousel1, carousel2, carousel3]

// 常见科室静态展示
const commonDepartments = [
  '神经内科',
  '消化内科',
  '心血管内科',
  '呼吸内科',
  '骨科',
  '眼科',
  '耳鼻喉科',
  '口腔科',
  '皮肤科',
  '内分泌科',
  '妇科',
  '儿科'
]
</script>

<template>
  <div class="carousel">
    <el-carousel height="170px" :interval="4000" arrow="hover">
      <el-carousel-item v-for="(banner, index) in banners" :key="index">
        <img :src="banner" alt="平台宣传图" />
      </el-carousel-item>
    </el-carousel>

    <div class="department">
      <div class="title">
        <el-icon><OfficeBuilding /></el-icon>
        <span>常见科室</span>
      </div>
      <ul class="list">
        <li v-for="name in commonDepartments" :key="name">
          <span class="dot"></span>{{ name }}
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped lang="scss">
.carousel {
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 6px;
  }

  .department {
    margin-top: 20px;

    .title {
      display: flex;
      align-items: center;
      gap: 6px;
      font-weight: bold;
      color: #333;
      padding-bottom: 10px;
      border-bottom: 1px solid #eee;
    }

    .list {
      display: flex;
      flex-wrap: wrap;
      padding-top: 12px;

      li {
        width: 50%;
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 6px 0;
        color: #666;
        font-size: 13px;

        .dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background-color: #409eff;
        }
      }
    }
  }
}
</style>