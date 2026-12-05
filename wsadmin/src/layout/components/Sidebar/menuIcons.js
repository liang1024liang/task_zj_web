/**
 * 一级菜单图标适配表（solar 图标集）。
 * 依据菜单标题名称匹配到对应的 solar 图标 key；
 * 未命中时返回空字符串，由 Item.vue 回退到原有 el-icon / svg-icon。
 */
const TITLE_ICON_RULES = [
  // 首页 / 欢迎
  { keys: ['首页', '欢迎', 'home', 'homepage', 'welcome'], icon: 'home' },
  // 账号管理 / 账号入库
  { keys: ['账号', '账户', 'account'], icon: 'account' },
  // 客服管理 / 坐席
  { keys: ['客服', '坐席', 'chat seat', 'customer', 'service'], icon: 'user-speak' },
  // 分流链接 / 分享链接
  { keys: ['分流', '链接', 'link', 'shunt'], icon: 'link' },
  // 营销管理
  { keys: ['营销', 'marketing', '推广'], icon: 'task' },
  // 数据管理
  { keys: ['数据', 'data', '统计'], icon: 'data-packet' },
  // IP 管理
  { keys: ['ip', '代理', 'proxy'], icon: 'globe' },
  // 系统配置
  { keys: ['系统配置', '配置', 'config', 'setting', '系统管理'], icon: 'settings' },
  // 素材 / 内容管理
  { keys: ['素材', '内容', '资源', 'content', 'material', '话术'], icon: 'folder' },
  // 权限配置
  { keys: ['权限', 'permission', '角色', 'role', '用户', 'user'], icon: 'role' },
  // 通用兜底
  { keys: ['工单', '订单', 'workorder', 'order'], icon: 'case' },
  { keys: ['团队', '员工', 'staff', 'team', 'group'], icon: 'users-group' }
]

/**
 * @param {string} title 菜单标题（可能是 i18n 翻译后的文本）
 * @returns {string} solar 图标 key，未命中返回 ''
 */
export function getLevel1SolarIcon(title) {
  if (!title) return ''
  const text = String(title).toLowerCase()
  for (const rule of TITLE_ICON_RULES) {
    if (rule.keys.some((k) => text.includes(k.toLowerCase()))) {
      return rule.icon
    }
  }
  return ''
}
