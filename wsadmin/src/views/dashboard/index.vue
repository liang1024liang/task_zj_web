<template>
  <div class="dash">
    <!-- ===== 顶部 Hero：问候语 + 天气 ===== -->
    <section class="dash_hero">
      <!-- 动效背景：半透明光斑 + 流动波浪，纯 CSS/SVG，不依赖图片 -->
      <span class="dash_hero_bg" aria-hidden="true">
        <span class="dash_hero_blob dash_hero_blob_1" />
        <span class="dash_hero_blob dash_hero_blob_2" />
        <span class="dash_hero_blob dash_hero_blob_3" />
        <span class="dash_hero_shine" />
        <svg class="dash_hero_wave" viewBox="0 0 1440 160" preserveAspectRatio="none">
          <path d="M0 96C120 64 240 128 360 112 480 96 600 32 720 48 840 64 960 128 1080 112 1200 96 1320 48 1440 64V160H0Z" />
          <path d="M0 128C120 96 240 160 360 144 480 128 600 64 720 80 840 96 960 160 1080 144 1200 128 1320 80 1440 96V160H0Z" />
        </svg>
      </span>

      <div class="dash_hero_left">
        <!-- 通用人像头像：白色线条风格 -->
        <span class="dash_hero_avatar">
          <svg viewBox="0 0 48 48" class="dash_avatar_svg">
            <circle class="da_head" cx="24" cy="15.5" r="7.5" />
            <path class="da_body" d="M11.5 38.5c0-6.9 5.6-12.5 12.5-12.5s12.5 5.6 12.5 12.5" />
          </svg>
        </span>
        <div class="dash_hero_text">
          <h1>{{ greeting }}，{{ userInfo.account || '-' }}</h1>
          <p>{{ todayText }}</p>
          <div class="dash_hero_tags">
            <span class="dash_hero_tag">
              <i class="dash_dot" />{{ $t('sys_d006') }}
            </span>
            <span class="dash_hero_tag">
              <i class="el-icon-s-platform" />{{ userInfo.account_type == 3 ? '客服席位' : '管理员账号' }}
            </span>
          </div>
        </div>
      </div>

      <div class="dash_hero_right">
        <weather-box />
      </div>
    </section>

    <!-- ===== 自动刷新条：停留页面时数据自动更新，也可手动立即刷新 ===== -->
    <div class="dash_refresh_bar">
      <span class="dash_refresh_info">
        <i class="el-icon-time" />
        更新于 {{ lastUpdatedText }} · 每 30 秒自动刷新
      </span>
      <button type="button" class="dash_refresh_btn" :disabled="loadingPort" @click="handleManualRefresh">
        <i :class="loadingPort ? 'el-icon-loading' : 'el-icon-refresh'" />
        刷新数据
      </button>
    </div>

    <!-- ===== 统计卡（数据来源：账号管理 getwaport 接口） ===== -->
    <div class="dash_stats">
      <div v-for="item in statList" :key="item.key" class="dash_stat">
        <span class="dash_stat_icon" :class="'is-' + item.theme">
          <i v-if="loadingPort" class="el-icon-loading" />
          <i v-else :class="item.icon" />
        </span>
        <div class="dash_stat_info">
          <b class="dash_stat_num">
            <odometer-num :value="item.num" :animate="statAnimated" :height="26" :font-size="26" />
          </b>
          <span>{{ item.name }}</span>
          <!-- 今日新增：从右侧竖块改为标题下方内联小字 -->
          <span class="dash_today_inline" :class="'is-' + item.theme">
            今日新增
            <b><span class="dash_today_arrow">↑</span><odometer-num :value="item.todayNum" :animate="statAnimated" :height="14" :font-size="12" /></b>
          </span>
        </div>
        <!-- 右侧：封号/申诉数，与左侧卡一对一 -->
        <div v-if="item.subLabel" class="dash_sub" :class="'sc-' + item.subTheme">
          <span class="sub_num"><odometer-num :value="item.subNum" :animate="statAnimated" :height="23" :font-size="20" /></span>
          <span class="sub_lab"><i class="sub_dot" />{{ item.subLabel }}</span>
        </div>
      </div>
    </div>

    <!-- ===== 图表区：左总量盘 / 右今日新增盘，柱宽减半，两图同高同基线 ===== -->
    <div class="dash_row">
      <!-- 左：账号数据分布（总量，0-1万刻度） -->
      <section class="dash_card dash_chart">
        <div class="dash_card_hd">
          <h2>{{ $t('sys_d012') }}</h2>
          <span class="dash_card_sub">{{ $t('sys_d013') }}</span>
        </div>
        <div class="dash_bars">
          <!-- 左侧 Y 轴刻度：按数据自适应上限（留 10% 余量），11 格等分 -->
          <div class="dash_axis_y">
            <span
              v-for="(t, ti) in axisTicks"
              :key="ti"
              :style="t.style">{{ t.label }}</span>
          </div>
          <div v-for="(d, i) in chartData" :key="i" class="dash_bar_item">
            <div class="dash_bar_track">
              <span class="dash_bar_val" :class="['is-' + d.color, { 'is-peak': d.peak }]">{{ formatNumber(d.value) }}</span>
              <div class="dash_cup_wrap">
                <div class="dash_cup" :class="['is-' + d.color, { 'is-peak': d.peak }]">
                  <div
                    class="dash_cup_water"
                    :class="['is-' + d.color, { 'is-min': d.showWater && d.pct < 2 }]"
                    :style="{ height: d.pct + '%' }" />
                  <span class="dash_cup_tick" style="bottom: 25%" />
                  <span class="dash_cup_tick" style="bottom: 50%" />
                  <span class="dash_cup_tick" style="bottom: 75%" />
                </div>
                <span class="dash_cup_rim" />
              </div>
            </div>
            <div class="dash_bar_label" :class="{ 'is-peak': d.peak }">{{ d.name }}</div>
          </div>
          <span class="dash_bar_axis" />
        </div>
      </section>

      <!-- 右：今日新增（独立小刻度，避免被总量万级刻度压没） -->
      <section class="dash_card dash_chart dash_chart_today">
        <div class="dash_card_hd">
          <h2>今日新增</h2>
          <span class="dash_card_sub">今日增量 · 独立刻度</span>
        </div>
        <div class="dash_bars">
          <!-- 左侧 Y 轴刻度：按今日最大值动态生成（4 格） -->
          <div class="dash_axis_y">
            <span
              v-for="(t, ti) in todayTicks"
              :key="ti"
              :style="t.style">{{ t.label }}</span>
          </div>
          <div v-for="(d, i) in todayChartData" :key="i" class="dash_bar_item">
            <div class="dash_bar_track">
              <span class="dash_bar_val" :class="['is-' + d.color, { 'is-peak': d.peak }]"><span class="dash_bar_arrow">↑</span>{{ formatNumber(d.value) }}</span>
              <div class="dash_cup_wrap">
                <div class="dash_cup" :class="['is-' + d.color, { 'is-peak': d.peak }]">
                  <div
                    class="dash_cup_water"
                    :class="['is-' + d.color, { 'is-min': d.showWater && d.pct < 2 }]"
                    :style="{ height: d.pct + '%' }" />
                  <span class="dash_cup_tick" style="bottom: 25%" />
                  <span class="dash_cup_tick" style="bottom: 50%" />
                  <span class="dash_cup_tick" style="bottom: 75%" />
                </div>
                <span class="dash_cup_rim" />
              </div>
            </div>
            <div class="dash_bar_label" :class="{ 'is-peak': d.peak }">{{ d.name }}</div>
          </div>
          <span class="dash_bar_axis" />
        </div>
      </section>

      <!-- 账号状态 -->
      <section class="dash_card dash_ring">
        <div class="dash_card_hd">
          <h2>账号状态</h2>
          <span class="dash_card_sub">{{ $t('sys_d015') }}</span>
        </div>
        <div class="dash_ring_wrap">
          <div class="dash_donut" :style="donutStyle">
            <div class="dash_donut_center">
              <b>{{ onlineRate }}%</b>
              <span>{{ $t('sys_d009') }}</span>
            </div>
          </div>
          <ul class="dash_legend">
            <li v-for="item in legendList" :key="item.key">
              <span class="dash_legend_dot" :style="{ background: item.color }" />
              <span class="dash_legend_name">{{ item.name }}</span>
              <b>{{ formatNumber(item.num) }}</b>
            </li>
          </ul>
        </div>
      </section>
    </div>

    <!-- ===== 提示 ===== -->
    <div class="dash_tip">
      <i class="el-icon-warning-outline" />
      <span>{{ $t('sys_d011') }}</span>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import WeatherBox from '@/components/WeatherBox/index'
