/**
 * whats-app-list 的假数据（仅用于本地调试，不走后端）
 * 用法：把下面 USE_MOCK 改成 true 即可，页面会自动走本地假数据
 */

// ★ 开关：true = 用假数据，false = 用真实接口
export const USE_MOCK = false

const COUNTRIES = [
  { code: 'cn', name: '中国' },
  { code: 'us', name: '美国' },
  { code: 'br', name: '巴西' },
  { code: 'jp', name: '日本' },
  { code: 'in', name: '印度' },
  { code: 'de', name: '德国' },
  { code: 'gb', name: '英国' },
  { code: 'ru', name: '俄罗斯' },
  { code: 'fr', name: '法国' },
  { code: 'id', name: '印度尼西亚' },
  { code: 'es', name: '西班牙' },
  { code: 'mx', name: '墨西哥' },
  { code: 'kr', name: '韩国' },
  { code: 'vn', name: '越南' },
  { code: 'th', name: '泰国' },
  { code: 'my', name: '马来西亚' },
  { code: 'sg', name: '新加坡' },
  { code: 'ph', name: '菲律宾' },
  { code: 'tr', name: '土耳其' },
  { code: 'sa', name: '沙特阿拉伯' },
  { code: 'ae', name: '阿联酋' },
  { code: 'nl', name: '荷兰' },
  { code: 'it', name: '意大利' },
  { code: 'pl', name: '波兰' },
  { code: 'ua', name: '乌克兰' },
  { code: 'eg', name: '埃及' },
  { code: 'ng', name: '尼日利亚' },
  { code: 'za', name: '南非' },
  { code: 'ar', name: '阿根廷' },
  { code: 'cl', name: '智利' },
  { code: 'co', name: '哥伦比亚' }
]

const ONLINE_STATES = ['online', 'online', 'online', 'offline', 'disabled']
const SCREEN_STATES = ['screen_on', 'screen_on', 'screen_off']
const LOAD_STATES = ['idle', 'busy', 'cooldown', 'offline']
const MODULE_STATES = ['ready', 'ready', 'offline']
const WA_STATES = ['foreground', 'background', '']
const BAN_APPEAL_STATES = ['UNBANNED', 'UNBANNED', 'IN_REVIEW', 'PERMANENT_BAN', 'BannedNum', '']
const MODELS = ['Redmi Note 12', 'iPhone 14', 'Samsung S23', 'Pixel 7', 'OPPO A57', 'vivo Y36']
const ACTIONS = ['消息发送', '群聊管理', '联系人同步', '自动化任务']
const GROUPS = ['华东组', '海外一组', '拉美组', '测试组']

