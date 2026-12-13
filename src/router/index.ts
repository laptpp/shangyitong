import { createRouter, createWebHistory } from 'vue-router'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/home'
    },
    {
      path: '/home',
      component: () => import('@/pages/home/index.vue'),
      meta: { title: '首页' }
    },
    {
      path: '/help',
      component: () => import('@/pages/help/index.vue'),
      meta: { title: '帮助中心' }
    },
    {
      // 医院详情：左侧菜单 + 子路由
      path: '/hospital',
      component: () => import('@/pages/hospital/index.vue'),
      redirect: '/hospital/register',
      children: [
        {
          path: 'register',
          component: () => import('@/pages/hospital/register/index.vue'),
          meta: { title: '预约挂号' },
          children: [
            {
              // 选择就诊日期与号源
              path: 'step1',
              component: () => import('@/pages/hospital/register/step1/index.vue'),
              meta: { title: '预约挂号' }
            },
            {
              // 选择就诊人与确认挂号
              path: 'step2',
              component: () => import('@/pages/hospital/register/step2/index.vue'),
              meta: { title: '确认挂号' }
            }
          ]
        },
        {
          path: 'detail',
          component: () => import('@/pages/hospital/detail/index.vue'),
          meta: { title: '医院详情' }
        },
        {
          path: 'notice',
          component: () => import('@/pages/hospital/notice/index.vue'),
          meta: { title: '预约通知' }
        },
        {
          path: 'close',
          component: () => import('@/pages/hospital/close/index.vue'),
          meta: { title: '停诊信息' }
        },
        {
          path: 'query',
          component: () => import('@/pages/hospital/query/index.vue'),
          meta: { title: '查询/取消挂号' }
        }
      ]
    },
    {
      // 会员中心
      path: '/user',
      component: () => import('@/pages/user/index.vue'),
      redirect: '/user/order',
      meta: { title: '会员中心' },
      children: [
        {
          path: 'certification',
          component: () => import('@/pages/user/certification/index.vue'),
          meta: { title: '实名认证' }
        },
        {
          path: 'order',
          component: () => import('@/pages/user/order/index.vue'),
          meta: { title: '挂号订单' }
        },
        {
          path: 'patient',
          component: () => import('@/pages/user/patient/index.vue'),
          meta: { title: '就诊人管理' }
        },
        {
          path: 'profile',
          component: () => import('@/pages/user/profile/index.vue'),
          meta: { title: '帐号信息' }
        },
        {
          path: 'feedback',
          component: () => import('@/pages/user/feedback/index.vue'),
          meta: { title: '意见反馈' }
        }
      ]
    }
  ],
  scrollBehavior() {
    return { top: 0 }
  }
})

// 进度条不转圈，只留顶部细条
NProgress.configure({ showSpinner: false })

// 路由鉴权：会员中心必须登录，其余页面对游客开放
router.beforeEach((to, _from, next) => {
  NProgress.start()
  const token = localStorage.getItem('TOKEN')
  if (to.path.startsWith('/user') && !token) {
    next('/home')
    return
  }
  next()
})

router.afterEach((to) => {
  NProgress.done()
  const title = to.meta.title as string | undefined
  document.title = title ? `${title} - 尚医通` : '尚医通 - 预约挂号统一平台'
})

export default router