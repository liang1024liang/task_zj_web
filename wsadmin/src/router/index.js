import Vue from 'vue'
import i18n from '@/locale'
import Router from 'vue-router'

Vue.use(Router)
/* Layout */
import Layout from '@/layout'

/* Router Modules */
export const constantRoutes = [
  {
    path: '/redirect',
    component: Layout,
    hidden: true,
    children: [
      {
        path: '/redirect/:path(.*)',
        component: () => import('@/views/redirect/index')
      }
    ]
  },
  {
    path: '/login',
    component: () => import('@/views/login/index'),
    hidden: true,
  },
  {
    path: '/work-order-sharing',
    component: () => import('@/views/share/work-order-sharing'),
    hidden: true,
  },
  {
    path: '/404',
    component: () => import('@/views/error-page/404'),
    hidden: true
  },
  {
    path: '/401',
    component: () => import('@/views/error-page/401'),
    hidden: true
  },
  {
    path: '/',
    component: Layout,
    redirect: '/index',
    children: [
      {
        path: '/index',
        component: () => import('@/views/dashboard/index'),
        name: 'index',
        meta: { title: i18n.t('sys_m016'), icon: 'home', affix: true }
      }
    ]
  },
  {
    path: '/user',
    component: Layout,
    children: [
      {
        hidden: true,
        path: '/user-info',
        component: () => import('@/views/user/user-info'),
        name: 'user-info',
        meta: { title: i18n.t('sys_m020'), icon: 'dashboard' }
      },
      {
        hidden: true,
        path: '/change-password',
        component: () => import('@/views/user/change-password'),
        name: 'change-password',
        meta: { title: i18n.t('sys_m021'), icon: 'dashboard' }
      }
    ]
  }
]
export const asyncRoutes = [
  {
    path: '/storeroom',
    component: Layout,
    name: 'storeroom',
    meta: { title: i18n.t('sys_m017'),icon: 'account' },
    children: [
      // {
      //   path: '/warehouse',
      //   component: () => import('@/views/storeroom/warehouse'),
      //   name: 'warehouse',
      //   meta: {
      //     title: i18n.t('sys_m018'),
      //   }
      // },
      {
        path: '/whats-app-list',
        component: () => import('@/views/storeroom/whats-app-list'),
        name: 'whats-app-list',
        meta: {
          title: "账号管理(安卓终端)",
          icon: 'monitor'
        }
      },
      // {
      //   path: '/after-sales',
      //   component: () => import('@/views/storeroom/afterSales'),
      //   name: 'after-sales',
      //   meta: {
      //     title: '账号列表(售后终端)',
      //   }
      // },
      {
        hidden: true,
        path: '/shunt-link-list',
        component: () => import('@/views/storeroom/shunt-link-list'),
        name: 'shunt-link-list',
        meta: {
          title: '分流链接列表',
        }
      },
      {
        hidden: true,
        path: '/share-link-manage',
        component: () => import('@/views/storeroom/link_manage'),
        name: 'share-link-manage',
        meta: {
          title: '分享链接管理',
        }
      },
      {
        hidden: true,
        path: '/shunt-link-detail',
        component: () => import('@/views/storeroom/shunt-link-detail'),
        name: 'shunt-link-detail',
        meta: {
          title: '分流链接详情',
        }
      },
      {
        hidden: true,
        path: '/shunt-allocation-details',
        component: () => import('@/views/storeroom/shunt-allocation-details'),
        name: 'shunt-allocation-details',
        meta: {
          title: '分配详情',
        }
      },
      {
        hidden: true,
        path: '/shunt-link-fans-detail',
        component: () => import('@/views/storeroom/shunt-link-fans-detail'),
        name: 'shunt-link-fans-detail',
        meta: {
          title: '进粉详情',
        }
      },
      {
        hidden: true,
        path: '/modify-wa-profile',
        component: () => import('@/views/storeroom/modify-wa-profile'),
        name: 'modify-wa-profile',
        meta: {
          title: '修改WS资料',
        }
      },
      {
        hidden: true,
        path: '/modify-wa-logs',
        component: () => import('@/views/storeroom/modify-wa-logs'),
        name: 'modify-wa-logs',
        meta: {
          title: '修改WS资料日志',
        }
      }
    ]
  },
  {
    path: '/task',
    component: Layout,
    name: 'task',
    meta: { title: i18n.t('sys_m031'),icon: 'task' },
    children: [
      {
        path: '/whats-group-list',
        component: () => import('@/views/task/whats-group-list'),
        name: 'whats-group-list',
        meta: {
          title: i18n.t('sys_m033'),
        }
      },
      {
        hidden: true,
        path: '/create-was-task',
        component: () => import('@/views/task/create-was-task'),
        name: 'create-was-task',
        meta: {
          title: i18n.t('sys_g123'),
        }
      },
      {
        hidden: true,
        path: '/task-detail',
        component: () => import('@/views/task/task-detail'),
        name: 'task-detail',
        meta: {
          title: i18n.t('sys_m035'),
        }
      },
      {
        hidden: true,
        path: '/create-was-haveno',
        component: () => import('@/views/task/create-rais-task'),
        name: 'create-was-haveno',
        meta: {
          title: i18n.t('sys_m036'),
        }
      },
      // {
      //   path: '/wa-pull-group',
      //   component: () => import('@/views/task/wa-pull-group'),
      //   name: 'wa-pull-group',
      //   meta: {
      //     title: i18n.t('sys_m037') + i18n.t('sys_q126')
      //   }
      // },
      {
        hidden: true,
        path: '/wa-saute-group',
        component: () => import('@/views/task/wa-saute-group'),
        name: 'wa-saute-group',
        meta: {
          title: i18n.t('sys_g143')
        }
      },
      {
        hidden: true,
        path: '/wa-add-group',
        component: () => import('@/views/task/wa-add-group'),
        name: 'wa-add-group',
        meta: {
          title: i18n.t('sys_m038')
        }
      },
      {
        hidden: true,
        path: '/wa-auto-detail',
        component: () => import('@/views/task/wa-auto-detail'),
        name: 'wa-auto-detail',
        meta: {
          title: i18n.t('sys_m039'),
        }
      },
      {
        hidden: true,
        path: '/wa-group-detail',
        component: () => import('@/views/task/wa-group-detail'),
        name: 'wa-group-detail',
        meta: {
          title: i18n.t('sys_m039'),
        }
      },
      // {
      //   path: '/ws-group-task',
      //   component: () => import('@/views/task/ws-group-task'),
      //   name: 'ws-group-task',
      //   meta: {
      //     title: i18n.t('sys_m040'),
      //   }
      // },
      {
        hidden: true,
        path: '/ws-add-group',
        component: () => import('@/views/task/ws-add-group'),
        name: 'ws-add-group',
        meta: {
          title: i18n.t('sys_m038')
        }
      },
    ]
  },
  {
    path: '/data',
    component: Layout,
    name: 'data',
    meta: { title: i18n.t('sys_m041'),icon: 'data-packet' },
    children: [
      {
        path: '/wa-list',
        component: () => import('@/views/data/wa-list'),
        name: 'wa-list',
        meta: {
          title: i18n.t('sys_m042'),
        }
      }
    ]
  },
  // {
  //   path: '/config',
  //   component: Layout,
  //   redirect: '/config/sysConfig',
  //   name: 'sysConfig',
  //   meta: { title: i18n.t('sys_m043'),icon: 'settings' },
  //   children: [
  //     {
  //       path: '/sysConfig',
  //       component: () => import('@/views/config/sysConfig'),
  //       name: 'sysConfig',
  //       meta: {
  //         title: i18n.t('sys_l124'),
  //       }
  //     }
  //   ]
  // },
  {
    path: '/content',
    component: Layout,
    name: 'content',
    meta: { title: i18n.t('sys_m045'),icon: 'folder' },
    children: [
      {
        path: '/material',
        component: () => import('@/views/content/material'),
        name: 'material',
        meta: {
          title: i18n.t('sys_m046'),
        }
      }
    ]
  },
  {
    path: '/permission',
    component: Layout,
    name: 'permission',
    meta: {
      title: i18n.t('sys_m049'),
      icon: 'settings',
    },
    children: [
      {
        path: '/userManage',
        component: () => import('@/views/permission/userManage'),
        name: 'userManage',
        meta: {
          title: i18n.t('sys_m050'),
        }
      },
      {
        path: '/roleManage',
        component: () => import('@/views/permission/roleManage'),
        name: 'roleManage',
        meta: {
          title: i18n.t('sys_m051'),
        }
      },
      {
        path: '/menuManage',
        component: () => import('@/views/permission/menuManage'),
        name: 'menuManage',
        meta: {
          title: i18n.t('sys_m052')
        }
      },
      // {
      //   path: '/logManage',
      //   component: () => import('@/views/permission/logManage'),
      //   name: 'logManage',
      //   meta: {
      //     title: '日志管理'
      //   }
      // },
    ]
  },
  { path: '*', redirect: '/404', hidden: true }
]

const createRouter = () => new Router({
  // mode: 'history', // require service support
  scrollBehavior: () => ({ y: 0 }),
  routes: constantRoutes
})

const router = createRouter()
export function resetRouter() {
  const newRouter = createRouter()
  router.matcher = newRouter.matcher // reset router
}

export default router
