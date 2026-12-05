<script>
import { getSolarIcon } from '@/icons/solarIcons'
import { getSolarExtraIcon } from '@/icons/solarExtra'
import { getLevel1SolarIcon } from './menuIcons'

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
    },
    // 是否一级菜单（一级使用 solar 图标集适配）
    level1: {
      type: Boolean,
      default: false
    }
  },
  render(h, context) {
    const { icon, title, level1 } = context.props
    const vnodes = []

    // 一级菜单：优先使用 solar 图标集（按标题适配），其次按 meta.icon 名称命中 solar，最后回退旧图标
    let solarContent = ''
    if (level1) {
      const key = getLevel1SolarIcon(title)
      if (key) {
        solarContent = getSolarIcon(key) || getSolarExtraIcon(key)
      }
      if (!solarContent && icon) {
        solarContent = getSolarIcon(icon) || getSolarExtraIcon(icon)
      }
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
