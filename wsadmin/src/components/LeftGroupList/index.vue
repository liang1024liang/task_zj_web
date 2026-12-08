<template>
  <div class="left_group_list" :class="[!show ? 'group_mian_hide' : '']">
    <div class="group_head_warp">
      <div class="group_head" @click="handleHeadClick">
        <!-- 折叠按钮：控制左侧分组面板显示/隐藏 -->
        <i
          v-if="showToggle"
          class="el-icon-d-arrow-left group_collapse_icon"
          @click.stop="emitToggle"
        />
        {{ title }} ({{ total }})
      </div>
      <div class="group_icon">
        <el-popover v-model="searchVisibleProxy" placement="top" width="230">
          <p>
            <el-select
              v-model="searchModel"
              :placeholder="$t('sys_c053')"
              clearable
              filterable
              size="small"
              style="width:100%;"
            >
              <el-option
                v-for="item in groupList"
                :key="item.id"
                :label="item.name"
                :value="item.name"
              />
            </el-select>
          </p>
          <div style="text-align: right; margin: 0">
            <el-button size="mini" type="text" @click="searchVisibleProxy = false">{{ $t('sys_c023') }}</el-button>
            <el-button size="mini" type="primary" @click="handleInitGroup">{{ $t('sys_c024') }}</el-button>
          </div>
          <i slot="reference" class="el-icon-search" style="margin-right: 10px;" />
        </el-popover>
        <el-popover v-model="addVisibleProxy" placement="top" width="230">
          <p>
            <el-input
              v-model="editModel"
              :placeholder="$t('sys_c112')"
              maxlength="10"
              show-word-limit
              size="small"
            />
          </p>
          <div style="text-align: right; margin: 0">
            <el-button size="mini" type="text" @click="addVisibleProxy = false">{{ $t('sys_c023') }}</el-button>
            <el-button
              :disabled="!editModel.trim()"
              :loading="submitLoading"
              size="mini"
              type="primary"
              @click="handleAdd"
            >{{ $t('sys_c024') }}
            </el-button>
          </div>
          <i slot="reference" class="el-icon-plus" @click.stop="handleAddIconClick" />
        </el-popover>
      </div>
    </div>
    <el-button v-if="loading" :loading="true" class="loading_icon" type="primary" />
    <template v-else>
      <div class="group_warp">
        <template v-if="groupList.length > 0">
          <transition-group name="fade">
            <div
              v-for="(item, idx) in groupList"
              :key="item.id || idx"
              :class="['group_item', isActive(item, idx) ? 'group_active' : '']"
              :draggable="true"
              @click="$emit('change-group', item, idx)"
              @dragstart="$emit('drag-start', idx)"
              @drop="$emit('move-sort', idx)"
              @dragover.prevent
            >
              <div class="group_name">
                <i
                  :class="['left_icon', isActive(item, idx) ? 'el-icon-folder-opened' : 'el-icon-folder']"
                  class="left_icon"
                />
                <span class="group_text">{{ item.name }}</span>
                <span class="group_count">【{{ item.count }}】</span>
              </div>
              <div class="group_icon group_ops" v-if="canOperate(item)">
                <el-popover :key="idx" v-model="item.visible" placement="top" width="230">
                  <p>
                    <el-input
                      v-model="editModel"
                      :placeholder="$t('sys_c112')"
                      clearable
                      maxlength="10"
                      show-word-limit
                      size="small"
                    />
                  </p>
                  <div style="text-align: right; margin: 0">
                    <el-button size="mini" type="text" @click="item.visible = false">{{
                      $t('sys_c023')
                    }}
                    </el-button>
                    <el-button
                      :disabled="!editModel.trim()"
                      :loading="submitLoading"
                      size="mini"
                      type="primary"
                      @click="handleEditSave(item)"
                    >{{ $t('sys_c024') }}
                    </el-button>
                  </div>
                  <i slot="reference" class="el-icon-edit" @click.stop="handleEditIconClick(item)" />
                </el-popover>
                <el-popconfirm
                  :cancel-button-text="$t('sys_c023')"
                  :confirm-button-text="$t('sys_c024')"
                  :title="$t('sys_c128')"
                  icon="el-icon-info"
                  @confirm="$emit('del-group', item, idx)"
                >
                  <i slot="reference" class="el-icon-delete" @click.stop />
                </el-popconfirm>
              </div>
            </div>
          </transition-group>
        </template>
        <div v-else class="text_empty">{{ $t('sys_mat013') }}</div>
      </div>
    </template>
  </div>
</template>