import OdometerNum from '@/components/OdometerNum/index'
import { getwaport } from '@/api/device'

// Y 轴固定下限（1 万），数据不超过这个值时保持原刻度
const AXIS_MAX = 10000
// 今日新增图 Y 轴下限 3000（每日新增量级远小于总量，不能按 10 之类小下限算）
const TODAY_AXIS_MAX = 3000

// Y 轴上限：取数据最大值上浮 10%，再规整到 1/2/5 × 10^n 的整数刻度；
// 数据不超过下限时直接用下限，保证小数据量下的显示和原来一致
function niceAxisMax(values, floor) {
  const dataMax = Math.max.apply(null, (values || []).concat([0]))
  const target = dataMax * 1.1
  if (!target || target <= floor) return floor
  const pow = Math.pow(10, Math.floor(Math.log10(target)))
  const base = target / pow
  const nice = base <= 1 ? 1 : base <= 2 ? 2 : base <= 5 ? 5 : 10
  return nice * pow
}

export default {
  name: 'Dashboard',
  components: { WeatherBox, OdometerNum },
  data() {
    return {
      // 统计接口加载中
      loadingPort: false,
      // 数字滚动动画只在首次播放
      statAnimated: true,
      // 统计卡：与「账号管理」页面上方四个数字保持一致
      // subKey：右侧封号/申诉数取自 getwaport 的哪个字段，subTheme 决定其颜色
      statList: [
        { key: 'device', name: '账号总数', num: 0, todayNum: 0, hasToday: false, icon: 'el-icon-s-data', theme: 'blue', subKey: 'banned_num', subLabel: '已封号', subTheme: 'red', subNum: 0 },
        { key: 'online', name: '在线账号', num: 0, todayNum: 0, hasToday: false, icon: 'el-icon-connection', theme: 'cyan', subKey: 'no_login_num', subLabel: '未登录空号', subTheme: 'gray', subNum: 0 },
        { key: 'least', name: '可用账号', num: 0, todayNum: 0, hasToday: false, icon: 'el-icon-circle-check', theme: 'green', subKey: 'unbanned_num', subLabel: '已解封恢复', subTheme: 'green', subNum: 0 },
        { key: 'offline', name: '离线账号', num: 0, todayNum: 0, hasToday: false, icon: 'el-icon-remove-outline', theme: 'gray', subKey: 'in_review_num', subLabel: '申请解封中', subTheme: 'orange', subNum: 0 }
      ],
      // 账号在线分布（与统计卡同源，来自 getwaport）
      accountStat: {
        online: 0,
        least: 0,
        offline: 0
      },
      // 自动刷新：定时器句柄 + 上次成功更新时间
      refreshTimer: null,
      lastUpdatedAt: null
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    // 按时段变化的问候语
    greeting() {
      const h = new Date().getHours()
      if (h < 5) return '夜深了'
      if (h < 11) return '早上好'
      if (h < 13) return '上午好'
      if (h < 18) return '下午好'
      return '晚上好'
    },
    todayText() {
      const d = new Date()
      const week = ['日', '一', '二', '三', '四', '五', '六']
      return `祝你今天工作愉快 · ${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 星期${week[d.getDay()]}`
    },
    lastUpdatedText() {
      if (!this.lastUpdatedAt) return '--:--:--'
      const d = this.lastUpdatedAt
      const pad = n => String(n).padStart(2, '0')
      return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
    },
    chartData() {
      // 柱状图与上方统计卡同源，直接用同一份接口数据
      const src = this.statList.map(item => ({
        name: item.name,
        value: Number(item.num) || 0
      }))
      // Y 轴上限按数据自适应（留 10% 余量），避免数值接近上限时柱子顶满
      const max = this.axisMax
      const dataMax = Math.max.apply(null, src.map(d => d.value))
      return src.map((d, i) => ({
        ...d,
        color: ['blue', 'cyan', 'green', 'gray'][i],
        // 保留两位小数，避免小数值被四舍五入成 0
        pct: Math.min(100, Math.round(d.value / max * 1000) / 10),
        // 有值但比例极小时，给一个最小可见水位（约 4px），否则看着像空杯子
        showWater: d.value > 0,
        peak: dataMax > 0 && d.value === dataMax
      }))
    },
    // 左图 Y 轴上限：数据最大值上浮 10% 后取 1/2/5 档位（不超过 1 万时保持 1 万）
    axisMax() {
      return niceAxisMax(this.statList.map(item => Number(item.num) || 0), AXIS_MAX)
    },
    // 左图 11 格刻度（0 ~ 上限），带「万」简写，位置按百分比定位
    axisTicks() {
      const max = this.axisMax
      const fmt = v => {
        if (v === 0) return '0'
        if (v >= 10000) {
          const w = v / 10000
          return (Number.isInteger(w) ? w : w.toFixed(1)) + '万'
        }
        return String(v)
      }
      return Array.from({ length: 11 }, (_, i) => {
        const rate = 1 - i / 10
        return {
          label: fmt(Math.round(max * rate)),
          style: 'top:' + (i * 10) + '%'
        }
      })
    },
    // 右图：今日新增四项，与左图一一对应，刻度同样自适应
    // 标签用今日口径（第一个是「今日总账号」，避免和左图「账号总数」撞名）
    todayChartData() {
      const todayNames = ['今日总账号', '今日在线账号', '今日可用账号', '今日离线账号']
      const src = this.statList.map((item, i) => ({
        name: todayNames[i] || item.name,
        value: Number(item.todayNum) || 0
      }))
      const dataMax = Math.max.apply(null, src.map(d => d.value).concat([0]))
      const max = this.todayAxisMax
      return src.map((d, i) => ({
        ...d,
        color: ['blue', 'cyan', 'green', 'gray'][i],
        pct: Math.min(100, Math.round(d.value / max * 1000) / 10),
        showWater: d.value > 0,
        peak: dataMax > 0 && d.value === dataMax,
        axisMax: max
      }))
    },
    // 右图 Y 轴上限：与左图同一套算法（最大值上浮 10%，取 1/2/5 档位）
    todayAxisMax() {
      return niceAxisMax(this.statList.map(item => Number(item.todayNum) || 0), TODAY_AXIS_MAX)
    },
    todayTicks() {
      const max = this.todayAxisMax
      const fmt = v => {
        if (v === 0) return '0'
        if (v >= 10000) {
          const w = v / 10000
          return (Number.isInteger(w) ? w : w.toFixed(1)) + '万'
        }
        if (v >= 1000) {
          const k = v / 1000
          return (Number.isInteger(k) ? k : k.toFixed(1)) + '千'
        }
        return String(v)
      }
      return [1, 0.75, 0.5, 0.25, 0].map(rate => ({
        label: fmt(Math.round(max * rate)),
        style: 'top:' + ((1 - rate) * 100) + '%'
      }))
    },
    // 饼图口径：在线 / 离线为互斥的两类，合计 = 账号总数
    // 「可用账号」是离线账号中还能接任务的子集，不能再单独占一块，否则重复计数
    legendList() {
      return [
        { key: 'online', name: '在线账号', num: this.accountStat.online, color: '#159bb2' },
        { key: 'offline', name: '离线账号', num: this.accountStat.offline, color: '#aeb8c9' }
      ]
    },
    totalAccount() {
      const a = this.accountStat
      return a.online + a.offline
    },
    onlineRate() {
      if (!this.totalAccount) return '0.0'
      return (this.accountStat.online / this.totalAccount * 100).toFixed(1)
    },
    donutStyle() {
      const total = this.totalAccount || 1
      const p1 = this.accountStat.online / total * 100
      return {
        background: `conic-gradient(#159bb2 0 ${p1}%, #aeb8c9 ${p1}% 100%)`
      }
    }
  },
  created() {
    this.getPortNum()
    this.startAutoRefresh()
  },
  beforeDestroy() {
    this.stopAutoRefresh()
  },
  methods: {
    startAutoRefresh() {
      this.stopAutoRefresh()
      this.refreshTimer = setInterval(() => {
        if (!document.hidden && !this.loadingPort) this.getPortNum()
      }, 30000)
    },
    stopAutoRefresh() {
      if (this.refreshTimer) {
        clearInterval(this.refreshTimer)
        this.refreshTimer = null
      }
    },
    handleManualRefresh() {
      if (this.loadingPort) return
      this.getPortNum()
      this.startAutoRefresh()
    },
    // 账号统计接口：与账号管理页使用同一个 getwaport，取同样四个数字
    async getPortNum() {
      this.loadingPort = true
      try {
        const res = await getwaport({})
        const port = res.data || {}
        const device = Number(port.device_num) || 0
        const online = Number(port.online_num) || 0
        const least = Number(port.least_num) || 0
        const offline = Number(port.offline_num) || 0
        // 今日新增：与账号页同字段兼容命名；后端未返回则不显示角标（避免 +0）
        const pickToday = (...keys) => {
          for (const k of keys) {
            if (port[k] !== undefined && port[k] !== null && port[k] !== '') {
              return { has: true, num: Number(port[k]) || 0 }
            }
          }
          return { has: false, num: 0 }
        }
        const tDevice = pickToday('today_device_num', 'new_device_num', 'today_total_num')
        const tOnline = pickToday('today_online_num', 'new_online_num')
        const tLeast = pickToday('today_least_num', 'new_least_num')
        const tOffline = pickToday('today_offline_num', 'new_offline_num')
        // 封号/申诉四项：字段名与后端 json tag 一致，缺字段时兜底 0
        const sub = {
          unbanned_num: Number(port.unbanned_num) || 0, // 已解封恢复
          in_review_num: Number(port.in_review_num) || 0, // 申请解封中
          banned_num: Number(port.banned_num) || 0, // 已封号
          no_login_num: Number(port.no_login_num) || 0 // 未登录空号
        }
        const withSub = (item) => ({ ...item, subNum: sub[item.subKey] || 0 })
        this.$set(this.statList, 0, { ...withSub(this.statList[0]), num: device, todayNum: tDevice.num, hasToday: tDevice.has })
        this.$set(this.statList, 1, { ...withSub(this.statList[1]), num: online, todayNum: tOnline.num, hasToday: tOnline.has })
        this.$set(this.statList, 2, { ...withSub(this.statList[2]), num: least, todayNum: tLeast.num, hasToday: tLeast.has })
        this.$set(this.statList, 3, { ...withSub(this.statList[3]), num: offline, todayNum: tOffline.num, hasToday: tOffline.has })
        // 环形图同步使用同一份数据
        this.accountStat = { online, least, offline }
        this.lastUpdatedAt = new Date()
      } catch (e) {
        // 失败则保留 0，不打断页面
      }
      this.loadingPort = false
    },
    formatNumber(value) {
      const number = Number(value) || 0
      return number.toLocaleString('en-US')
    }
  }
}
</script>

<style lang="scss" scoped>
.dash {
  --brand: #3b6cf6;
  --brand-soft: #eef3ff;
  --ink: #1f2b45;
  --ink-2: #5a6a86;
  --ink-3: #93a1bb;
  --line: #e8ecf4;
  --ok: #12b76a;

  width: 100%;
  padding: 16px;
  box-sizing: border-box;
  background: #f4f6fb;
  color: var(--ink);
}

/* ================= Hero ================= */
.dash_hero {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 26px 30px;
  margin-bottom: 16px;
  border-radius: 16px;
  background: linear-gradient(135deg, #3d6eea 0%, #5b8bf5 100%);
  color: #fff;
}

// ===== 动效背景：半透明光斑 + 波浪，全部 pointer-events: none，不遮挡内容 =====
.dash_hero_bg {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  overflow: hidden;
  pointer-events: none;
}

.dash_hero_blob {
  position: absolute;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, rgba(255, 255, 255, .35), rgba(255, 255, 255, 0) 70%);
  will-change: transform;
  animation: heroFloat 14s ease-in-out infinite;
}

.dash_hero_blob_1 {
  width: 260px;
  height: 260px;
  top: -120px;
  left: 38%;
  opacity: .55;
  animation-duration: 16s;
}

.dash_hero_blob_2 {
  width: 180px;
  height: 180px;
  bottom: -100px;
  left: 54%;
  opacity: .4;
  animation-duration: 12s;
  animation-delay: -4s;
}

.dash_hero_blob_3 {
  width: 120px;
  height: 120px;
  top: 10px;
  left: 72%;
  opacity: .35;
  animation-duration: 18s;
  animation-delay: -8s;
}

// 斜向流光：缓慢横扫，模拟高光掠过
.dash_hero_shine {
  position: absolute;
  top: -60%;
  left: -30%;
  width: 40%;
  height: 220%;
  background: linear-gradient(100deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, .16) 50%, rgba(255, 255, 255, 0) 100%);
  transform: rotate(12deg);
  animation: heroShine 9s ease-in-out infinite;
}