// 固定种子的伪随机，保证每次刷新数据一致，方便对效果
function createRandom(seed) {
  let s = seed;
  return function() {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

export function createMockList(total = 46) {
  const rand = createRandom(20241204);
  const list = [];
  const now = Date.now();

  for (let i = 0; i < total; i++) {
    // 前 30 条固定轮流覆盖所有国家，保证每个国家都能被筛出来
    const country = i < COUNTRIES.length
      ? COUNTRIES[i]
      : COUNTRIES[Math.floor(rand() * COUNTRIES.length)];
    const offline = rand() > 0.6;
    list.push({
      id: 1000 + i,
      account: 'wa' + (100000 + Math.floor(rand() * 899999)) + '@gmail.com',
      deviceId: 'DEV-' + String(10000 + i).slice(-5),
      onlineState: ONLINE_STATES[Math.floor(rand() * ONLINE_STATES.length)],
      countryCode: country.code,
      countryName: country.name,
      deviceModel: MODELS[Math.floor(rand() * MODELS.length)],
      screenState: SCREEN_STATES[Math.floor(rand() * SCREEN_STATES.length)],
      loadState: LOAD_STATES[Math.floor(rand() * LOAD_STATES.length)],
      appVersionName: 'v' + (2 + Math.floor(rand() * 3)) + '.' + Math.floor(rand() * 20) + '.' + Math.floor(rand() * 9),
      moduleVersion: 'm' + (1 + Math.floor(rand() * 2)) + '.' + Math.floor(rand() * 15) + '.' + Math.floor(rand() * 9),
      moduleState: MODULE_STATES[Math.floor(rand() * MODULE_STATES.length)],
      phone: '+55 11 9' + String(1000 + Math.floor(rand() * 8999)) + '-' + String(1000 + Math.floor(rand() * 8999)),
      state: WA_STATES[Math.floor(rand() * WA_STATES.length)],
      supportBanAppealState: BAN_APPEAL_STATES[Math.floor(rand() * BAN_APPEAL_STATES.length)],
      supportedActions: ACTIONS[Math.floor(rand() * ACTIONS.length)],
      disconnectedAtMs: offline ? now - Math.floor(rand() * 30 * 24 * 3600 * 1000) : 0,
      staff_no: rand() > 0.5 ? 'S' + (100 + Math.floor(rand() * 800)) : '',
      work_id: rand() > 0.6 ? 'W' + (1000 + Math.floor(rand() * 8000)) : '',
      group_id: 200 + Math.floor(rand() * GROUPS.length),
      remark: rand() > 0.7 ? '测试备注 ' + i : ''
    });
  }
  return list;
}

export function createMockGroups() {
  // 每个分组的设备数量：按实际列表统计，跟列表数据保持一致
  const list = createMockList(46);
  return GROUPS.map((name, i) => ({
    id: 200 + i,
    name: name,
    count: list.filter(item => item.group_id === 200 + i).length
  }));
}

export function createMockPort() {
  const list = createMockList(46);
  const online = list.filter(item => item.onlineState === 'online').length;
  return {
    port_num: list.length,
    least_num: list.length - online,
    account_num: list.length,
    online_num: online,
    device_num: list.length,
    offline_num: list.length - online,
    today_device_num: 12,
    today_online_num: 8,
    today_least_num: 3,
    today_offline_num: 4,
    // 封号/申诉四项
    unbanned_num: 1020,
    in_review_num: 120,
    banned_num: 180,
    no_login_num: 64
  };
}

/**
 * 按请求参数过滤 + 分页，模拟后端 getaccountinfolist 的行为
 * @param {Object} params { page, limit, account, group_id, staff_no, lang, onlineState, screenState, loadState, moduleState }
 * @returns {{ total: number, list: Array }}
 */
export function filterMockList(params = {}) {
  let list = createMockList(46);

  if (params.account) {
    list = list.filter(item => item.account.includes(params.account));
  }
  if (params.deviceId) {
    list = list.filter(item => item.deviceId && item.deviceId.includes(params.deviceId));
  }
  if (params.group_id) {
    list = list.filter(item => item.group_id === params.group_id);
  }
  if (params.staff_no) {
    list = list.filter(item => item.staff_no === params.staff_no);
  }
  if (params.lang) {
    list = list.filter(item => item.countryCode === params.lang);
  }
  if (params.onlineState) {
    list = list.filter(item => item.onlineState === params.onlineState);
  }
  if (params.screenState) {
    list = list.filter(item => item.screenState === params.screenState);
  }
  if (params.loadState) {
    list = list.filter(item => item.loadState === params.loadState);
  }
  if (params.moduleState) {
    list = list.filter(item => item.moduleState === params.moduleState);
  }
  if (params.state) {
    list = list.filter(item => item.state === params.state);
  }
  if (params.supportBanAppealState) {
    list = list.filter(item => item.supportBanAppealState === params.supportBanAppealState);
  }

  const total = list.length;
  const page = params.page || 1;
  const limit = params.limit || 10;
  const start = (page - 1) * limit;

  return { total: total, list: list.slice(start, start + limit) };
}
