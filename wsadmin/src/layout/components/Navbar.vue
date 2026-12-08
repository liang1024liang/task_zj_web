<template>
  <div class="navbar">
    <!-- <hamburger id="hamburger-container" :is-active="sidebar.opened" class="hamburger-container" /> -->

    <!-- <breadcrumb id="breadcrumb-container" class="breadcrumb-container" /> -->
    <!-- 左侧：折叠按钮 + 面包屑（对齐参考站顶栏） -->
    <div class="navbar-left">
      <!-- <i
        :class="sidebar.opened ? 'el-icon-fold' : 'el-icon-expand'"
        class="collapse-btn"
        title="折叠/展开菜单"
        @click="toggleSideBar"
      >{{ '' }}</i> -->
      <breadcrumb id="breadcrumb-container" class="breadcrumb-container" />
    </div>
    <div class="right-menu">
      <!-- 系统时区 + 时间（对齐参考站 .system-time） -->
      <el-tooltip placement="bottom" effect="dark" popper-class="st-tip-popper">
        <div class="system-time">
          <span class="st-flag">🇨🇳</span>
          <span class="st-label">系统时区</span>
          <span class="st-zone">北京·UTC+8</span>
          <span class="st-sep">|</span>
          <span class="st-time">{{ clockText }}</span>
          <span class="st-week">{{ weekText }}</span>
        </div>
        <div slot="content" class="st-tip">
          <div class="st-tip-title">系统统一时区</div>
          <div class="st-tip-line">Asia/Shanghai · UTC+8 (北京时间)</div>
          <div class="st-tip-line">当前时间：{{ fullClockText }}</div>
          <div class="st-tip-line st-tip-line--muted">与用户本地时区无关</div>
        </div>
      </el-tooltip>

      <!-- 刷新按钮（蓝色圆形箭头） -->
      <!-- <span class="icon-btn refresh-btn" title="刷新" @click="onRefresh">
        <svg viewBox="0 0 1024 1024" width="20" height="20">
          <path
            fill="currentColor"
            d="M512 128a384 384 0 1 1-357.5 240.8l72.7 27.2A300 300 0 1 0 512 212v84h-80l62.4-62.4 62.4 62.4H512v-84z"
          />
        </svg>
      </span> -->

      <!-- 全屏按钮（18px 细线条四角箭头，对齐参考站） -->
      <span
        class="icon-btn fullscreen-btn"
        :title="isFullscreen ? '退出全屏' : '全屏'"
        @click="toggleFullscreen"
      >
        <!-- 放大：四角箭头向外 -->
        <svg v-if="!isFullscreen" viewBox="0 0 24 24" width="18" height="18">
          <path
            fill="currentColor"
            d="M21 3v6h-2V6.41l-3.29 3.3l-1.42-1.42L17.59 5H15V3zM3 3v6h2V6.41l3.29 3.3l1.42-1.42L6.41 5H9V3zm18 18v-6h-2v2.59l-3.29-3.29l-1.41 1.41L17.59 19H15v2zM9 21v-2H6.41l3.29-3.29l-1.41-1.42L5 17.59V15H3v6z"
          />
        </svg>
        <!-- 缩小：四角箭头向内 -->
        <svg v-else viewBox="0 0 24 24" width="18" height="18">
          <path
            fill="currentColor"
            d="M14 10V4h2v2.59l3.29-3.29l1.41 1.41L17.41 8H20v2zM4 10V8h2.59l-3.3-3.29l1.42-1.42L8 6.59V4h2v6zm16 4v2h-2.59l3.29 3.29l-1.41 1.41L16 17.41V20h-2v-6zm-10 0v6H8v-2.59l-3.29 3.3l-1.42-1.42L6.59 16H4v-2z"
          />
        </svg>
      </span>

      <div class="serveic_img" @click="jumpServeTg" v-if="isServe">
        <span class="icon_img">
          <img src="../../assets/tg_icon.png" alt="" srcset=""> 
        </span>
        <span>
          {{ $t('sys_l107') }}
        </span>
      </div>
      <!-- <div class="sys_use_time">
        {{ $t('sys_l019') }}：
        <span :class="{'expire_tips':expireTime}">
          {{ userInfo.valid_time > 0 ? $baseFun.resetTime(userInfo.valid_time * 1000) : 0 }}
        </span>
      </div> -->
      <!-- <template v-if="device!=='mobile'"> -->
      <!-- <search id="header-search" class="right-menu-item" /> -->
      <error-log class="errLog-container right-menu-item hover-effect" />
      <!-- <screenfull id="screenfull" class="right-menu-item hover-effect" /> -->

      <!-- <el-tooltip content="Global Size" effect="dark" placement="bottom">
          <size-select id="size-select" class="right-menu-item hover-effect" />
        </el-tooltip> -->

      <!-- </template> -->
      <el-dropdown class="avatar-container right-menu-item hover-effect" trigger="click">
        <div class="avatar-wrapper">
          <!-- <img :src="avatar+'?imageView2/1/w/80/h/80'" class="user-avatar"> -->
          <!-- <img src="@/assets/login/avatar.png" class="user-avatar"> -->
          <i class="el-icon-user" />
          <span class="user-name">{{ userInfo.account }}</span>
          <i class="el-icon-arrow-down" />
        </div>
        <el-dropdown-menu slot="dropdown">
          <template v-if="userInfo.account_type != 3">
            <router-link to="/change-password">
              <el-dropdown-item>{{ $t('sys_c098') }}</el-dropdown-item>
            </router-link>
            <router-link to="/user-info">
              <el-dropdown-item>{{ $t('sys_l014') }}</el-dropdown-item>
            </router-link>
          </template>
          <el-dropdown-item divided @click.native="logout">
            <span style="display:block;">{{ $t('sys_l015') }}</span>
          </el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import Breadcrumb from '@/components/Breadcrumb'