// 底部波浪：两层错位平移，形成缓慢流动
.dash_hero_wave {
  position: absolute;
  left: -10%;
  bottom: 0;
  width: 120%;
  height: 90px;
  animation: heroWave 18s linear infinite;
}

.dash_hero_wave path:first-child {
  fill: rgba(255, 255, 255, .1);
}

.dash_hero_wave path:last-child {
  fill: rgba(255, 255, 255, .06);
}

@keyframes heroFloat {
  0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
  33% { transform: translate3d(24px, -18px, 0) scale(1.08); }
  66% { transform: translate3d(-16px, 14px, 0) scale(.94); }
}

@keyframes heroShine {
  0% { transform: translate(-40%, 0) rotate(12deg); opacity: 0; }
  20% { opacity: 1; }
  60% { opacity: 1; }
  100% { transform: translate(340%, 0) rotate(12deg); opacity: 0; }
}

@keyframes heroWave {
  0% { transform: translateX(0); }
  100% { transform: translateX(-8.333%); }
}

// 尊重系统「减少动态效果」设置
@media (prefers-reduced-motion: reduce) {
  .dash_hero_blob,
  .dash_hero_shine,
  .dash_hero_wave {
    animation: none;
  }
}

.dash_hero_left {
  position: relative;
  z-index: 1;
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 16px;
}

