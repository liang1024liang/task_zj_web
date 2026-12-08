<template>
  <div class="wd">
    <!-- 主天气 -->
    <div class="wd_now">
      <span class="wd_icon">
        <svg v-if="iconType === 'sun'" viewBox="0 0 48 48" class="wd_svg">
          <circle class="wd_sun_core" cx="24" cy="24" r="9" />
          <g class="wd_sun_ray">
            <line v-for="i in 8" :key="i" x1="24" y1="3" x2="24" y2="9" :transform="`rotate(${(i - 1) * 45} 24 24)`" />
          </g>
        </svg>
        <svg v-else-if="iconType === 'cloud'" viewBox="0 0 48 48" class="wd_svg">
          <path class="wd_cloud" d="M13 34a8 8 0 0 1 .6-16 11 11 0 0 1 20.6 3.2A7 7 0 0 1 33 34z" />
        </svg>
        <svg v-else-if="iconType === 'partly'" viewBox="0 0 48 48" class="wd_svg">
          <circle class="wd_sun_core wd_sun_sm" cx="17" cy="16" r="6.5" />
          <g class="wd_sun_ray">
            <line v-for="i in 8" :key="i" x1="17" y1="3" x2="17" y2="6.5" :transform="`rotate(${(i - 1) * 45} 17 16)`" />
          </g>
          <path class="wd_cloud" d="M16 36a7.5 7.5 0 0 1 .6-15 10.3 10.3 0 0 1 19.3 3A6.5 6.5 0 0 1 35 36z" />
        </svg>
        <svg v-else-if="iconType === 'rain'" viewBox="0 0 48 48" class="wd_svg">
          <path class="wd_cloud" d="M14 29a7.5 7.5 0 0 1 .6-15 10.3 10.3 0 0 1 19.3 3A6.5 6.5 0 0 1 33 29z" />
          <g class="wd_drop">
            <line v-for="i in 3" :key="i" x1="17" y1="33" x2="14" y2="40" />
            <line v-for="i in 3" :key="'b' + i" x1="26" y1="33" x2="23" y2="40" />
            <line v-for="i in 3" :key="'c' + i" x1="35" y1="33" x2="32" y2="40" />
          </g>
        </svg>
        <svg v-else-if="iconType === 'snow'" viewBox="0 0 48 48" class="wd_svg">
          <path class="wd_cloud" d="M14 29a7.5 7.5 0 0 1 .6-15 10.3 10.3 0 0 1 19.3 3A6.5 6.5 0 0 1 33 29z" />
          <g class="wd_drop">
            <circle v-for="i in 3" :key="i" cx="17" cy="37" r="2" />
            <circle v-for="i in 3" :key="'b' + i" cx="26" cy="37" r="2" />
            <circle v-for="i in 3" :key="'c' + i" cx="35" cy="37" r="2" />
          </g>
        </svg>
        <svg v-else viewBox="0 0 48 48" class="wd_svg">
          <path class="wd_cloud" d="M14 32a8 8 0 0 1 .6-16 11 11 0 0 1 20.6 3.2A7 7 0 0 1 34 32z" />
          <g class="wd_drop">
            <line v-for="i in 4" :key="i" x1="16" y1="36" x2="12" y2="43" />
            <line v-for="i in 4" :key="'b' + i" x1="24" y1="36" x2="20" y2="43" />
            <line v-for="i in 4" :key="'c' + i" x1="32" y1="36" x2="28" y2="43" />
          </g>
        </svg>
      </span>
      <div class="wd_now_info">
        <div class="wd_temp">{{ weather.temp !== '' ? weather.temp + '°' : '--°' }}</div>
        <div class="wd_desc">{{ weather.desc || '获取中...' }}</div>
        <div class="wd_meta">{{ metaText }}</div>
      </div>
    </div>

    <!-- 未来几天 -->
    <div class="wd_days">
      <div class="wd_days_t">未来 3 天</div>
      <div class="wd_day_list">
        <div v-for="(d, i) in forecast" :key="i" class="wd_day">
          <span class="wd_day_name">{{ d.name }}</span>
          <span class="wd_day_temp">{{ d.temp }}</span>
          <span class="wd_day_desc">{{ d.desc }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { getWeather, getForecast, DEFAULT_CITY, LOCALE_KEY, CACHE_TIME } from '@/utils/weather'

export default {
  name: 'WeatherBox',
  props: {
    // 文字配色：深色（白底卡片）/ 浅色（渐变 Hero）
    tone: {
      type: String,
      default: 'light'
    }
  },
  data() {
    return {
      weather: { temp: '', desc: '', code: 0 },
      forecast: [],
      cityName: DEFAULT_CITY.name
    }
  },
  computed: {
    isLight() {
      return this.tone === 'light'
    },
    iconType() {
      return this.mapIcon(this.weather.code)
    },
    metaText() {
      const parts = [this.cityName]
      if (this.weather.humidity !== '' && this.weather.humidity != null) parts.push('湿度 ' + this.weather.humidity + '%')
      if (this.weather.wind) parts.push(this.weather.wind)
      return parts.join(' · ')
    }
  },
  created() {
    this.loadWeather()
  },
  methods: {
    // WMO weather code -> 图标类型 + 中文描述
    mapIcon(code) {
      const c = Number(code)
      if (c === 0) return 'sun'
      if (c === 1 || c === 2) return 'partly'
      if (c === 3) return 'cloud'
      if (c >= 45 && c <= 48) return 'snow'
      if (c >= 51 && c <= 67) return 'rain'
      if (c >= 71 && c <= 77) return 'snow'
      if (c >= 80 && c <= 82) return 'rain'
      if (c >= 85 && c <= 86) return 'snow'
      if (c >= 95) return 'storm'
      return 'cloud'
    },
    descText(code) {
      const c = Number(code)
      const map = {
        0: '晴',
        1: '晴间多云',
        2: '多云',
        3: '阴',
        45: '雾',
        48: '雾凇',
        51: '小毛毛雨',
        53: '毛毛雨',
        55: '大毛毛雨',
        56: '冻毛毛雨',
        57: '强冻毛毛雨',
        61: '小雨',
        63: '中雨',
        65: '大雨',
        66: '冻雨',
        67: '强冻雨',
        71: '小雪',
        73: '中雪',
        75: '大雪',
        77: '雪粒',
        80: '阵雨',
        81: '强阵雨',
        82: '暴雨',
        85: '阵雪',
        86: '强阵雪',
        95: '雷阵雨',
        96: '雷阵雨伴冰雹',
        99: '强雷雨伴冰雹'
      }
      return map[c] || '多云'
    },
    async loadWeather() {
      // 1) 先用缓存，避免每次进来都闪一下
      const cached = this.readCache()
      if (cached) {
        this.weather = cached.weather
        this.forecast = cached.forecast
        this.cityName = cached.cityName
      }
      // 2) 再拉最新（失败时保留缓存，不报错）
      try {
        const loc = await getWeatherLocation()
        const [cur, fc] = await Promise.all([
          getWeather(loc.lat, loc.lon),
          getForecast(loc.lat, loc.lon)
        ])
        if (cur) {
          this.weather = {
            temp: cur.temperature,
            desc: this.descText(cur.weatherCode),
            code: cur.weatherCode,
            humidity: cur.humidity,
            wind: cur.wind
          }
        }
        if (fc && fc.length) {
          this.forecast = fc.map(item => ({
            name: item.name,
            temp: item.temp,
            desc: this.descText(item.weatherCode)
          }))
        }
        this.cityName = loc.name
        this.writeCache({ weather: this.weather, forecast: this.forecast, cityName: this.cityName })
      } catch (e) {
        // 静默失败：保持缓存或默认值，不打断页面
        if (!this.weather.temp) {
          this.weather = { temp: '', desc: '暂无天气数据', code: 2 }
        }
      }
    },
    readCache() {
      try {
        const raw = localStorage.getItem(LOCALE_KEY)
        if (!raw) return null
        const obj = JSON.parse(raw)
        if (!obj || !obj.time) return null
        if (Date.now() - obj.time > CACHE_TIME) return null
        return obj.data
      } catch (e) {
        return null
      }
    },
    writeCache(data) {
      try {
        localStorage.setItem(LOCALE_KEY, JSON.stringify({ time: Date.now(), data: data }))
      } catch (e) {
        // 忽略隐私模式下的写入失败
      }
    }
  }
}

// 定位：浏览器定位 -> 逆地理编码取城市名 -> 拿不到就默认北京
async function getWeatherLocation() {
  // 缓存坐标（30 分钟内不重复定位）
  const cached = readLocCache()
  if (cached) return cached

  // 1) 浏览器精确定位
  const geo = await browserGeo()
  if (geo) {
    // 用坐标反查城市名，查不到就显示「当前位置」
    const name = await reverseGeocode(geo.lat, geo.lon)
    const loc = { lat: geo.lat, lon: geo.lon, name: name || '当前位置' }
    writeLocCache(loc)
    return loc
  }
  // 2) 定位失败直接用默认城市（北京）
  //    不用 IP 定位：走代理时 IP 返回的是出口城市（如洛杉矶），比默认北京更离谱
  return { lat: DEFAULT_CITY.lat, lon: DEFAULT_CITY.lon, name: DEFAULT_CITY.name }
}

// 逆地理编码：坐标 -> 中文城市名
async function reverseGeocode(lat, lon) {
  try {
    const url = 'https://api.bigdatacloud.net/data/reverse-geocode-client' +
      `?latitude=${lat}&longitude=${lon}&localityLanguage=zh`
    const res = await fetch(url)
    if (!res.ok) return ''
    const data = await res.json()
    if (!data) return ''
    return data.city || data.locality || data.principalSubdivision || ''
  } catch (e) {
    return ''
  }
}

function readLocCache() {
  try {
    const raw = localStorage.getItem('dashboard_weather_loc')
    if (!raw) return null
    const obj = JSON.parse(raw)
    if (!obj || !obj.time) return null
    if (Date.now() - obj.time > CACHE_TIME) return null
    return obj.data
  } catch (e) {
    return null
  }
}

function writeLocCache(loc) {
  try {
    localStorage.setItem('dashboard_weather_loc', JSON.stringify({ time: Date.now(), data: loc }))
  } catch (e) {}
}

function browserGeo() {
  return new Promise(resolve => {
    if (!navigator.geolocation) return resolve(null)
    let done = false
    // 6 秒兜底：某些环境既不回调也不报错，直接当定位失败走默认城市
    const timer = setTimeout(() => {
      if (!done) {
        done = true
        resolve(null)
      }
    }, 6000)
    navigator.geolocation.getCurrentPosition(
      pos => {
        if (done) return
        done = true
        clearTimeout(timer)
        resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude })
      },
      () => {
        if (done) return
        done = true
        clearTimeout(timer)
        resolve(null)
      },
      { enableHighAccuracy: false, timeout: 5000, maximumAge: 30 * 60 * 1000 }
    )
  })
}
</script>

