import axios from 'axios'
import i18n from '@/locale'
import { MessageBox, Message } from 'element-ui'
import store from '@/store'
import { getToken } from '@/utils/auth'

/**
 * ---------------------------
 * ① 动态构建 BaseURL
 * ---------------------------
 *
 * 开发环境：
 *     baseUrl = /api
 *
 */
const baseUrl = process.env.NODE_ENV === 'production' ? `${process.env.VUE_APP_BASE_PATH}${process.env.VUE_APP_SERVER_PORT ? ':' + process.env.VUE_APP_SERVER_PORT : ''}` : '/api'
console.log(process.env);
console.log(baseUrl);
// 创建独立实例，不污染全局 axios
const service = axios.create({
  baseURL: baseUrl,
  timeout: 5 * 60 * 1000,
  headers: {
    'Content-Type': 'application/json'
  }
})

/**
 * ② 请求拦截器
 */
service.interceptors.request.use((config) => {
    /**
     * ---------------------------
     * Token 处理：拼接在 URL 上
     * ---------------------------
     */
    if (getToken()) {
      const joinChar = config.url.includes('?') ? '&' : '?'
      config.url += `${joinChar}token=${getToken()}`
    }

    /**
     * ---------------------------
     * GET 请求转换 data => params
     * ---------------------------
     */
    if (config.method.toLowerCase() === 'get' && config.data) {
      config.params = config.data
      delete config.data
    }

    return config
  },
  (error) => Promise.reject(error)
)

/**
 * ③ 响应拦截器
 */
service.interceptors.response.use(
  (response) => {
    const res = response.data

    if (res.code === 0) {
      return res
    }

    /**
     * ---------------------------
     * 全局错误提示（Element-UI）
     * ---------------------------
     */
    Message({
      message: res.msg || 'Error',
      type: 'error',
      duration: 5000
    })

    /**
     * ---------------------------
     * Token 失效处理
     * ---------------------------
     */
    if (res.code === 401 || res.code === 50012 || res.code === 50014) {
      MessageBox.confirm(i18n.t('sys_l010'), i18n.t('sys_l013'), {
        confirmButtonText: i18n.t('sys_c024'),
        closeOnClickModal: false,
        showCancelButton: false,
        showClose: false,
        type: 'warning'
      }).then(() => {
        store.dispatch('user/resetToken').then(() => {
          location.reload()
        })
      })
    }

    return res
  },
  (error) => {
    console.error('Axios Error:', error)

    Message({
      message: error.message || 'Request Error',
      type: 'error',
      duration: 5000
    })

    return Promise.reject(error)
  }
)

export default service