.dash_hero_avatar {
  flex: none;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: rgba(255, 255, 255, .14);
  border: 1px solid rgba(255, 255, 255, .34);
  box-shadow: 0 4px 12px rgba(20, 45, 110, .16);
}

// 通用人像图形：白色描边线条风格，和旁边白字统一
.dash_avatar_svg {
  width: 100%;
  height: 100%;
  fill: none;
  stroke: #fff;
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
  opacity: .95;
}

.da_head {
  fill: none;
}

.da_body {
  fill: none;
}

.dash_hero_text {
  min-width: 0;

  h1 {
    margin: 0;
    font-size: 23px;
    font-weight: 700;
    letter-spacing: .3px;
    line-height: 1.3;
  }

  p {
    margin: 6px 0 0;
    font-size: 13px;
    color: rgba(226, 235, 255, .92);
  }
}

.dash_hero_tags {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}

.dash_hero_tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 12px;
  color: #e6f0ff;
  background: rgba(255, 255, 255, .14);
}

.dash_dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #7eeba2;
  box-shadow: 0 0 0 3px rgba(126, 235, 162, .25);
}

.dash_hero_right {
  position: relative;
  z-index: 1;
  flex: none;
  width: 420px;
}

/* ================= 自动刷新条 ================= */
.dash_refresh_bar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  margin: -4px 2px 12px;
  color: #93a1bb;
  font-size: 12px;
}
.dash_refresh_info i { margin-right: 4px; }
.dash_refresh_btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 11px;
  border: 1px solid #dbe4f0;
  border-radius: 999px;
  background: #fff;
  color: #3b6cf6;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color .18s, background .18s, color .18s;
  &:hover:not(:disabled) {
    border-color: #3b6cf6;
    background: #eef3ff;
  }
  &:disabled { opacity: .55; cursor: default; }
}

