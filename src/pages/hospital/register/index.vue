<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDetailStore } from '@/store/modules/detail'
import { useUserStore } from '@/store/modules/user'
import { levelName } from '@/utils/dict'
import type { Department } from '@/api/hospital/type'

const route = useRoute()
const router = useRouter()
const detailStore = useDetailStore()
const userStore = useUserStore()

const hospital = computed(() => detailStore.hospitalInfo.hospital)
const bookingRule = computed(() => detailStore.hospitalInfo.bookingRule)
const department = computed(() => detailStore.hospitalInfo.department ?? [])

// 挂号规则对话框
const dialogVisible = ref(false)

// 科室手风琴：左侧大科室，右侧展示对应子科室
const currentIndex = ref(0)

// 点击子科室：未登录先弹登录框，已登录进入选择日期
const goRegister = (child: Department) => {
  if (!userStore.token) {
    userStore.showLogin()
  } else {
    router.push({
      path: '/hospital/register/step1',
      query: { hoscode: route.query.hoscode, depcode: child.depcode }
    })
  }
}
</script>

<template>
  <!-- 子路由：选择日期 / 确认挂号 -->
  <RouterView v-if="route.path !== '/hospital/register'" />

  <div v-else class="register">
    <!-- 医院基本信息 -->
    <div class="info">
      <img
        v-if="hospital"
        class="logo"
        :src="hospital.logoData"
        :alt="hospital.hosname"
      />
      <div class="detail" v-if="hospital">
        <div class="name">
          <h2>{{ hospital.hosname }}</h2>
          <el-tag size="small" type="primary">
            {{ levelName[hospital.hostype] }}
          </el-tag>
        </div>
        <p class="address">{{ hospital.address }}</p>
      </div>
    </div>

    <!-- 挂号规则 -->
    <div class="rule" v-if="bookingRule">
      <div class="rule-header">
        <span class="title">预约挂号规则</span>
        <el-button type="primary" link @click="dialogVisible = true">
          具体规则
        </el-button>
      </div>
      <ul class="rule-brief">
        <li>预约周期：{{ bookingRule.cycle }} 天</li>
        <li>放号时间：{{ bookingRule.releaseTime }}</li>
        <li>停挂时间：{{ bookingRule.stopTime }}</li>
        <li>退号时间：就诊前一日 {{ bookingRule.quitTime }} 前</li>
      </ul>
    </div>

    <el-dialog
      v-model="dialogVisible"
      title="预约挂号规则"
      width="620px"
    >
      <div v-if="bookingRule" class="rule-dialog">
        <p>
          本院预约周期为 <b>{{ bookingRule.cycle }}</b> 天，每日
          <b>{{ bookingRule.releaseTime }}</b> 放号，
          <b>{{ bookingRule.stopTime }}</b> 停止预约当日号源；
          如需退号请于就诊前一日 <b>{{ bookingRule.quitTime }}</b> 前操作。
        </p>
        <ol>
          <li v-for="(item, index) in bookingRule.rule" :key="index">
            {{ item }}
          </li>
        </ol>
      </div>
    </el-dialog>

    <!-- 医院科室 -->
    <div class="department" v-if="department.length">
      <h3 class="dep-title">选择科室</h3>
      <div class="content">
        <ul class="big">
          <li
            v-for="(dep, index) in department"
            :key="dep.depcode"
            :class="{ active: currentIndex === index }"
            @click="currentIndex = index"
          >
            {{ dep.depname }}
          </li>
        </ul>
        <div class="small">
          <ul>
            <li
              v-for="child in department[currentIndex]?.children"
              :key="child.depcode"
              @click="goRegister(child)"
            >
              {{ child.depname }}
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.register {
  .info {
    display: flex;
    align-items: center;
    gap: 18px;
    padding-bottom: 20px;
    border-bottom: 1px solid #eee;

    .logo {
      width: 80px;
      height: 80px;
    }

    .detail {
      .name {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 8px;

        h2 {
          font-size: 20px;
          font-weight: bold;
        }
      }

      .address {
        color: #999;
        font-size: 13px;
      }
    }
  }

  .rule {
    margin-top: 20px;
    padding: 15px 20px;
    background-color: #f8fbff;
    border: 1px solid #e3f0ff;
    border-radius: 6px;

    .rule-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 10px;

      .title {
        font-weight: bold;
      }
    }

    .rule-brief {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 30px;
      color: #666;
      font-size: 13px;
    }
  }

  .department {
    margin-top: 25px;

    .dep-title {
      font-size: 16px;
      font-weight: bold;
      margin-bottom: 15px;
    }

    .content {
      display: flex;
      border: 1px solid #eee;
      border-radius: 6px;
      overflow: hidden;
      min-height: 320px;

      .big {
        width: 140px;
        flex-shrink: 0;
        background-color: #f7f8fa;

        li {
          padding: 13px 0;
          text-align: center;
          color: #666;
          cursor: pointer;

          &:hover {
            color: #409eff;
          }

          &.active {
            color: #409eff;
            font-weight: bold;
            background-color: #fff;
            border-left: 3px solid #409eff;
          }
        }
      }

      .small {
        flex: 1;
        padding: 15px 20px;

        ul {
          display: flex;
          flex-wrap: wrap;

          li {
            width: 33.33%;
            padding: 9px 5px;
            color: #666;
            font-size: 13px;
            cursor: pointer;

            &:hover {
              color: #409eff;
            }
          }
        }
      }
    }
  }
}

.rule-dialog {
  p {
    color: #666;
    margin-bottom: 12px;
  }

  ol {
    padding-left: 20px;
    list-style: decimal;

    li {
      margin-bottom: 8px;
      color: #666;
      line-height: 1.6;
    }
  }
}
</style>