<template>
  <el-breadcrumb class="app-breadcrumb" separator="/">
    <transition-group name="breadcrumb">
      <el-breadcrumb-item v-for="(item,index) in levelList" :key="item.path">
        <span v-if="item.redirect==='noRedirect'||index==levelList.length-1" class="no-redirect">{{ item.meta.title }}</span>
        <a v-else @click.prevent="handleLink(item)">{{ item.meta.title }}</a>
      </el-breadcrumb-item>
    </transition-group>
  </el-breadcrumb>
</template>

<script>
import pathToRegexp from 'path-to-regexp'

export default {
  data() {
    return {
      levelList: null
    }
  },
  watch: {
    $route(route) {
      // if you go to the redirect page, do not update the breadcrumbs
      if (route.path.startsWith('/redirect/')) {
        return
      }
      this.getBreadcrumb()
    }
  },
  created() {
    this.getBreadcrumb()
  },
  methods: {
    getBreadcrumb() {
      // only show routes with meta.title
      let matched = this.$route.matched.filter(item => item.meta && item.meta.title)

      this.levelList = matched.filter(item => item.meta && item.meta.title && item.meta.breadcrumb !== false)
    },
    pathCompile(path) {
      // To solve this problem https://github.com/PanJiaChen/vue-element-admin/issues/561
      const { params } = this.$route
      var toPath = pathToRegexp.compile(path)
      return toPath(params)
    },
    handleLink(item) {
      const { redirect, path } = item
      if (redirect) {
        this.$router.push(redirect)
        return
      }
      this.$router.push(this.pathCompile(path))
    }
  }
}
</script>

<style lang="scss" scoped>
/* 面包屑 —— 对齐参考站 .n-breadcrumb
   普通项 #767c82，末项 #333639（更深），分隔符 margin 0 8px */
.app-breadcrumb.el-breadcrumb {
  display: inline-block;
  font-size: 14px;
  font-weight: 400;
  line-height: 18px;
  margin-left: 0;

  .no-redirect {
    color: #767c82;
    cursor: text;
  }

  ::v-deep .el-breadcrumb__inner {
    color: #767c82;
    font-weight: 400;
  }

  ::v-deep .el-breadcrumb__inner a {
    color: #767c82;
    font-weight: 400;
  }

  /* 末级：颜色更深（参考站 #333639）
     注意：末级渲染的是 .no-redirect 这个 span，它自身带 color，
     会盖掉 .el-breadcrumb__inner 上的颜色，所以两级都要写。 */
  ::v-deep .el-breadcrumb__item:last-child {
    .el-breadcrumb__inner,
    .no-redirect {
      color: #333639;
      font-weight: 400;
    }
  }

  ::v-deep .el-breadcrumb__separator {
    color: #767c82;
    font-weight: 400;
    margin: 0 8px;
    user-select: none;
  }
}
</style>