<script>
export default {
  name: 'LeftGroupList',
  props: {
    // 分组列表数据
    groupList: {
      type: Array,
      default: () => []
    },
    // 分组总数
    total: {
      type: Number,
      default: 0
    },
    // 面板标题
    title: {
      type: String,
      default: ''
    },
    // 当前选中的分组 id
    activeId: {
      type: [String, Number],
      default: ''
    },
    // 当前选中的分组下标（activeId 为空时用这个判断）
    activeIndex: {
      type: [String, Number],
      default: ''
    },
    // 面板是否显示
    show: {
      type: Boolean,
      default: true
    },
    // 是否显示折叠箭头（可控制是否显示该图标）
    showToggle: {
      type: Boolean,
      default: true
    },
    // 加载中
    loading: {
      type: Boolean,
      default: false
    },
    // 提交 loading
    submitLoading: {
      type: Boolean,
      default: false
    },
    // 搜索用的分组名称
    searchName: {
      type: String,
      default: ''
    },
    // 新增/编辑用的分组名称
    editName: {
      type: String,
      default: ''
    },
    // 搜索弹窗是否显示
    searchVisible: {
      type: Boolean,
      default: false
    },
    // 新增弹窗是否显示
    addVisible: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    // 搜索弹窗显示状态（双向）
    searchVisibleProxy: {
      get() {
        return this.searchVisible
      },
      set(val) {
        this.$emit('update:searchVisible', val)
      }
    },
    // 新增弹窗显示状态（双向）
    addVisibleProxy: {
      get() {
        return this.addVisible
      },
      set(val) {
        this.$emit('update:addVisible', val)
      }
    },
    // 搜索分组名称（双向）
    searchModel: {
      get() {
        return this.searchName
      },
      set(val) {
        this.$emit('update:searchName', val)
      }
    },
    // 新增/编辑分组名称（双向）
    editModel: {
      get() {
        return this.editName
      },
      set(val) {
        this.$emit('update:editName', val)
      }
    }
  },
  methods: {
    // 折叠箭头点击：切换面板显示状态
    emitToggle() {
      this.$emit('toggle', !this.show)
    },
    // 标题点击：清空筛选
    handleHeadClick() {
      this.$emit('change-group', {}, 'clear')
    },
    // 搜索弹窗里的"确定"：重新拉取分组
    handleInitGroup() {
      this.searchVisibleProxy = false
      this.$emit('init-group')
    },
    // 新增图标点击：重置表单
    handleAddIconClick() {
      this.editModel = ''
      this.$emit('edit-group', {}, 1)
    },
    // 编辑图标点击：回填表单
    handleEditIconClick(item) {
      this.editModel = item.name
      this.$emit('edit-group', item, 2)
    },
    // 保存新增
    handleAdd() {
      this.$emit('save-group', {}, 0)
    },
    // 保存编辑
    handleEditSave(item) {
      this.$emit('save-group', item, 2)
    },
    // 是否选中：优先用 id，其次用下标
    isActive(item, idx) {
      if (this.activeId !== '' && this.activeId !== null && this.activeId !== undefined) {
        return this.activeId === item.id
      }
      return this.activeIndex === idx
    },
    // 是否可编辑/删除：名称为"未分组"的系统默认分组不允许操作
    canOperate(item) {
      return !item || item.name !== '未分组'
    }
  }
}
</script>

<style scoped lang="scss">
.left_group_list {
  flex: 0 0 200px;
  margin-right: 16px;
}

.group_mian_hide {
  display: none;
}

.group_head_warp {
  display: flex;
  width: 220px;
  height: 40px;
  flex-shrink: 0;
  position: relative;
  font-size: 14px;
  color: #606266;
  align-items: center;
  padding: 0 8px 0 15px;
  box-sizing: border-box;
  justify-content: space-between;
  background: #f5f7fa;

  .group_head {
    cursor: pointer;
    display: flex;
    align-items: center;

    .group_collapse_icon {
      color: #409eff;
      font-size: 18px;
      margin-right: 10px;
    }
  }

  .group_icon {
    display: flex;

    i {
      cursor: pointer;
    }
  }
}

.group_warp {
  width: 220px;
  height: calc(100% - 40px);
  overflow-y: auto;
  flex-shrink: 0;
  flex-wrap: wrap;
  padding-top: 4px;

  // 分组项：胶囊样式
  .group_item {
    display: flex;
    width: 100%;
    margin: 6px 0;
    flex-shrink: 0;
    height: 38px;
    cursor: pointer;
    font-size: 13px;
    color: #606266;
    align-items: center;
    justify-content: space-between;
    padding: 0 8px 0 10px;
    box-sizing: border-box;
    border-radius: 8px;
    border: 1px solid transparent;
    background: #f7f8fa;
    transition: all 0.18s ease;

    .group_name {
      display: flex;
      align-items: center;
      min-width: 0;
      flex: 1;

      .left_icon {
        margin-right: 7px;
        flex-shrink: 0;
        font-size: 15px;
        color: #e6a23c;
      }

      .group_text {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 96px;
      }

      // 数量徽标
      .group_count {
        font-size: 11px;
        line-height: 16px;
        border-radius: 8px;
        flex-shrink: 0;
      }
    }

    // 操作按钮：hover 才显示
    .group_ops {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
      opacity: 0;
      transition: opacity 0.15s ease;

      i {
        cursor: pointer;
        font-size: 13px;
        color: #a8abb2;
        transition: color 0.15s ease, transform 0.15s ease;

        &:hover {
          color: #409eff;
          transform: scale(1.15);
        }
      }

      .el-icon-delete {
        margin-left: 0;
        position: relative;

        &:hover {
          color: #f56c6c;
        }
      }
    }
  }

  // hover 效果（排除选中项，避免覆盖渐变底导致白字看不清）
  .group_item:not(.group_active):hover {
    background: #eef3fb;
    color: #409eff;

    .group_ops {
      opacity: 1;

      i:hover {
        color: #409eff;
      }
    }
  }

  // 选中态：中浅蓝底 + 深蓝文字
  .group_active {
    background: #dcecff;
    color: #2b7cd3;
    border-color: #b3d5ff;
    box-shadow: 0 2px 6px rgba(64, 158, 255, 0.18);

    .left_icon {
      color: #2b7cd3;
    }

    .group_count {
      color: #909399;
    }

    // 选中态下操作图标默认就可见，hover 变主色
    .group_ops {
      opacity: 1;

      i {
        color: #a8abb2;

        &:hover {
          color: #409eff;
          transform: scale(1.15);
        }
      }

      .el-icon-delete:hover {
        color: #f56c6c;
      }
    }
  }

  // 选中项 hover：底色略加深，视觉上"压住"这一项
  .group_item.group_active:hover {
    background: #cfe4ff;
    box-shadow: 0 3px 10px rgba(64, 158, 255, 0.28);
  }
}

.loading_icon {
  margin-top: 10px;
}
</style>
