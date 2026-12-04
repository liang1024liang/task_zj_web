import { asyncRoutes, constantRoutes } from '@/router'
import { adminmenu } from '@/api/login'

export function filterAsyncRoutes(asyncRouter,routers){
  return asyncRouter.filter(item =>{
    if (routers.includes(item.path)||item.hidden) {
      if (item.children && item.children.length > 0) {
        // console.log(item.children);
        item.children = filterAsyncRoutes(item.children,routers)
      }
      return true
    }
  })
}

export function filterAllMenu(menuList,router=[]){
  menuList.forEach(item =>{
    router.push(item.path);
    if (item.children && item.children.length > 0) {
      filterAllMenu(item.children,router);
    }
  })
  return router;
}

const state = {
  roles:"",
  userMenu:[],
  routes: [],
  addRoutes: []
}

const mutations = {
  SET_ROUTES: (state, routes) => {
    let rolesRouter = [];
    let userMenu = filterAllMenu(state.userMenu);
    if (state.roles !== "admin"&&state.roles !== "lucky888") {
      rolesRouter = filterAsyncRoutes(asyncRoutes,userMenu);
    }else{
      rolesRouter = routes;
    }
    // 用后端返回的 title 覆盖本地路由的 title
    state.addRoutes = rolesRouter
    state.routes = [...constantRoutes,...rolesRouter]
  },
  SET_MENU: (state, menu) => {
    state.userMenu = menu
  },
  SET_ROLE: (state, role) => {
    state.roles = role
  }
}

const actions = {
  async generateRoutes({ commit }, roles) {
    let { data } = await adminmenu({});
    let userMenu = data.memu || [];
    return new Promise(resolve => {
      commit('SET_ROLE', roles)
      commit('SET_MENU', userMenu)
      let accessedRoutes = asyncRoutes || []
      commit('SET_ROUTES', accessedRoutes)
      resolve(accessedRoutes)
    })
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