/* ================= 统计卡 ================= */
.dash_stats {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.dash_stat {
  flex: 1;
  min-width: 0;
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  height: 104px;
  padding: 0 20px;
  box-sizing: border-box;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 14px;
  box-shadow: 0 2px 10px rgba(31, 43, 69, .05), 0 12px 32px rgba(31, 43, 69, .06);
  transition: transform .2s, box-shadow .2s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 14px rgba(31, 43, 69, .07), 0 16px 40px rgba(31, 43, 69, .09);
  }
}

.dash_stat_icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  font-size: 20px;
  border: 1px solid transparent;

  &.is-blue { color: #3b6cf6; background: #eef3ff; border-color: #3b6cf6; }
  &.is-green { color: #12b76a; background: #e8f9f1; border-color: #12b76a; }
  &.is-cyan { color: #159bb2; background: #e8f8fb; border-color: #159bb2; }
  &.is-gray { color: #7a88a3; background: #f1f4f9; border-color: #7a88a3; }
  &.is-orange { color: #f79009; background: #fff3e5; border-color: #f79009; }
}

.dash_stat_info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;

  // 只作用于主数字，避免命中今日新增小字里的 b
  > .dash_stat_num {
    font-size: 26px;
    font-weight: 600;
    line-height: 1.2;
    color: var(--ink);
    font-family: 'DIN Alternate', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  }

  // 只作用于标题，避免命中数字滚动组件内部的 span 与今日新增小字
  > span:not(.dash_today_inline) {
    margin-top: 4px;
    font-size: 12.5px;
    color: var(--ink-2);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

// 数字滚动组件：字号通过 fontSize 参数传入，保证 1ch 格宽与字形一致
.dash_stat_num {
  display: block;
}

.dash_stat_trend {
  position: absolute;
  top: 16px;
  right: 18px;
  font-size: 13px;
  color: var(--ok);
}

// 今日新增：标题下方内联小字（原右侧竖块），颜色跟左边图标同主题色
.dash_today_inline {
  &.is-blue  { --stat-color: #3b6cf6; }
  &.is-cyan  { --stat-color: #159bb2; }
  &.is-green { --stat-color: #12b76a; }
  &.is-gray  { --stat-color: #7a88a3; }
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 2px;
  font-size: 11px;
  line-height: 14px;
  white-space: nowrap;
  color: var(--stat-color, #3b6cf6);
  b {
    display: inline-flex;
    align-items: center;
    font-weight: 700;
  }
}
.dash_today_inline ::v-deep .odo_num,
.dash_today_inline ::v-deep .odo_cell { color: inherit; }

// 右侧封号/申诉数：竖线与左侧主信息分开，不参与压缩
.dash_sub {
  flex: none;
  min-width: 62px;
  margin-left: 10px;
  padding-left: 13px;
  border-left: 1px solid #eef1f7;
  text-align: right;
  align-self: center;
  .sub_num {
    display: block;
    font-size: 20px;
    font-weight: 700;
    line-height: 23px;
    color: var(--sub-color, #f56c6c);
    font-family: 'DIN Alternate', 'Helvetica Neue', Helvetica, Arial, sans-serif;
  }
  .sub_lab {
    display: block;
    margin-top: 2px;
    font-size: 11px;
    line-height: 13px;
    color: var(--ink-3, #8b99b3);
    white-space: nowrap;
  }
  .sub_dot {
    display: inline-block;
    width: 5px;
    height: 5px;
    margin-right: 4px;
    border-radius: 50%;
    vertical-align: 1px;
    background: var(--sub-color, #f56c6c);
  }
  &.sc-red    { --sub-color: #f56c6c; }
  &.sc-gray   { --sub-color: #7a88a3; }
  &.sc-green  { --sub-color: #12b76a; }
  &.sc-orange { --sub-color: #ff8f09; }
}
.dash_sub ::v-deep .odo_num,
.dash_sub ::v-deep .odo_cell { color: inherit; }

.dash_today_arrow {
  margin-right: 2px;
  font-size: 10px;
  line-height: 1;
  color: inherit;
  vertical-align: 0;
}

/* ================= 卡片通用 ================= */
.dash_row {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
  // 纵向堆叠时让两张卡片等高，柱子可撑满剩余空间，避免下方大片空白
  align-items: stretch;
}

.dash_card {
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 14px;
  box-shadow: 0 2px 10px rgba(31, 43, 69, .05), 0 12px 32px rgba(31, 43, 69, .06);
}

.dash_card_hd {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 18px 22px 0;

  h2 {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
  }
}

.dash_card_sub {
  font-size: 12px;
  color: var(--ink-3);
}

.dash_card_tools {
  margin-left: auto;
  display: flex;
  gap: 4px;
}

.dash_tab {
  padding: 4px 12px;
  border: none;
  border-radius: 7px;
  background: transparent;
  font-size: 12px;
  color: var(--ink-3);
  cursor: pointer;
  transition: .18s;

  &:hover {
    color: var(--brand);
  }

  &.is-on {
    color: var(--brand);
    background: var(--brand-soft);
    font-weight: 600;
  }
}

/* ================= 账号数据分布图 ================= */
.dash_chart {
  flex: 1;
  min-width: 0;
  padding-bottom: 18px;
  display: flex;
  flex-direction: column;
}

// 右图今日新增：渐变虚线面板，与左图白底总量明确区分
.dash_chart_today {
  background: linear-gradient(90deg, #fff6ea 0%, #e6f8f1 100%);
  border: 1.5px dashed #e8a34d;

  .dash_bars::before {
    // 浅橘色虚线刻度（虚线由 .dash_bars::before 的 mask 统一遮罩出断续效果）
    background-image: linear-gradient(to top, rgba(232, 197, 160, .45) 1px, transparent 1px);
  }
  .dash_bar_axis { background: #e3c496; }
}

.dash_bars {
  position: relative;
  flex: none;
  display: flex;
  align-items: flex-end;
  gap: 10px;
  height: 250px;
  margin: 32px 22px 0;
  padding-left: 42px;
  box-sizing: border-box;
}

// 左侧 Y 轴刻度：与杯子区域上下对齐
.dash_axis_y {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 24px;
  width: 40px;
  pointer-events: none;
}

// 刻度文字统一居中对齐到网格线
.dash_axis_y span {
  position: absolute;
  right: 0;
  transform: translateY(-50%);
  font-size: 10.5px;
  line-height: 1;
  color: var(--ink-3);
  white-space: nowrap;
}

// 网格线：与左侧刻度对应，每 2 万一格（浅色虚线，不太深）
.dash_bars::before {
  content: '';
  position: absolute;
  left: 42px;
  right: 0;
  top: 0;
  bottom: 24px;
  pointer-events: none;
  background-image: linear-gradient(to top, rgba(203, 214, 234, .45) 1px, transparent 1px);
  background-size: 100% 10%;
  // 横向断续遮罩，把实线变成虚线；右图今日新增只换颜色、共用此虚线效果
  -webkit-mask-image: repeating-linear-gradient(90deg, #000 0 6px, transparent 6px 12px);
  mask-image: repeating-linear-gradient(90deg, #000 0 6px, transparent 6px 12px);
}

// 基线：柱子踩的那条实线
.dash_bar_axis {
  position: absolute;
  left: 42px;
  right: 0;
  bottom: 24px;
  height: 1px;
  background: #d7e0f2;
}

.dash_bar_item {
  position: relative;
  z-index: 1;
  flex: 1;
  min-width: 0;
  height: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
}

.dash_bar_track {
  position: relative;
  flex: 1;
  width: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

// 柱子：固定宽度 + 渐变 + 圆角（与杯子同宽）
.dash_bar_fill {
  position: relative;
  width: 30px;
  max-width: 100%;
  border-radius: 10px 10px 3px 3px;
  background: linear-gradient(180deg, #dbe6fd 0%, #c2d3f8 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .9);
  transition: height .4s ease, filter .2s;

  &.is-peak {
    background: linear-gradient(180deg, #5b84f8 0%, #3b6cf6 100%);
    box-shadow: 0 6px 16px rgba(59, 108, 246, .28);
  }
}

/* ===== 杯子样式：透明杯壁 + 内部水位 ===== */
.dash_cup_wrap {
  position: relative;
  width: 30px;
  max-width: 100%;
  height: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

// 杯身：半透明玻璃
.dash_cup {
  position: relative;
  width: 100%;
  height: 100%;
  border: 2px solid #96acd4;
  border-radius: 8px 8px 4px 4px;
  background: rgba(255, 255, 255, .35);
  overflow: hidden;
  box-sizing: border-box;
  box-shadow: inset 0 1px 3px rgba(150, 172, 212, .35);
}

// 杯内水位：从底部往上填充
.dash_cup_water {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(180deg, #6c92e2 0%, #8fadec 100%);
  transition: height .5s ease;

  // 比例过小时给一个最小可见高度，避免看着像空杯子
  &.is-min {
    height: 6px !important;
  }

  &::before {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    height: 3px;
    background: rgba(255, 255, 255, .9);
  }

  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    top: -4px;
    height: 9px;
    border-radius: 50%;
    background: rgba(255, 255, 255, .45);
  }
}

// 四个指标使用不同色系，峰值仅增强当前颜色，不再统一变成蓝色
.dash_cup.is-blue {
  border-color: #6d92f0;
  background: rgba(240, 245, 255, .55);
}

.dash_cup.is-green {
  border-color: #70cda1;
  background: rgba(239, 251, 245, .6);
}

.dash_cup.is-cyan {
  border-color: #67c7d9;
  background: rgba(237, 250, 252, .7);
}

.dash_cup.is-gray {
  border-color: #aeb8c9;
  background: rgba(244, 246, 249, .7);
}

.dash_cup_water.is-blue {
  background: linear-gradient(180deg, #6d92f0 0%, #3b6cf6 100%);
}

.dash_cup_water.is-green {
  background: linear-gradient(180deg, #42c98a 0%, #12b76a 100%);
}

.dash_cup_water.is-cyan {
  background: linear-gradient(180deg, #48c4d5 0%, #159bb2 100%);
}

.dash_cup_water.is-gray {
  background: linear-gradient(180deg, #aeb8c9 0%, #7a88a3 100%);
}

// 杯壁刻度线
.dash_cup_tick {
  position: absolute;
  left: 3px;
  width: 9px;
  height: 2px;
  background: #96acd4;
  opacity: .8;
}

// 杯口：椭圆高光，盖在杯体顶部
.dash_cup_rim {
  position: absolute;
  left: -2px;
  right: -2px;
  top: -1px;
  height: 10px;
  border-radius: 50%;
  background: rgba(248, 251, 255, .9);
  border: 2px solid #96acd4;
  border-bottom-color: transparent;
  box-sizing: border-box;
}

// 数值：常显在杯子上方
.dash_bar_val {
  position: absolute;
  top: -24px;
  left: 50%;
  transform: translateX(-50%);
  padding: 1px 9px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  line-height: 18px;
  white-space: nowrap;
  color: #365fc4;
  background: #eef3ff;
  transition: color .2s, background .2s;

  &.is-green {
    color: #0b8f56;
    background: #e8f9f1;
  }

  &.is-cyan {
    color: #11869b;
    background: #e8f8fb;
  }

  &.is-gray {
    color: #66748c;
    background: #f1f4f9;
  }

  &.is-peak {
    color: #fff;

    &.is-blue { background: #3b6cf6; }
    &.is-green { background: #12b76a; }
    &.is-cyan { background: #159bb2; }
    &.is-gray { background: #7a88a3; }
  }
}

.dash_bar_arrow {
  display: inline-block;
  margin-right: 3px;
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  transform: scaleX(1.4);
  vertical-align: -1px;
}

.dash_bar_label {
  margin-top: 10px;
  font-size: 12px;
  color: var(--ink-2);
  white-space: nowrap;
  transition: color .2s;

  &.is-peak {
    color: var(--brand);
    font-weight: 600;
  }
}

.dash_bar_item:hover .dash_bar_label {
  color: var(--brand);
}

/* ================= 环形图 ================= */
.dash_ring {
  flex: none;
  width: 300px;
  padding-bottom: 18px;
  display: flex;
  flex-direction: column;
}

.dash_ring_wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px 22px 0;
}

.dash_donut {
  position: relative;
  width: 156px;
  height: 156px;
  border-radius: 50%;
}

.dash_donut_center {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  text-align: center;

  b {
    display: block;
    font-size: 26px;
    font-weight: 700;
    color: #d2f0f5;
  }

  span {
    display: block;
    margin-top: 2px;
    font-size: 12px;
    color: #a9dfea;
  }
}

.dash_legend {
  width: 100%;
  margin: 22px 0 0;
  padding: 0;
  list-style: none;

  li {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 0;
    font-size: 13px;
    color: var(--ink-2);
    border-bottom: 1px dashed var(--line);

    &:last-child {
      border-bottom: none;
    }

    b {
      margin-left: auto;
      font-weight: 600;
      color: var(--ink);
    }
  }
}

.dash_legend_dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex: none;
}

/* ================= 提示 ================= */
.dash_tip {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 16px;
  padding: 12px 16px;
  border-radius: 11px;
  font-size: 12.5px;
  color: #8a6116;
  background: #fff8ec;
  border: 1px solid #fde4b4;

  i {
    font-size: 16px;
    color: #f79009;
  }
}

/* ================= 窄屏适配 ================= */
@media (max-width: 1100px) {
  // 内容区变窄时 Hero 仍保持横向，天气区收窄并靠右，
  // 避免纵向堆叠后天气被拉满整行、右侧留大片空白
  .dash_hero {
    gap: 16px;
    padding: 22px 24px;
  }

  .dash_hero_right {
    width: auto;
    max-width: 360px;
  }

  .dash_row {
    flex-direction: column;
  }

  .dash_ring {
    width: 100%;
  }
}

@media (max-width: 860px) {
  .dash_stats {
    flex-wrap: wrap;
  }

  .dash_stat {
    flex: 1 1 46%;
  }

  // 再窄就改成上下堆叠
  .dash_hero {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .dash_hero_right {
    width: 100%;
    max-width: none;
    padding-left: 0;
    padding-top: 14px;
    border-left: none;
    border-top: 1px solid rgba(255, 255, 255, .18);
  }
}
</style>
