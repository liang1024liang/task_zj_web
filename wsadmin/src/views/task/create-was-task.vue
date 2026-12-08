<template>
  <div ref="heightEle" class="common-main">
    <div class="common-header">
      <el-button size="small" @click="$router.go(-1)">
        <i class="el-icon-back" />
        <span>{{ $t('sys_q006') }}</span>
      </el-button>
    </div>
    <div class="view_continer">
      <!-- 群发任务表单（新版设计稿样式，与弹窗旧版组件并存） -->
      <was-task-form-v2
        :config="taskConfig"
        @close="$router.go(-1)"
        @success="handleSuccess"
      />
    </div>
  </div>
</template>

<script>
import WasTaskFormV2 from '@/components/WasTaskFormV2/index'

export default {
  components: { WasTaskFormV2 },
  computed: {
    // 路由上带的配置（编辑时才有）
    taskConfig() {
      return this.$route.query.config || null
    }
  },
  methods: {
    handleSuccess() {
      this.$router.go(-1)
    }
  }
}
</script>

<style lang="scss" scoped>
.view_continer {
  width: 100%;
  position: relative;
  overflow-y: auto;
  padding: 0 15%;
  box-sizing: border-box;
}
</style>