<style lang="scss" scoped>
.wd {
  display: flex;
  flex-direction: row;
  align-items: center;
  height: 100%;
  box-sizing: border-box;
  padding: 6px 0;
}

.wd_now {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 14px;
}

.wd_icon {
  flex: none;
  display: block;
  width: 44px;
  height: 44px;
}

.wd_svg {
  width: 100%;
  height: 100%;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.wd_sun_core {
  fill: #ffc247;
  stroke: none;
}

.wd_sun_sm {
  fill: #ffc247;
}

.wd_sun_ray line {
  stroke: #ffc247;
  stroke-width: 2.2;
}

.wd_cloud {
  fill: rgba(255, 255, 255, .28);
  stroke: currentColor;
}

.wd_drop line {
  stroke: #8ec5ff;
  stroke-width: 2.2;
}

.wd_drop circle {
  fill: #cfe6ff;
  stroke: none;
}

.wd_now_info {
  min-width: 0;
}

.wd_temp {
  font-size: 30px;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: .5px;
}

.wd_desc {
  margin-top: 6px;
  font-size: 12.5px;
}

.wd_meta {
  margin-top: 5px;
  font-size: 11.5px;
  line-height: 1.5;
  opacity: .8;
  word-break: break-all;
}

.wd_days {
  flex: 0 1 auto;
  box-sizing: border-box;
  padding-left: 14px;
  margin-left: 16px;
  border-left: 1px solid rgba(255, 255, 255, .25);
}

.wd_days_t {
  font-size: 11.5px;
  opacity: .75;
  margin-bottom: 8px;
  white-space: nowrap;
}

.wd_day_list {
  display: block;
}

// 预报格：竖排，每行一行文字，兼容性优先（不用 flex/gap）
.wd_day {
  display: block;
  box-sizing: border-box;
  padding: 5px 9px;
  margin-bottom: 6px;
  border-radius: 8px;
  background: rgba(255, 255, 255, .16);
  font-size: 11.5px;
  line-height: 1.6;
  word-break: break-all;
}

.wd_day:last-child {
  margin-bottom: 0;
}

.wd_day_name {
  margin-right: 4px;
}

.wd_day_temp {
  font-weight: 600;
  margin-right: 4px;
}

.wd_day_desc {
  opacity: .85;
}

// 窄屏回落为上下排列，避免右侧列挤压主信息
@media (max-width: 380px) {
  .wd {
    display: block;
  }

  .wd_days {
    width: auto;
    margin: 8px 0 0;
    padding: 8px 0 0;
    border-left: 0;
    border-top: 1px solid rgba(255, 255, 255, .25);
  }

  .wd_day_list {
    display: flex;
    flex-wrap: wrap;
  }

  .wd_day {
    flex: 1 1 30%;
    margin: 0 4px 4px 0;
  }
}

/* ===== 深色文字（白底卡片） ===== */
.wd.is-dark {
  color: #1f2b45;

  .wd_meta,
  .wd_days_t {
    color: #93a1bb;
  }

  .wd_desc {
    color: #5a6a86;
  }

  .wd_cloud {
    fill: #dbe4f5;
    stroke: #a9bbdb;
  }

  .wd_days {
    border-left-color: #e3e9f4;
  }

  .wd_day {
    background: #f4f6fb;
    color: #5a6a86;
  }

  .wd_day_temp {
    color: #1f2b45;
  }
}
</style>
