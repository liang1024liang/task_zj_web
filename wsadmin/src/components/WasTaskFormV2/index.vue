<template>
  <div class="wtf2" :class="{ 'is-dialog': variant === 'dialog' }" v-loading="initLoading" element-loading-text="加载中...">
    <!-- 页面头 -->
    <div class="wtf2_hero" v-if="variant !== 'dialog'">
      <div>
        <h1>创建群发任务</h1>
        <p>配置设备数据源、发送策略与群发话术，创建后立即下发到设备执行</p>
      </div>
      <div class="wtf2_live" v-if="!initLoading">● 服务正常</div>
    </div>

    <!-- 步骤条 -->
    <div class="wtf2_steps" v-if="variant !== 'dialog'">
      <div class="wtf2_step on"><i>1</i>基础信息</div>
      <div class="wtf2_step_bar" />
      <div class="wtf2_step on"><i>2</i>发送策略</div>
      <div class="wtf2_step_bar" />
      <div class="wtf2_step"><i>3</i>素材话术</div>
      <div class="wtf2_step_bar" />
      <div class="wtf2_step"><i>4</i>确认下发</div>
    </div>

    <el-form
      ref="taskForm"
      :model="taskForm"
      :rules="taskRules"
      class="wtf2_form"
      label-position="top"
      size="small"
    >
      <div class="wtf2_layout">
        <!-- 左列 -->
        <div class="wtf2_main">
          <!-- 合并卡片：基础信息 / 发送策略 / 素材话术 -->
          <div class="wtf2_card">
            <div class="wtf2_card_hd">
              <div class="wtf2_idx">1</div>
              <h2>任务配置</h2>
              <span class="wtf2_hint">基础信息 · 发送策略 · 素材话术</span>
            </div>
            <div class="wtf2_card_bd">
              <el-form-item label="任务名称" prop="task_name" class="wtf2_field">
                <template slot="label">
                  <span class="wtf2_label">任务名称 <em>*</em></span>
                </template>
                <el-input
                  v-model="taskForm.task_name"
                  maxlength="20"
                  show-word-limit
                  placeholder="例如：精洗测试-01"
                />
              </el-form-item>

              <div class="wtf2_two">
                <el-form-item label="选择设备" prop="group_id" class="wtf2_field">
                  <template slot="label">
                    <span class="wtf2_label">选择设备 <em>*</em></span>
                  </template>
                  <el-select
                    clearable
                    v-model="taskForm.group_id"
                    :placeholder="$t('sys_c052')"
                    style="width: 100%;"
                    @change="changeAccountNum"
                  >
                    <el-option
                      v-for="item in accountGroupList"
                      :key="item.id"
                      :label="item.name+'(数量：'+item.count+'，在线：'+item.online_num+')'"
                      :value="item.group_id"
                    />
                  </el-select>
                </el-form-item>

                <el-form-item label="选择 WS 数据" prop="data_pack_id" class="wtf2_field">
                  <template slot="label">
                    <span class="wtf2_label">选择 WS 数据 <em>*</em></span>
                  </template>
                  <el-select clearable v-model="taskForm.data_pack_id" :placeholder="$t('sys_c052')" style="width: 100%;">
                    <el-option
                      v-for="item in datapackList"
                      :key="item.id"
                      :label="item.name+'(入库数量：'+item.into_num+'，剩余数量：'+item.residue_num+')'"
                      :value="item.id"
                    />
                  </el-select>
                </el-form-item>
              </div>

              <div class="wtf2_tip">
                <div class="wtf2_tip_ic">i</div>
                <div>
                  <template v-if="currentPack">
                    当前 WS 数据包 <b>入库 {{ currentPack.into_num }}</b> 条，<b>剩余 {{ currentPack.residue_num }}</b> 条。
                  </template>
                  <template v-else>请先选择 WS 数据包，这里会显示剩余可用数据量。</template>
                </div>
              </div>

              <!-- 分隔线 -->
              <div class="wtf2_divider" />

              <el-form-item label="群发模式" prop="group_type" class="wtf2_field wtf2_mode_item">
                <template slot="label">
                  <span class="wtf2_label">群发模式 <em>*</em></span>
                </template>
                <el-radio-group v-model="taskForm.group_type" class="wtf2_mode" @change="sendModel">
                  <el-radio :label="1" class="wtf2_mode_card">
                    <span class="wtf2_mode_t">
                      系统默认模式
                      <span class="wtf2_badge">推荐</span>
                    </span>
                    <span class="wtf2_mode_d">账号同时执行，统一发送第一条话术，后续话术需粉丝回复触发。</span>
                  </el-radio>
                  <div></div>
                  <!-- <el-radio :label="2" class="wtf2_mode_card">
                    <span class="wtf2_mode_t">
                      快打模式
                      <span class="wtf2_badge warn">高速</span>
                    </span>
                    <span class="wtf2_mode_d">不等待账号间隔，下发后立即全量推送，速度快。</span>
                  </el-radio> -->
                </el-radio-group>
              </el-form-item>

              <div class="wtf2_two">
                <el-form-item label="账号每群发" class="wtf2_field">
                  <template slot="label">
                    <span class="wtf2_label">账号每群发 <em>*</em><i class="wtf2_opt">条数据即完成</i></span>
                  </template>
                  <div class="wtf2_stepper">
                    <el-input-number
                      v-model="taskForm.group1_num"
                      :min="1"
                      controls-position="right"
                      @change="normalizeMinOne('group1_num', $event)"
                      style="width: 132px;"
                    />
                    <span class="wtf2_unit">条数据 / 账号</span>
                  </div>
                </el-form-item>

                <!-- 快打模式没有发送间隔 -->
                <el-form-item label="账号群发间隔" class="wtf2_field">
                  <template slot="label">
                    <span class="wtf2_label">
                      <i class="el-icon-warning" style="color: #f56c6c;font-size: 14px;" />账号群发间隔 <em>*</em>
                      <i class="wtf2_opt">每台设备每条消息间隔时间</i>
                    </span>
                  </template>
                  <div class="wtf2_stepper" v-if="!isFastMode">
                    <el-input-number
                      v-model="taskForm.interval_time"
                      :min="30"
                      controls-position="right"
                      style="width: 132px;"
                      @change="normalizeMinThirty('interval_time', $event)"
                    />
                     <span class="wtf2_unit" style="color: #f56c6c;font-weight: bold;">分钟</span>
                  </div>
                  <!-- <div class="wtf2_stepper" v-if="!isFastMode">
                    <el-input-number
                      v-model="taskForm.sleep1_num"
                      :min="1"
                      controls-position="right"
                      style="width: 132px;"
                      @blur="handleKeyUp"
                    />
                    <span class="wtf2_unit">~</span>
                    <el-input-number
                      v-model="taskForm.sleep2_num"
                      :min="taskForm.sleep1_num + 1"
                      controls-position="right"
                      style="width: 132px;"
                      @blur="checkSleep1"
                    />
                    <span class="wtf2_unit">秒</span>
                  </div>
                  <div class="wtf2_fast_note" v-else>
                    <i class="el-icon-success" />
                    快打模式无需设置发送间隔
                  </div> -->
                </el-form-item>
              </div>

              <div class="wtf2_tip" v-if="!isFastMode">
                <div class="wtf2_tip_ic">i</div>
                <div>间隔采用随机取值，规避平台风控；快打模式生效时该项配置将被忽略。</div>
              </div>
              <div class="wtf2_tip warn" v-else>
                <div class="wtf2_tip_ic">!</div>
                <div>快打模式不限制账号发送间隔，发送速度更快，但触发账号风控的概率相对较高，请谨慎使用。</div>
              </div>

              <!-- 分隔线 -->
              <div class="wtf2_divider" />

              <el-form-item label="群发话术" prop="materialData" class="wtf2_field">
                <template slot="label">
                  <div class="wtf2_say_head">
                    <span class="wtf2_label">群发话术 <em>*</em></span>
                    <div class="wtf2_say_ops">
                      <el-button
                        v-for="(item,idx) in btnOption"
                        v-show="item !== ''"
                        :key="idx"
                        class="wtf2_add_btn"
                        size="mini"
                        @click="showPropModel(idx)"
                      >{{ item }}</el-button>
                    </div>
                  </div>
                </template>

                <div class="wtf2_table_wrap">
                <el-table
                  :cell-style="{ textAlign: 'center', padding: '10px 0' }"
                  :data="taskForm.materialData"
                  :header-cell-style="{ color: '#5a6a86', textAlign: 'center', background: '#f7f9fd', fontWeight: 600 }"
                  style="width: 100%"
                >
                  <el-table-column :label="$t('sys_g020')" type="index" width="60" />
                  <el-table-column :label="$t('sys_g091')" min-width="120" prop="type">
                    <template slot-scope="scope">
                      <span>{{ sourceOption[scope.row.type] }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column :label="$t('sys_mat019')" min-width="100" prop="content">
                    <!-- 自定义列标题：header 插槽拿不到 scope.row，但能通过 scope.store.states.data 拿到整表数据 -->
                    <template slot="header" slot-scope="headerScope">
                      <span class="wtf2_th">
                        <i class="el-icon-warning" v-if="getHeaderFirstUrl(headerScope)" />
                        <i v-if="!getHeaderFirstUrl(headerScope)">{{ $t('sys_mat019') }}</i>
                        <i v-if="getHeaderFirstUrl(headerScope)" class="wtf2_th_url">
                          {{ getHeaderFirstUrl(headerScope) }}
                        </i>
                      </span>
                    </template>
                    <template slot-scope="scope">
                      <span v-if="scope.row.type==1||scope.row.type==5||scope.row.type==6" class="wtf2_content_01">{{ scope.row.content }}</span>
                      <div v-if="scope.row.type==2">
                        <img :src="scope.row.content" class="wtf2_content_02">
                        <el-input v-model="scope.row.remark" :rows="2" placeholder="请输入内容" type="textarea" />
                      </div>
                      <div v-if="scope.row.type==3">
                        <audio class="wtf2_audio" controls>
                          <source :src="scope.row.content" type="audio/mpeg">
                        </audio>
                      </div>
                      <div v-if="scope.row.type==4">
                        <video controls height="35" width="60">
                          <source :src="scope.row.content" type="video/mp4">
                        </video>
                        <el-input v-model="scope.row.remark" :rows="2" placeholder="请输入内容" type="textarea" />
                      </div>
                      <div v-if="scope.row.type==7">
                        <img :src="scope.row.content.img" class="wtf2_content_02">
                        <div class="wtf2_link_txt">{{ $t('sys_l080') }}：{{ scope.row.content.url }}</div>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column :label="$t('sys_c010')" prop="address" width="120">
                    <template slot-scope="scope">
                      <el-button
                        v-if="scope.row.type!=5"
                        class="wtf2_btn"
                        size="mini"
                        @click="editScript(scope.row,scope)"
                      >
                        <i class="el-icon-edit" />
                      </el-button>
                      <el-button class="wtf2_btn" size="mini" @click="delScript(scope)">
                        <i class="el-icon-delete-solid" />
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>
                </div>
              </el-form-item>
            </div>
          </div>
        </div>

        <!-- 右列 任务概览 -->
        <div class="wtf2_side">
          <div class="wtf2_card wtf2_sum">
            <div class="wtf2_card_hd">
              <div class="wtf2_idx ok">✓</div>
              <h2>任务概览</h2>
            </div>
            <div class="wtf2_sum_bd">
              <div class="wtf2_stat">
                <div class="wtf2_cell">
                  <span>预计发送账号</span>
                  <b>{{ totalNum || '—' }}<i v-if="totalNum">个</i></b>
                </div>
                <div class="wtf2_cell">
                  <span>预计发送量</span>
                  <b>{{ estimateCount || '—' }}<i v-if="estimateCount">条</i></b>
                </div>
              </div>
              <div class="wtf2_kv"><span>群发模式</span><b>{{ groupTypeText }}</b></div>
              <div class="wtf2_kv"><span>账号每群发</span><b>{{ taskForm.group1_num }} 条</b></div>
              <div class="wtf2_kv"><span>发送间隔</span><b>{{ isFastMode ? '不限制' : taskForm.interval_time + '分钟' }}</b></div>
              <div class="wtf2_kv"><span>话术条数</span><b>{{ taskForm.materialData.length }} 条</b></div>
              <div class="wtf2_kv"><span>预计耗时</span><b class="big">{{ estimateDuration }}</b></div>
            </div>
            <div class="wtf2_sum_fd">
              <el-button class="wtf2_submit" type="primary" :loading="isLoading" :disabled="isLoading" @click="submitForm('taskForm')">开始群发</el-button>
              <el-button class="wtf2_cancel" @click="handleCancel">{{ $t('sys_c023') }}</el-button>
            </div>
          </div>

          <div class="wtf2_warnbox">
            <b>温馨提示</b>
            <br>任务下发后将立即由设备执行，请确认数据源与话术内容无误。快打模式速度更快，但触发账号风控的概率相对较高。
          </div>
        </div>
      </div>

        <!-- 弹窗形态：右侧概览栏已含操作按钮，无需额外底栏 -->
      <div class="wtf2_footer" v-if="false">
        <el-button class="wtf2_cancel" @click="handleCancel">{{ $t('sys_c023') }}</el-button>
        <el-button class="wtf2_submit" type="primary" :loading="isLoading" :disabled="isLoading" @click="submitForm('taskForm')">开始群发</el-button>
      </div>
    </el-form>

    <!-- 选择素材 -->
    <el-dialog
      :close-on-click-modal="false"
      :title="$t('sys_mat108')"
      :visible.sync="showSource"
      center
      width="60%"
      append-to-body
      custom-class="source_dialog"
    >
      <material
        v-if="showSource"
        :message="childMess"
        @changeEle="getChildren"
        @closeDialog="showSource = false"
      />
    </el-dialog>

    <!-- 添加链接/卡片 -->
    <el-dialog
      :close-on-click-modal="false"
      :title="$t('sys_mat092')"
      :visible.sync="showLink"
      center
      width="560px"
      append-to-body
      :custom-class="linkDialogClass"
    >
      <el-form
        v-if="showLink"
        ref="linkForm"
        :model="linkForm"
        :rules="linkRules"
        label-width="100px"
        size="small"
      >
        <template v-if="source_type == 2">
          <el-form-item :label="$t('sys_mat096')+':'" prop="link_title">
            <el-input v-model="linkForm.link_title" :placeholder="$t('sys_mat061',{value:$t('sys_mat019')})" />
          </el-form-item>
          <el-form-item :label="$t('sys_mat097')+':'" prop="link_address">
            <el-input v-model="linkForm.link_address" :placeholder="$t('sys_mat102',{value:$t('sys_mat019')})" />
          </el-form-item>
        </template>
        <template v-if="source_type == 4 || source_type == 6">
          <el-form-item :label="$t('sys_mat098')+':'" prop="card_type">
            <el-radio-group v-model="linkForm.card_type">
              <el-radio :label="1">{{ $t('sys_mat101') }}</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item prop="card_text" style="margin-bottom: 10px;">
            <el-input v-model="linkForm.card_text" :placeholder="$t('sys_mat102')" :rows="8" type="textarea" />
          </el-form-item>
          <el-form-item>
            <el-checkbox v-model="linkForm.update_text">{{ $t('sys_mat099') }}</el-checkbox>
          </el-form-item>
        </template>
      </el-form>
    </el-dialog>

    <el-image-viewer v-if="imgModel" :url-list="[taskForm.cpicture]" @close="imgModel = false" />
  </div>
</template>

<script>
import { materialFile } from '@/api/article'
import { successTips } from '@/utils/index'
import material from '@/views/content/material.vue'
import { getdatapacklist } from '@/api/datamanage'
import { getsendmsggroup, addsendmsgtask } from '@/api/task'

export default {
  name: 'WasTaskFormV2',
  components: {
    material,
    'el-image-viewer': () => import('element-ui/packages/image/src/image-viewer')
  },
  props: {
    // 编辑时传入的任务数据，新建时传 null
    config: {
      type: Object,
      default: null
    },
    // 展示形态：page = 整页（带头部/步骤条），dialog = 弹窗（单列紧凑）
    variant: {
      type: String,
      default: 'page'
    }
  },
  data() {
    return {
      totalNum: 0,
      source_type: '',
      source_id: '',
      is_index: '',
      imgModel: false,
      isUpload: false,
      showLink: false,
      isLoading: false,
      // 创建任务幂等键：同一次提交（含网络失败后的重试）复用同一个，
      // 表单内容变更或创建成功后清空、下次提交重新生成。见 submitForm。
      submitIdempotencyKey: '',
      showSource: false,
      childMess: {
        check: false,
        is_show: 1,
        type: 0
      },
      btnSource: ['视频链接', '广告链接', '按钮链接'],
      taskForm: {
        groupNum: 0,
        task_name: '',
        group_id: '',
        group1_num: 5,
        data_pack_id: '',
        cpicture: '',
        group_type: 1,
        interval_time:30,
        materialData: []
      },
      linkForm: {
        link_title: '',
        link_address: '',
        card_type: 1,
        card_text: '',
        update_text: true
      },
      datapackList: [],
      accountGroupList: [],
      initLoading: true,
      initLoadedGroup: false,
      initLoadedPack: false
    }
  },
  computed: {
    // 快打模式：没有发送事件间隔
    isFastMode() {
      return this.taskForm.group_type === 2
    },
    groupTypeText() {
      return this.isFastMode ? '快打模式' : '系统默认模式'
    },
    // 当前选中的数据包
    currentPack() {
      return this.datapackList.find(item => item.id == this.taskForm.data_pack_id) || null
    },
    // 预计发送量：在线账号数 × 每个账号发送条数
    estimateCount() {
      if (!this.currentPack) return 0

      const accounts = Number(this.totalNum || 0)
      const perAccount = Number(this.taskForm.group1_num || 0)

      return accounts * perAccount
    },
    // 预计耗时：按发送间隔估算
    estimateDuration() {
      const total = this.estimateCount
      if (!total) return '待选择数据包'
      if (this.isFastMode) {
        const min = Math.floor(total / 60)
        return min < 60 ? `约 ${min} 分钟` : `约 ${Math.floor(min / 60)} 小时 ${min % 60} 分`
      }
      const accounts = Number(this.totalNum) || 1
      // interval_time 单位为秒
      const interval = Math.max(30, Number(this.taskForm.interval_time) || 30)
      const messagesPerAccount = Math.ceil(total / accounts)
      const totalSeconds = messagesPerAccount * interval
      const h = Math.floor(totalSeconds / 3600)
      const m = Math.floor((totalSeconds % 3600) / 60)
      const s = totalSeconds % 60
      if (!h && !m) return `约 ${s} 秒`
      if (!h) return s ? `约 ${m} 分 ${s} 秒` : `约 ${m} 分钟`
      return m ? `约 ${h} 小时 ${m} 分` : `约 ${h} 小时`
    },
    linkDialogClass() {
      return this.source_type == 2 ? 'link_dialog link_dialog_link' : 'link_dialog link_dialog_card'
    },
    taskRules() {
      return {
        task_name: [{ required: true, message: this.$t('sys_mat061',{value:this.$t('sys_g070')}), trigger: 'blur' }],
        group_id: [{ required: true, message: this.$t('sys_c089',{value:this.$t('sys_q145')}), trigger: 'change' }],
        group_type: [{ required: true, message: this.$t('sys_c052'), trigger: 'change' }],
        is_friend: [{ required: true, message: this.$t('sys_c052'), trigger: 'change' }],
        data_pack_id: [{ required: true, message: this.$t('sys_c089',{value:this.$t('sys_q144')}), trigger: 'change' }],
        materialData: [{ required: true, message: this.$t('sys_mat103'), trigger: 'change' }]
      }
    },
    linkRules() {
      return {
        link_title: [{
          required: true,
          message: this.$t('sys_mat061', { value: this.$t('sys_mat019') }),
          trigger: 'blur'
        }],
        link_address: [{
          required: true,
          message: this.$t('sys_mat061', { value: this.$t('sys_mat019') }),
          trigger: 'blur'
        }],
        card_type: [{ required: true, message: this.$t('sys_c052'), trigger: 'change' }],
        card_text: [{
          required: true,
          message: this.$t('sys_mat061', { value: this.$t('sys_mat019') }),
          trigger: 'blur'
        }]
      }
    },
    btnOption() {
      return ['', this.$t('sys_mat093'), '', this.$t('sys_mat095')]
    },
    friendOption() {
      return [this.$t('sys_l113'), this.$t('sys_l114')]
    },
    sourceOption() {
      return ['', this.$t('sys_mat008'), this.$t('sys_mat009'), this.$t('sys_mat010'), this.$t('sys_mat011'), this.$t('sys_mat091'), this.$t('sys_mat092'), this.$t('sys_mat113')]
    }
  },
  created() {
    this.initConfig()
    this.getGroupList()
    this.getDatalist()
  },
  methods: {
    initConfig() {
      const taskConfig = this.config
      if (!taskConfig || !(taskConfig instanceof Object)) return

      const config = JSON.parse(taskConfig.config_str)

      this.taskForm.task_name = taskConfig.name
      this.taskForm.group1_num = config.send_num
      this.taskForm.sleep1_num = config.min_time
      this.taskForm.sleep2_num = config.max_time
      this.taskForm.group_type = config.send_type || 0
      this.taskForm.send_type = taskConfig.group_type
      this.taskForm.min_time = taskConfig.sleep1_num
      this.taskForm.max_time = taskConfig.sleep2_num
      const interval = Number(config.interval_time)
      this.taskForm.interval_time = Number.isFinite(interval) && interval >= 30 ? interval : 30
      // 编辑场景回显选中的设备分组与 WS 数据包
      if (taskConfig.group_id) {
        this.taskForm.group_id = taskConfig.group_id
      }
      if (taskConfig.data_pack_id) {
        this.taskForm.data_pack_id = taskConfig.data_pack_id
      }

      const materialItem = (taskConfig.material_list || []).map(item => {
        if (item.type === 7) {
          return { ...item, content: JSON.parse(item.content) }
        }
        return item
      })
      this.taskForm.materialData = materialItem
    },
    async getGroupList() {
      const { data } = await getsendmsggroup({ page: 1, limit: 300 })
      this.accountGroupList = data.list || []
      this.refreshAccountNum()
      this.initLoadedGroup = true
      this.checkInitLoad()
    },
    getDatalist() {
      getdatapacklist({ page: 1, limit: 300 }).then(res => {
        this.datapackList = res.data.list || []
        this.initLoadedPack = true
        this.checkInitLoad()
      })
    },
    checkInitLoad() {
      if (this.initLoadedGroup && this.initLoadedPack) {
        this.initLoading = false
      }
    },
    checkSleep1(val) {
      setTimeout(() => {
        if (val.srcElement.value < this.taskForm.sleep1_num) {
          val.srcElement.value = this.taskForm.sleep1_num + 1
        }
      }, 500)
    },
    handleKeyUp(val) {
      setTimeout(() => {
        if (val && val.srcElement && val.srcElement.value < 10) {
          val.srcElement.value = 10
        }
      }, 500)
    },
    normalizeMinOne(field, value) {
      const number = Number(value)
      this.$set(this.taskForm, field, Number.isFinite(number) && number >= 1 ? number : 1)
    },
    normalizeMinThirty(field, value) {
      const number = Number(value)
      this.$set(this.taskForm, field, Number.isFinite(number) && number >= 30 ? number : 30)
    },
    getHeaderRows(headerScope) {
      if (!headerScope || !headerScope.store || !headerScope.store.states) return []
      return headerScope.store.states.data || []
    },
    getHeaderFirstUrl(headerScope) {
      const rows = this.getHeaderRows(headerScope)
      if (!rows.length) return ''
      const linkRow = rows.find(item => item && item.type == 7)
      if (!linkRow || !linkRow.content) return ''
      const content = linkRow.content
      if (typeof content === 'object') {
        return this.btnSource[content.url_type] || ''
      }
      return ''
    },
    getChildren(msg) {
      this.showSource = false
      const item = JSON.parse(msg)
      if (this.source_id) {
        for (let k = 0; k < this.taskForm.materialData.length; k++) {
          const index = this.taskForm.materialData[k]
          if (index.material_id == this.source_id || index.id == this.source_id) {
            this.$set(this.taskForm.materialData, k, { ...item, material_id: item.id })
          }
        }
      } else {
        this.taskForm.materialData.push({ ...item, material_id: item.id })
      }
      this.$refs.taskForm.clearValidate('materialData')
    },
    changeAccountNum() {
      const numbers = this.accountGroupList.filter(item => {
        return item.group_id == this.taskForm.group_id
      })
      this.totalNum = numbers.reduce((sum, item) => sum + Number(item.online_num || 0), 0)
    },
    // 分组数据加载完成后，若已有选中的分组则补算账号数
    refreshAccountNum() {
      if (this.taskForm.group_id) {
        this.changeAccountNum()
      }
    },
    showPropModel(type) {
      this.is_index = ''
      this.source_id = ''
      this.source_type = type
      this.childMess = { check: false, is_show: 1, type: 0 }
      if (type == 1) {
        this.childMess.type = ''
        this.showSource = true
      } else if (type == 2 || type == 4) {
        this.resetLinkForm()
        this.showLink = true
      } else if (type == 3) {
        this.taskForm.materialData.push({ type: 5, content: this.$t('sys_mat091') })
        this.$refs.taskForm.clearValidate('materialData')
      }
    },
    resetLinkForm() {
      this.linkForm = {
        link_title: '',
        link_address: '',
        card_type: 1,
        card_text: '',
        update_text: true
      }
    },
    sendModel(val) {
      this.taskForm.cpicture = ''
      if (val === 4) {
        this.taskForm.is_friend = 1
      }
    },
    async checkDataIsUse(e) {
      let imgFormat = ['jpg', 'jpeg', 'png']
      let files = this.$refs.uploadclear.files[0]
      let fileSize = files.size / 1024 / 1024
      let fileType = files.name.split('.').pop()
      if (fileSize > 1 || imgFormat.indexOf(fileType) == -1) {
        this.$refs.uploadclear.value = null
        return successTips(this, 'error', '请选择正确的文件')
      }
      let formData = new FormData()
      formData.append('file', files)
      this.isUpload = true
      const { data: { url } } = await materialFile(formData)
      this.isUpload = false
      this.taskForm.cpicture = url
    },
    submitForm(formName) {
      // 防重入：校验与请求期间 isLoading 为 true 时直接拦截，
      //避免快速连点/双击触发两次 addsendmsgtask。
      if (this.isLoading) return
      this.isLoading = true
      this.$refs[formName].validate((valid) => {
        if (!valid) {
          this.isLoading = false
          return false
        }
        const materialItem = this.taskForm.materialData.map(item => {
          if (item.type === 7) {
            return { ...item, content: JSON.stringify(item.content) }
          }
          return item
        })
        // interval_time 小于 30 按 30 处理，不设上限
        const intervalTime = Math.max(30, Number(this.taskForm.interval_time) || 30)
        const params = {
          config_str: JSON.stringify({
            name: this.taskForm.task_name,
            send_type: this.taskForm.group_type,
            send_num: this.taskForm.group1_num,
            interval_time: intervalTime,
            material_num: this.taskForm.materialData.length
          }),
          name: this.taskForm.task_name,
          group_id: this.taskForm.group_id,
          data_pack_id: this.taskForm.data_pack_id,
          send_type: this.taskForm.group_type,
          send_num: this.taskForm.group1_num,
          interval_time: intervalTime,
          material_list: materialItem
        }
        // 快打模式没有发送事件间隔
        if (this.isFastMode) {
          delete params.interval_time
        }
        // 幂等键：同一次提交复用，网络失败后点重试仍用同一个 key，
        // 后端按 key 判重可避免“请求实际已成功、前端以为失败又重发”建两个任务。
        // 注意：浏览器发出的 OPTIONS 预检没有 body、也不会进业务逻辑，
        // 若后端日志里把 OPTIONS 与 POST 合在一起计数也会误报两次。
        if (!this.submitIdempotencyKey) {
          const rand = Math.random().toString(36).slice(2, 10)
          this.submitIdempotencyKey = `task-${Date.now()}-${rand}`
        }
        params.idempotency_key = this.submitIdempotencyKey
        addsendmsgtask(params).then(res => {
          if (res.code != 0) return
          this.submitIdempotencyKey = ''
          this.$emit('success')
        }).catch(() => {
          // 请求层异常（含超时）时保留幂等键，复用同 key 重试；
          // 若后端实际已落库，重发同 key 应返回首次结果而非新建。
        }).finally(() => {
          this.isLoading = false
        })
      })
    },
    submitLink(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          this.showLink = false
          const index = this.taskForm.materialData[this.is_index]
          if (index) {
            for (let k = 0; k < this.taskForm.materialData.length; k++) {
              if (this.is_index === k) {
                const item = this.taskForm.materialData[k]
                item.content = this.linkForm.card_text
                this.$set(this.taskForm.materialData, k, item)
              }
            }
          } else {
            const newObj = { id: '', type: this.source_type == 2 ? 5 : 6 }
            newObj.title = this.source_type == 2 ? this.linkForm.link_title : ''
            newObj.content = this.source_type == 2 ? this.linkForm.link_address : this.linkForm.card_text
            this.taskForm.materialData.push(newObj)
          }
          this.$refs.taskForm.clearValidate('materialData')
        }
      })
    },
    editScript(row, idx) {
      if (row.type == 6) {
        this.is_index = idx.$index
        this.source_type = 6
        this.resetLinkForm()
        this.linkForm.card_text = row.content
        this.showLink = true
      } else {
        this.source_type = 1
        this.source_id = row.id || row.material_id
        this.childMess.type = String(row.type)
        this.showSource = true
      }
    },
    delScript(row) {
      for (let k = 0; k < this.taskForm.materialData.length; k++) {
        if (k === row.$index) {
          this.taskForm.materialData.splice(k, 1)
        }
      }
    },
    clearWsBtn() {
      this.taskForm.group_id = ''
      this.$nextTick(() => {
        this.$refs.taskForm.clearValidate('group_id')
      })
    },
    handleCancel() {
      this.$emit('close')
    }
  }
}
</script>

