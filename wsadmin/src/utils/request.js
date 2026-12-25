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
 * 生产/打包环境（NODE_ENV=production，含 .env.new_test 等自定义 mode）：
 *     baseUrl = VUE_APP_BASE_PATH + ':' + VUE_APP_SERVER_PORT
 *     例：new_test => http://54.151.169.180:6040
 *     接口完整拼成 http://54.151.169.180:6040/sendmsg/addsendmsgtask
 *     注意 6050 只是前端页面端口，接口不能走 6050，除非前置机另配 /api 反代到 6040。
 *
 */
const baseUrl = process.env.NODE_ENV === 'production' ? `${process.env.VUE_APP_BASE_PATH}${process.env.VUE_APP_SERVER_PORT ? ':' + process.env.VUE_APP_SERVER_PORT : ''}` : '/api'

// 创建独立实例，不污染全局 axios
const service = axios.create({
  baseURL: baseUrl,
  headers: {
    'Content-Type': 'application/json'
  }
})

/**
 * ---------------------------
 * ④ 重试配置（网络不稳时的兜底）
 * ---------------------------
 * 项目所有接口都是 POST，没法用 HTTP 方法区分读写，
 * 所以这里用白名单圈出"纯查询"接口才允许重试，
 * 写操作（新增/编辑/删除/上传/下发消息）一律不重试，避免重复执行。
 */

// 允许重试的接口前缀（只读查询类）
const RETRYABLE_URL = [
  /^\/material\/get/,
  /^\/account\/get/,
  /^\/device\/get/,
  /^\/ip\/get/,
  /^\/work\/get/,
  /^\/speech\/get/,
  /^\/myspeech\/get/,
  /^\/customer\/get/,
  /^\/datapack\/get/,
  /^\/sendmsg\/get/,
  /^\/adminmember\/(getuserinfo|rolelist)/
]

// 默认重试次数（不含首次请求）
const DEFAULT_RETRY_COUNT = 2

// 判断该接口是否允许重试
function isRetryableUrl(url) {
  if (!url) return false
  // 去掉查询串和 token
  const path = url.split('?')[0]
  return RETRYABLE_URL.some(re => re.test(path))
}

// 是否是文件上传请求（FormData），这类请求耗时长，不做短超时也不重试
function isUploadRequest(config) {
  if (!config) return false
  if (config.data instanceof FormData) return true
  return /upload/i.test(config.url || '')
}

// 判断这个错误是否值得重试（网络错误/超时/5xx/限流）
function isRetryableError(err) {
  if (!err || !err.config) return false
  const status = err.response && err.response.status
  // 没有 response：断网、请求被中断、超时
  if (!err.response) return true
  // 服务端错误
  if (status >= 500 && status < 600) return true
  // 限流
  if (status === 429) return true
  return false
}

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
      // 重试时 url 上已经有 token 了，避免重复拼接成 ?token=xxx?token=xxx
      if (!/[?&]token=/.test(config.url)) {
        config.url += `${joinChar}token=${getToken()}`
      }
    }

    /**
     * ---------------------------
     * 超时处理：上传用长超时，普通请求用短超时
     * ---------------------------
     */
    if (config.timeout === undefined || config.timeout === null) {
      config.timeout = isUploadRequest(config)
        ? 5 * 60 * 1000   // 上传大文件：5 分钟
        : 60 * 1000       // 普通请求：60 秒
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
    const config = error.config

    /**
     * ---------------------------
     * 网络异常重试（只对查询类接口）
     * ---------------------------
     */
    if (config && !config.__hasRetried && isRetryableError(error)) {
      const url = config.url || ''
      // 重试次数：接口可单独指定，默认 DEFAULT_RETRY_COUNT
      const maxRetry = config.retry !== undefined ? config.retry : DEFAULT_RETRY_COUNT
      const retried = config.__retryCount || 0

      // 文件上传不重试（重传大文件代价太大，且可能已写入一半）
      if (!isUploadRequest(config) && maxRetry > 0 && retried < maxRetry && isRetryableUrl(url)) {        config.__hasRetried = true
        config.__retryCount = retried + 1
        // 指数退避：1s -> 2s -> 4s
        const delay = (config.retryDelay || 1000) * Math.pow(2, retried)

        console.warn(
          `[request retry] ${config.method ? config.method.toUpperCase() : ''} ${url} ` +
          `第 ${config.__retryCount} 次重试，${delay}ms 后重发`
        )

        return new Promise(resolve => {
          setTimeout(() => {
            resolve(service(config))
          }, delay)
        })
      }
    }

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
