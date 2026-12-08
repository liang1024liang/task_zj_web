<script>
import { getSolarIcon } from '@/icons/solarIcons'
import { getSolarExtraIcon } from '@/icons/solarExtra'

export default {
  name: 'MenuItem',
  functional: true,
  props: {
    icon: {
      type: String,
      default: ''
    },
    title: {
      type: String,
      default: ''
    }
  },
  render(h, context) {
    const { icon, title } = context.props
    const vnodes = []

    // 图标一律以路由 meta.icon 为准：
    // 1) meta.icon 命中 solar 图标集 → 渲染 svg
    // 2) meta.icon 是 el-icon-* → 渲染 Element 图标字体
    // 3) 都没有 → 不渲染图标
    // 标题不再参与图标匹配（菜单改名不应导致图标丢失）
    let solarContent = ''
    if (icon) {
      solarContent = getSolarIcon(icon) || getSolarExtraIcon(icon)
    }

    if (solarContent) {
      vnodes.push(
        h('span', { class: 'menu-solar-icon' }, [
          h('svg', {
            class: 'menu-solar-svg',
            attrs: {
              viewBox: '0 0 24 24',
              'aria-hidden': 'true'
            },
            domProps: {
              innerHTML: solarContent
            }
          })
        ])
      )
    } else if (icon) {
      if (icon.includes('el-icon')) {
        vnodes.push(<i class={[icon, 'sub-el-icon']} />)
      } else {
        vnodes.push(<svg-icon icon-class={icon}/>)
      }
    }

    if (title) {
      vnodes.push(<span slot='title'>{(title)}</span>)
    }
    return vnodes
  }
}
</script>

<style scoped>
.sub-el-icon {
  color: currentColor;
  width: 1em;
  height: 1em;
}
</style>