<style lang="scss" scoped>
.wtf2 {
  --brand: #3b6cf6;
  --brand-soft: #eef3ff;
  --ink: #1f2b45;
  --ink-2: #5a6a86;
  --ink-3: #93a1bb;
  --line: #e8ecf4;
  --ok: #12b76a;
  --warn: #f79009;

  width: 100%;
  color: var(--ink);

  .wtf2_hero {
    display: flex;
    align-items: flex-end;
    gap: 16px;
    margin-bottom: 18px;

    h1 {
      font-size: 22px;
      font-weight: 700;
      letter-spacing: .2px;
    }

    p {
      color: var(--ink-3);
      font-size: 13px;
      margin-top: 6px;
    }
  }

  .wtf2_live {
    margin-left: auto;
    font-size: 12px;
    color: var(--ok);
    background: #e8f8f0;
    border: 1px solid #c7f0dc;
    padding: 4px 12px;
    border-radius: 999px;
  }

  .wtf2_steps {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 18px;
    padding: 0 4px;
  }

  .wtf2_step {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: var(--ink-3);

    i {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-style: normal;
      font-size: 12px;
      background: #e6ebf5;
      color: #8794ad;
    }

    &.on {
      color: var(--ink);
      font-weight: 600;

      i {
        background: var(--brand);
        color: #fff;
        box-shadow: 0 0 0 4px rgba(59, 108, 246, .14);
      }
    }
  }

  .wtf2_step_bar {
    width: 46px;
    height: 2px;
    background: #e6ebf5;
    border-radius: 2px;
  }

  .wtf2_layout {
    display: flex;
    align-items: flex-start;
    gap: 20px;
  }

  .wtf2_main {
    flex: 1;
    min-width: 0;
  }

  .wtf2_side {
    width: 320px;
    flex: none;
    position: sticky;
    top: 16px;
  }

  .wtf2_card {
    background: #fff;
    border: 1px solid var(--line);
    border-radius: 14px;
    box-shadow: 0 2px 10px rgba(31, 43, 69, .05), 0 12px 32px rgba(31, 43, 69, .06);
    margin-bottom: 18px;
    overflow: hidden;
  }

  .wtf2_card_hd {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 16px 20px;
    border-bottom: 1px solid var(--line);

    h2 {
      font-size: 15px;
      font-weight: 600;
    }
  }

  .wtf2_idx {
    width: 26px;
    height: 26px;
    border-radius: 8px;
    background: var(--brand-soft);
    color: var(--brand);
    display: grid;
    place-items: center;
    font-size: 13px;
    font-weight: 700;

    &.ok {
      background: #e8f8f0;
      color: var(--ok);
    }
  }

  .wtf2_hint {
    font-size: 12px;
    color: var(--ink-3);
  }

  .wtf2_right {
    margin-left: auto;
    font-size: 12px;
    color: var(--ink-3);
  }

  .wtf2_card_bd {
    padding: 18px 20px;
  }

  .wtf2_two {
    display: flex;
    gap: 16px;

    > .wtf2_field {
      flex: 1;
      min-width: 0;
    }
  }

  .wtf2_label {
    font-size: 13px;
    font-weight: 600;
    color: var(--ink);
    display: flex;
    align-items: center;
    gap: 6px;

    em {
      font-style: normal;
      color: #f04438;
    }

    .wtf2_opt {
      font-style: normal;
      font-weight: 400;
      font-size: 12px;
      color: var(--ink-3);
    }
  }

  .wtf2_stepper {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .wtf2_unit {
    font-size: 13px;
    color: var(--ink-2);
    white-space: nowrap;
  }

  .wtf2_pill {
    font-size: 12px;
    color: var(--brand);
    background: var(--brand-soft);
    border-radius: 999px;
    padding: 4px 12px;
    white-space: nowrap;
  }

  .wtf2_fast_note {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 38px;
    font-size: 12.5px;
    color: var(--ok);
    background: #f2fbf6;
    border: 1px dashed #b7e8cd;
    border-radius: 9px;
    padding: 0 12px;
  }

  .wtf2_mode {
    display: flex;
    gap: 10px;
    width: 100%;

    ::v-deep .el-radio {
      flex: 1;
      min-width: 0;
      margin: 0;
      display: flex;
      align-items: flex-start;
      height: auto;
      padding: 10px 12px;
      border: 1.5px solid var(--line);
      border-radius: 10px;
      background: #fff;
      transition: .18s;
      position: relative;

      &:hover {
        border-color: #b9c9f0;
      }

      &.is-checked {
        border-color: var(--brand);
        background: linear-gradient(180deg, #f7f9ff, #fff);
        box-shadow: 0 0 0 3px rgba(59, 108, 246, .1);
      }
    }

    // 原生圆点缩到左上角显示，不隐藏（隐藏会破坏 label 激活行为导致选不中）
    ::v-deep .el-radio__input {
      margin-top: 2px;
      flex: none;
    }

    ::v-deep .el-radio__label {
      padding-left: 8px;
      white-space: normal;
      line-height: 1.4;
    }
  }
  .wtf2_mode_t {
    font-size: 13px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .wtf2_badge {
    font-size: 11px;
    padding: 2px 8px;
    border-radius: 6px;
    background: var(--brand-soft);
    color: var(--brand);
    font-weight: 500;

    &.warn {
      background: #fff3e5;
      color: var(--warn);
    }
  }

  .wtf2_mode_d {
    display: block;
    font-size: 11.5px;
    color: var(--ink-3);
    margin-top: 5px;
    line-height: 1.6;
  }

  .wtf2_tip {
    display: flex;
    gap: 10px;
    background: #f7f9fd;
    border: 1px dashed #d7e0f2;
    border-radius: 11px;
    padding: 12px 14px;
    font-size: 12.5px;
    color: var(--ink-2);
    line-height: 1.7;

    b {
      color: var(--ink);
    }

    &.warn {
      background: #fff8ec;
      border-color: #fde4b4;
      color: #8a6116;
    }
  }

  .wtf2_tip_ic {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #e6eeff;
    color: var(--brand);
    display: grid;
    place-items: center;
    font-size: 12px;
    flex: none;
    font-weight: 700;
  }

  // 分组分隔线（合并成一张卡片后用来区分三段）
  .wtf2_divider {
    height: 1px;
    background: var(--line);
    margin: 4px 0 20px;
  }

  // 话术标题行：标题在左，添加按钮在右
  .wtf2_say_head {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .wtf2_say_ops {
    display: flex;
    gap: 8px;
    margin-left: auto;
  }

  // 添加素材按钮：浅蓝底 + 主色字，轻量不抢标题视觉
  .wtf2_add_btn {
    height: 32px;
    padding: 0 15px;
    border-radius: 9px;
    font-size: 12.5px;
    font-weight: 600;
    color: var(--brand);
    background: var(--brand-soft);
    border: 1px solid transparent;
    box-shadow: none;
    transition: background .2s, color .2s, border-color .2s;

    &:hover,
    &:focus {
      color: var(--brand);
      background: #e3ebff;
      border-color: transparent;
    }

    &:active {
      background: #d8e3ff;
    }
  }

  // 话术表格：外层圆角容器 + 表头浅底，整体和页面卡片风格一致
  .wtf2_table_wrap {
    border: 1px solid var(--line);
    border-radius: 11px;
    overflow: hidden;
    background: #fff;
  }

  ::v-deep .wtf2_table_wrap .el-table {
    border: none;

    &::before {
      display: none;
    }

    th.el-table__cell {
      background: #f7f9fd;
      border-bottom-color: var(--line);
      font-size: 12.5px;
    }

    td.el-table__cell {
      border-bottom-color: var(--line);
      font-size: 13px;
      color: var(--ink);
    }

    .el-table__row:last-child td.el-table__cell {
      border-bottom: none;
    }

    .el-table__body tr:hover > td.el-table__cell {
      background: #f7f9fd;
    }
  }

  ::v-deep .wtf2_table_wrap .el-table__empty-text {
    color: var(--ink-3);
    font-size: 12.5px;
  }

  .wtf2_th {
    display: inline-flex;
    align-items: center;
    justify-content: center;

    .el-icon-warning {
      color: #e6a23c;
      font-size: 18px;
      margin-right: 4px;
    }

    .wtf2_th_url {
      font-size: 14px;
      font-weight: bold;
      color: #f56c6c;
    }
  }

  .wtf2_content_01 {
    display: flex;
    overflow: auto;
    white-space: nowrap;
    word-wrap: break-word;
    text-overflow: ellipsis;
  }

  .wtf2_content_02 {
    width: 44px;
    height: 28px;
  }

  .wtf2_audio {
    width: 140px;
    height: 30px;
  }

  .wtf2_link_txt {
    font-size: 12px;
  }

  .wtf2_btn {
    padding: 0;
    color: #409eff;
    background: transparent;
    border-color: transparent;

    i {
      font-size: 16px;
    }

    &:hover {
      color: var(--brand);
    }
  }

  .wtf2_sum {
    .wtf2_sum_bd {
      padding: 18px 20px 6px;
    }
  }

  .wtf2_stat {
    display: flex;
    gap: 10px;
    margin-bottom: 14px;
  }

  .wtf2_cell {
    flex: 1;
    background: #f7f9fd;
    border-radius: 11px;
    padding: 12px 14px;

    span {
      font-size: 11.5px;
      color: var(--ink-3);
      display: block;
    }

    b {
      font-size: 19px;
      font-weight: 700;

      i {
        font-style: normal;
        font-size: 12px;
        color: var(--ink-3);
        font-weight: 400;
        margin-left: 3px;
      }
    }
  }

  .wtf2_kv {
    display: flex;
    justify-content: space-between;
    font-size: 13px;
    padding: 9px 0;
    border-bottom: 1px dashed var(--line);

    span {
      color: var(--ink-3);
    }

    b {
      font-weight: 600;

      &.big {
        font-size: 15px;
        color: var(--brand);
      }
    }
  }

  .wtf2_sum_fd {
    padding: 14px 20px 20px;
  }

  .wtf2_submit {
    width: 100%;
    height: 42px;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 600;
    border: none;
    background: linear-gradient(135deg, #5b8cff, #2f5ae0);
    box-shadow: 0 6px 16px rgba(59, 108, 246, .32);
  }

  .wtf2_cancel {
    width: 100%;
    height: 42px;
    margin: 10px 0 0;
    border-radius: 10px;
    font-size: 14px;
    color: var(--ink-2);
    border: 1px solid var(--line);
    background: #fff;
  }

  .wtf2_warnbox {
    background: #fff8ec;
    border: 1px solid #fde4b4;
    border-radius: 11px;
    padding: 12px 14px;
    font-size: 12px;
    color: #8a6116;
    line-height: 1.7;

    b {
      color: #a4680a;
    }
  }

  .wtf2_footer {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    margin-top: 18px;
    padding-top: 16px;
    border-top: 1px solid var(--line);

    .wtf2_cancel,
    .wtf2_submit {
      width: auto;
      min-width: 110px;
      height: 40px;
      margin: 0;
    }
  }

  // 表单元素统一外观
  ::v-deep .wtf2_form .el-form-item {
    margin-bottom: 16px;

    &:last-child {
      margin-bottom: 0;
    }
  }

  // label-position=top：标签独占一行，自定义标签里已带红星，隐藏 element 自动生成的星号
  ::v-deep .wtf2_form .el-form-item__label {
    padding: 0 0 8px;
    line-height: 20px;
    text-align: left;
    float: none;
    display: block;
    width: auto !important;
  }

  ::v-deep .wtf2_form .el-form-item__label::before,
  ::v-deep .wtf2_form .el-form-item__label::after {
    display: none;
  }

  ::v-deep .wtf2_form .el-form-item__content {
    margin-left: 0 !important;
    line-height: normal;
  }

  ::v-deep .wtf2_form .el-input__inner,
  ::v-deep .wtf2_form .el-textarea__inner {
    border-radius: 9px;
    border-color: var(--line);
    height: 38px;
  }

  ::v-deep .wtf2_form .el-input__inner:focus,
  ::v-deep .wtf2_form .el-textarea__inner:focus {
    border-color: var(--brand);
    box-shadow: 0 0 0 3px rgba(59, 108, 246, .12);
  }

  ::v-deep .wtf2_form .el-input-number {
    line-height: 1;
  }

  ::v-deep .wtf2_form .el-input-number .el-input__inner {
    text-align: left;
    padding-left: 12px;
  }

  ::v-deep .wtf2_form .el-input__count,
  ::v-deep .wtf2_form .el-input__count-inner {
    background: transparent;
    color: var(--ink-3);
    font-size: 12px;
  }

  ::v-deep .wtf2_form .el-select .el-input__inner {
    border-radius: 9px;
  }

  // 弹窗形态：保持设计稿的双栏布局，仅做尺寸微调
  &.is-dialog {
    .wtf2_layout {
      display: flex;
      align-items: flex-start;
      gap: 16px;
    }

    .wtf2_main {
      flex: 1;
      min-width: 0;
    }

    .wtf2_side {
      width: 290px;
      flex: none;
      position: sticky;
      top: 0;
    }

    .wtf2_card {
      margin-bottom: 14px;

      &:last-child {
        margin-bottom: 0;
      }
    }

    .wtf2_card_bd {
      padding: 14px 16px;
    }

    .wtf2_mode {
      ::v-deep .el-radio {
        padding: 10px 12px;
      }
    }
  }
}
</style>

<!-- 弹窗用了 append-to-body，会渲染到 body 下，scoped 样式管不到，所以这里用全局样式 -->
<style lang="scss">
/* 链接弹窗：内容固定，不允许滚动 */
.link_dialog {
  overflow: hidden;

  .el-dialog__body {
    box-sizing: border-box;
  }
}
/* 链接类型（2 个输入项）：内容较少，给小一点的最小高度 */
.link_dialog_link {
  .el-dialog__body {
    min-height: 200px;
  }
}
/* 卡片类型（textarea + 复选框）：内容较多，给大一点的最小高度 */
.link_dialog_card {
  .el-dialog__body {
    min-height: 320px;
  }
}
/* 选择素材弹窗：内部 material.vue 是异步加载的，给个最小高度避免 0 高度撑开 */
.source_dialog {
  .el-dialog__body {
    min-height: 720px;
    overflow-y: auto;
    box-sizing: border-box;
  }
}
</style>
