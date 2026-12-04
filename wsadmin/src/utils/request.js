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
 *     baseUrl = /api   （浏览器只看到 /api，实际由 devServer.proxy 转发）
 *
 * 生产环境：
 *     baseUrl = 真实后端地址（直接请求，不走代理）
 *
 */
const baseUrl = process.env.NODE_ENV === 'production' ? `${process.env.VUE_APP_BASE_PATH}${process.env.VUE_APP_SERVER_PORT ? ':' + process.env.VUE_APP_SERVER_PORT : ''}` : '/api'

// 真实后端地址（开发环境也拿得到，用于日志/调试/展示）
export const realBaseUrl = process.env.VUE_APP_BASE_PATH
  ? `${process.env.VUE_APP_BASE_PATH}${process.env.VUE_APP_SERVER_PORT ? ':' + process.env.VUE_APP_SERVER_PORT : ''}`
  : ''

// 是否走了本地代理
export const isProxy = process.env.NODE_ENV !== 'production'

// 打印当前实际请求的后端地址和端口
console.info(
  `%c[接口配置] ${isProxy ? '本地代理模式' : '直连模式'}`,
  'color:#409eff;font-weight:bold',
  `\n  浏览器请求地址: ${location.origin}${baseUrl}`,
  `\n  实际后端地址  : ${realBaseUrl || '(未配置 VUE_APP_BASE_PATH)'}`,
  `\n  后端端口      : ${process.env.VUE_APP_SERVER_PORT || '(默认 80/443)'}`,
  `\n  WebSocket     : ${process.env.VUE_APP_BASE_WS || '(未配置)'}`
)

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

    // 调试用：打印每个请求最终打到哪里（开发环境把 /api 还原成真实地址）
    if (process.env.NODE_ENV !== 'production') {
      const fullUrl = config.url.startsWith('http')
        ? config.url
        : `${realBaseUrl}${config.url.replace(/^\/api/, '')}`
      console.log(
        `%c→ ${(config.method || 'get').toUpperCase()}`,
        'color:#67c23a;font-weight:bold',
        ` ${fullUrl}`
      )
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
