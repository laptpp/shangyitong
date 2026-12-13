<script setup lang="ts">
import { watch } from 'vue'
import { useRoute } from 'vue-router'
import { useDetailStore } from '@/store/modules/detail'

const route = useRoute()
const detailStore = useDetailStore()

// 进入医院详情时按 hoscode 拉取数据存入 pinia
watch(
  () => route.query.hoscode,
  (hoscode) => {
    if (route.path.startsWith('/hospital') && hoscode) {
      detailStore.getHospitalDetail(hoscode as string)
    }
  },
  { immediate: true }
)

const menus = [
  { path: '/hospital/register', title: '预约挂号' },
  { path: '/hospital/detail', title: '医院详情' },
  { path: '/hospital/notice', title: '预约通知' },
  { path: '/hospital/close', title: '停诊信息' },
  { path: '/hospital/query', title: '查询/取消挂号' }
]
</script>

<template>
  <div class="hospital">
    <div class="menu">
      <ul>
        <li v-for="menu in menus" :key="menu.path">
          <RouterLink
            :to="{ path: menu.path, query: route.query }"
            :class="{
              active:
                route.path === menu.path ||
                route.path.startsWith(menu.path + '/')
            }"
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
</template>

<style scoped lang="scss">
.hospital {
  width: 1200px;
  margin: 25px auto;
  display: flex;
  gap: 30px;

  .menu {
    width: 130px;
    flex-shrink: 0;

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