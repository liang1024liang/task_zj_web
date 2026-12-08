/**
 * 天气数据获取（Open-Meteo 免密钥接口）
 * 文档：https://open-meteo.com/en/docs
 *
 * 特点：
 * - 免注册、无 API Key、支持 CORS
 * - current 拿实时天气，daily 拿未来几天预报
 * - 任何失败都返回 null，由调用方静默降级
 */

// 缓存 key 与有效期（30 分钟）
export const LOCALE_KEY = 'dashboard_weather_cache'
export const CACHE_TIME = 30 * 60 * 1000

// 兜底城市（定位失败时使用）
export const DEFAULT_CITY = {
  name: '北京',
  lat: 39.9042,
  lon: 116.4074
}

/**
 * 获取实时天气
 * @returns {Promise<{temperature:number, weatherCode:number, humidity:number, wind:string}|null>}
 */
export async function getWeather(lat, lon) {
  try {
    const url = 'https://api.open-meteo.com/v1/forecast' +
      `?latitude=${lat}&longitude=${lon}` +
      '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m' +
      '&timezone=auto'
    const res = await fetch(url)
    if (!res.ok) return null
    const data = await res.json()
    if (!data || !data.current) return null
    const cur = data.current
    return {
      temperature: Math.round(cur.temperature_2m),
      weatherCode: cur.weather_code,
      humidity: cur.relative_humidity_2m,
      wind: formatWind(cur.wind_speed_10m, cur.wind_direction_10m)
    }
  } catch (e) {
    return null
  }
}

/**
 * 获取未来几天预报（跳过今天，取后 3 天）
 * @returns {Promise<Array<{name:string, temp:string, weatherCode:number}>|null>}
 */
export async function getForecast(lat, lon) {
  try {
    const url = 'https://api.open-meteo.com/v1/forecast' +
      `?latitude=${lat}&longitude=${lon}` +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min' +
      '&forecast_days=4&timezone=auto'
    const res = await fetch(url)
    if (!res.ok) return null
    const data = await res.json()
    if (!data || !data.daily || !data.daily.time) return null
    const list = []
    const names = ['今天', '明天', '后天', '大后天']
    for (let i = 1; i < data.daily.time.length && list.length < 3; i++) {
      list.push({
        name: names[i] || data.daily.time[i].slice(5),
        temp: `${Math.round(data.daily.temperature_2m_max[i])}°`,
        weatherCode: data.daily.weather_code[i]
      })
    }
    return list.length ? list : null
  } catch (e) {
    return null
  }
}

/**
 * 搜索城市（Open-Meteo Geocoding）
 * @returns {Promise<Array<{name:string, lat:number, lon:number}>|null>}
 */
export async function searchCity(name) {
  if (!name || !name.trim()) return null
  try {
    const url = 'https://geocoding-api.open-meteo.com/v1/search' +
      `?name=${encodeURIComponent(name.trim())}&count=8&language=zh&format=json`
    const res = await fetch(url)
    if (!res.ok) return null
    const data = await res.json()
    if (!data || !data.results || !data.results.length) return null
    return data.results.map(item => ({
      name: item.name,
      lat: item.latitude,
      lon: item.longitude,
      country: item.country || ''
    }))
  } catch (e) {
    return null
  }
}

// 风速 + 风向 -> 中文描述
function formatWind(speed, dir) {
  const s = Number(speed)
  if (!s && s !== 0) return ''
  const levels = [
    [1, '0 级'], [5, '1 级'], [8, '2 级'], [11, '3 级'],
    [14, '4 级'], [17, '5 级'], [20, '6 级'], [24, '7 级'],
    [28, '8 级'], [32, '9 级']
  ]
  let level = '9 级以上'
  for (let i = 0; i < levels.length; i++) {
    if (s <= levels[i][0]) {
      level = levels[i][1]
      break
    }
  }
  const dirs = ['北', '东北', '东', '东南', '南', '西南', '西', '西北']
  const d = Math.round((Number(dir) || 0) / 45) % 8
  return `${dirs[d]}风 ${level}`
}