import Hamburger from '@/components/Hamburger'
import ErrorLog from '@/components/ErrorLog'
import Screenfull from '@/components/Screenfull'
import SizeSelect from '@/components/SizeSelect'
import Search from '@/components/HeaderSearch'

export default {
  components: {
    Breadcrumb,
    Hamburger,
    ErrorLog,
    Screenfull,
    SizeSelect,
    Search
  },
  data() {
    return {
      langeIdx: 0,
      now: new Date(),
      clockTimer: null,
      isFullscreen: false
    }
  },
  mounted() {
    this.clockTimer = setInterval(() => {
      this.now = new Date()
    }, 1000)
    document.addEventListener('fullscreenchange', this.onFullscreenChange)
    this.onFullscreenChange()
  },
  beforeDestroy() {
    if (this.clockTimer) {
      clearInterval(this.clockTimer)
      this.clockTimer = null
    }
    document.removeEventListener('fullscreenchange', this.onFullscreenChange)
  },
  computed: {
    ...mapGetters(['sidebar','userInfo']),
    // 时钟文本：MM-DD HH:mm:ss
    clockText() {
      const d = this.now
      const p = (n) => String(n).padStart(2, '0')
      return `${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
    },
    // 星期（中文）
    weekText() {
      return ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][this.now.getDay()]
    },
    // tooltip 里的完整时间：YYYY-MM-DD HH:mm:ss
    fullClockText() {
      const d = this.now
      const p = (n) => String(n).padStart(2, '0')
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
    },
    expireTime(){
      let expireTime = this.userInfo;
      let currentTimeStamp = Math.floor(Date.now() / 1000);
      let timeDifference = expireTime.valid_time - currentTimeStamp;
      var hoursDifference = timeDifference / (60 * 60);
      if (hoursDifference <= 24 && expireTime.account!="admin") {
        return true;
      }
      return false;
    },
    isServe(){
      let isShow;
      if(process.env.VUE_APP_OUTDIR=='prod'){
        isShow = true;
      }else{
        isShow = false;
      }
      return isShow;
    }
  },
  methods: {
    // 折叠/展开侧边栏
    toggleSideBar() {
      this.$store.dispatch('app/toggleSideBar')
    },
    // 刷新当前页面
    onRefresh() {
      window.location.reload()
    },
    // 全屏切换
    onFullscreenChange() {
      this.isFullscreen = !!(document.fullscreenElement || document.webkitFullscreenElement)
    },
    toggleFullscreen() {
      const el = document.documentElement
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        (el.requestFullscreen || el.webkitRequestFullscreen || function() {}).call(el)
      } else {
        (document.exitFullscreen || document.webkitExitFullscreen || function() {}).call(document)
      }
    },
    async logout() {
      try {
        // store 内部已做兜底（接口失败也会清本地并 resolve），这里再加一层防止意外
        await this.$store.dispatch('user/logout');
      } catch (e) {
        console.error('logout error:', e);
      } finally {
        this.$router.replace('/login').catch(() => location.reload());
      }
    },
    jumpServeTg(){
      window.open(process.env.VUE_APP_TG,'_blank');
    }
  }
}
</script>
<style>
.expire_tips {
  color: #f56c6c !important;
  animation: blink 1.5s infinite;
  transition: opacity 0.5s ease-in-out;
}

@keyframes blink {
  0% {
    opacity: 1;
  }

  50% {
    opacity: 0;
  }

  100% {
    opacity: 1;
  }
}

.el-collapse-item__header {
  display: flex;
  height: 36px;
  padding-left: 10px;
  align-items: center;
  justify-content: center;
  border-bottom: transparent !important;

  .el-collapse-item__arrow {
    margin: 0;
    transform: rotate(180deg);
  }

  .el-collapse-item__arrow.is-active {
    transform: rotate(90deg);
  }
}

.el-collapse-item__wrap {
  display: flex;
  border: none;
  justify-content: center;

  .el-collapse-item__content {
    display: flex;
    width: 100%;
    line-height: 1;
    padding-bottom: 0;
    align-items: center;
    flex-direction: column;
    background-color: aliceblue;

    &>div {
      width: 100%;
      display: flex;
      padding: 8px 0;
      cursor: pointer;
      justify-content: center;
    }

    &>div:hover {
      background-color: #DBEEFF;
    }

    &>div:nth-child(1) {
      border-bottom: 1px solid #fff;
    }
  }
}

.el-dropdown-menu__item--divided {
  margin-top: 0;
}

/* .el-collapse-item__wrap{
    display: flex;
    width: 100%;
    align-items: center;
    flex-direction: column;
    justify-content: center;
  } */
</style>

<style lang="scss" scoped>
.navbar {
  height: 56px;
  overflow: hidden;
  position: relative;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 21, .08);
  /* 顶栏改为 flex 布局：左（折叠+面包屑）/ 右（工具区）同一行 */
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;

  .hamburger-container {
    line-height: 56px;
    height: 100%;
    float: left;
    cursor: pointer;
    transition: background .3s;
    -webkit-tap-highlight-color: transparent;

    &:hover {
      background: rgba(0, 0, 0, .025)
    }
  }

  .breadcrumb-container {
    float: left;
  }

  /* ---------- 左侧：折叠按钮 + 面包屑 ---------- */
  .navbar-left {
    display: flex;
    align-items: center;
    //gap: 14px;
    height: 100%;
  }

  .collapse-btn {
    font-size: 18px;
    width: 18px;
    height: 18px;
    line-height: 18px;
    text-align: center;
    cursor: pointer;
    color: #4b5563;
    transition: color .2s;

    &:hover {
      color: #1677ff;
    }
  }

  /* ---------- 系统时区 + 时间（对齐参考站 .system-time） ---------- */
  .system-time {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 32px;
    margin: 0 4px;
    padding: 0 10px;
    border-radius: 6px;
    font-size: 14px;
    font-weight: 400;
    line-height: normal;
    color: #1f1f1f;
    white-space: nowrap;
    cursor: help;
    user-select: none;
  }

  .st-flag {
    font-size: 14px;
    line-height: 1;
  }

  .st-label {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 1px;
    text-transform: uppercase;
    color: #1677ff;
  }

  .st-zone {
    font-size: 11.5px;
    font-weight: 600;
    letter-spacing: .3px;
    color: #1f1f1f;
    opacity: .7;
  }

  .st-sep {
    padding: 0 1px;
    font-weight: 300;
    color: #1f1f1f;
    opacity: .25;
    user-select: none;
  }

  .st-time {
    font-size: 12.5px;
    font-weight: 700;
    letter-spacing: .3px;
    color: #1f1f1f;
    font-family: 'JetBrains Mono', 'SF Mono', Menlo, Consolas, monospace;
    font-variant-numeric: tabular-nums;
  }

  .st-week {
    padding-left: 6px;
    margin-left: 2px;
    border-left: 1px solid rgba(0, 0, 0, .08);
    font-size: 11px;
    color: #1f1f1f;
    opacity: .5;
  }

  /* ---------- 刷新 / 全屏 按钮 ---------- */
  .icon-btn {
    font-size: 18px;
    cursor: pointer;
    color: #333639;
  }

  .refresh-btn {
    color: #1677ff;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 46px;
    height: 36px;
    cursor: pointer;
  }

  .fullscreen-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 46px;
    height: 36px;
    cursor: pointer;

    &:hover {
      color: #1677ff;
    }
  }

  .errLog-container {
    display: inline-block;
    vertical-align: top;
  }

  .right-menu {
    display: flex;
    float: right;
    height: 100%;
    align-items: center;
    /* 统一用 normal，避免子元素继承 56px 行高导致上下溢出 */
    line-height: normal;
    &:focus {
      outline: none;
    }
    .serveic_img{
      display: flex;
      height:100%;
      color: #409eff;
      cursor: pointer;
      font-size: 14px;
      margin-right: 10px;
      align-items: center;
      .icon_img{
        display: flex;
        width: 25px;
        height: 25px;
        flex-shrink: 0;
        overflow: hidden;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        margin-right: 2px;
        // background-color: #409eff;
        background: linear-gradient(131.49deg, rgb(0, 174, 232) 0%, rgb(0, 164, 209) 100%);
        img{
          display: flex;
          height: 14px;
          width: 14px;
        }
      }
    }
    .serveic_img:hover{
      color: #409eff;
      text-decoration: underline;
    }

    .sys_use_time {
      color: #1f1f1f;
      font-size: 14px;
      font-weight: 400;
      line-height: normal;
      margin-right: 10px;
    }

    .right-menu-item {
      display: inline-block;
      height: 100%;
      cursor: pointer;
      margin-right: 10px;
      font-size: 18px;
      color: #333639;
      vertical-align: text-bottom;
    }

    .avatar-container {
      background: transparent;
      height: 36px;
      align-self: center;

      .avatar-wrapper {
        display: flex;
        align-items: center;
        position: relative;
        height: 36px;
        padding: 0 14px;
        border-radius: 6px;
        transition: background .2s;

        &:hover {
          background: rgba(46, 51, 56, 0.09);
        }

        .user-avatar {
          cursor: pointer;
          width: 40px;
          height: 40px;
          border-radius: 10px;
        }

        .el-icon-user {
          font-size: 24px;
          line-height: 24px;
          color: #333639;
        }

        .user-name {
          margin: 0 6px;
          font-size: 16px;
          font-weight: 500;
          line-height: 16px;
          color: #333639;
        }

        .el-icon-arrow-down {
          cursor: pointer;
          font-size: 14px;
          line-height: 14px;
          color: #333639;
        }
      }
    }
  }
}
</style>

<!-- tooltip 内容渲染在 body 下，scoped 样式覆盖不到，这里用全局样式 -->
<style lang="scss">
/* 系统时区 tooltip —— 对齐参考站 .n-popover */
.st-tip-popper.el-tooltip__popper {
  max-width: none;
  padding: 8px 14px;
  background: rgb(38, 38, 38);
  border-radius: 6px;
  /* 整体向上偏移 6px */
  transform: translateY(-6px);
  box-shadow: 0 3px 6px -4px rgba(0, 0, 0, .12),
              0 6px 16px 0 rgba(0, 0, 0, .08),
              0 9px 28px 8px rgba(0, 0, 0, .05);

  .st-tip {
    font-size: 12px;
    font-weight: 400;
    line-height: 20px;
    color: #fff;
    text-align: left;
    white-space: nowrap;
  }

  .st-tip-title {
    font-size: 12.5px;
    font-weight: 600;
    line-height: 21px;
  }

  .st-tip-line {
    font-size: 12px;
    line-height: 20px;
  }

  .st-tip-line--muted {
    margin-top: 2px;
  }

  .popper__arrow {
    border-bottom-color: rgb(38, 38, 38);
  }
}
</style>
