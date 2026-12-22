import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

declare module 'vue-router' {
  interface RouteMeta {
    title: string
  }
}

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior() {
    return { top: 0 }
  },
  routes: [
    { path: '/', name: 'dashboard', component: () => import('@/views/DashboardView.vue'), meta: { title: '仪表盘' } },
    { path: '/plan', name: 'plan', component: () => import('@/views/PlanView.vue'), meta: { title: '计算' } },
    { path: '/diet', name: 'diet', component: () => import('@/views/DietView.vue'), meta: { title: '记录饮食' } },
    { path: '/weight', name: 'weight', component: () => import('@/views/WeightView.vue'), meta: { title: '体重记录' } },
    { path: '/settings', name: 'settings', component: () => import('@/views/SettingsView.vue'), meta: { title: '设置' } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.afterEach((to) => {
  if (!useAuthStore().user) return
  const title = typeof to.meta.title === 'string' ? to.meta.title : 'LEA'
  document.title = `${title} · LEA`
})
