<template>
  <div class="was_task_form" v-loading="initLoading" element-loading-text="加载中...">
    <el-form ref="taskForm" :model="taskForm" :rules="taskRules" class="demo-ruleForm" label-width="120px" size="small">
      <el-row :gutter="20">
        <el-col>
          <el-form-item label="任务名称：" prop="task_name">
            <el-input v-model="taskForm.task_name" maxlength="20" show-word-limit />
          </el-form-item>
        </el-col>
      </el-row>
      <!-- <el-row :gutter="20">
        <el-col :span="18">
          <el-form-item class="custom_mess" label="选择WS账号：" prop="group_id">
            <div class="mess_01">
              <div class="mess_t_01">
                <span class="mess_t_02" style="cursor: pointer;" @click="clearWsBtn">{{ $t('sys_c049') }}</span>
              </div>
              <el-form-item label="选择分组：" label-width="100px" prop="group_id" style="margin-right: 20px;">
                <el-select
                  v-model="taskForm.group_id"
                  :placeholder="$t('sys_c052')"
                  style="margin-left: 20px;"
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
              <div class="mess_t_01">
                预计群发账号数: <span class="mess_t_02">{{ totalNum }}</span>
              </div>
            </div>
          </el-form-item>
        </el-col>
      </el-row> -->
      <!-- <el-row :gutter="20">
        <el-col :span="18">
          <el-form-item label="选择WS数据：" prop="ws_data">
            <el-radio-group v-model="taskForm.ws_data">
              <el-radio :label="1">WS粉丝数据</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row> -->
      <el-row :gutter="20">
        <el-col>
          <el-form-item label="选择设备：" prop="data_pack_id">
            <el-select v-model="taskForm.data_pack_id" :placeholder="$t('sys_c052')">
              <el-option
                v-for="item in datapackList"
                :key="item.id"
                :label="item.name+'(入库数量：'+item.into_num+'，剩余数量：'+item.residue_num+')'"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col>
          <el-form-item label="选择WS数据：" prop="data_pack_id">
            <el-select v-model="taskForm.data_pack_id" :placeholder="$t('sys_c052')">
              <el-option
                v-for="item in datapackList"
                :key="item.id"
                :label="item.name+'(入库数量：'+item.into_num+'，剩余数量：'+item.residue_num+')'"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col>
          <el-form-item label="群发模式：" prop="group_type">
            <el-radio-group v-model="taskForm.group_type" @change="sendModel">
              <el-radio :label="1">系统默认模式</el-radio>
              <el-radio :label="2">快打模式</el-radio>
              <!-- <el-radio :label="3">动态发送</el-radio> -->
              <!-- <el-radio :label="4">频道快打</el-radio>
              <el-radio :label="5">频道慢打</el-radio> -->
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col>
          <el-form-item>
            <el-alert :closable="false" description="群发账号同时执行群发，都是群发第一条话术，后续话术需要粉丝回复才触发发送" title="系统默认模式" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col>
          <el-form-item>
            <div class="number_01">
              <span class="number_02">账号每群发</span>
              <span class="number_03">
                <el-input-number
                  v-model="taskForm.group1_num"
                  :min="1"
                  label="描述文字"
                  style="width: 120px;"
                  type="number"
                />
              </span>
              <span class="number_02">条数据则完成账号群发任务。</span>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
      <el-collapse-transition>
        <el-row v-if="taskForm.group_type!==2&&taskForm.group_type!==4" :gutter="20">
          <el-col>
            <el-form-item>
              <div class="number_01">
                <span class="number_02">每个账号群发间隔为：</span>
                <span class="number_03">
                  <el-input-number
                    v-model="taskForm.sleep1_num"
                    :min="1"
                    style="width: 120px;"
                    type="number"
                    @blur="handleKeyUp"
                  />
                </span>
                <span class="number_02">~</span>
                <span class="number_03">
                  <el-input-number
                    v-model="taskForm.sleep2_num"
                    :min="taskForm.sleep1_num+1"
                    style="width: 120px;"
                    type="number"
                    @blur="checkSleep1"
                  />
                </span>
                <span class="number_02">秒。</span>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-collapse-transition>
      <!-- <el-collapse-transition>
        <el-row v-if="taskForm.group_type !==3&&taskForm.group_type!==4&&taskForm.group_type!==5" :gutter="20">
          <el-col>
            <el-form-item label="添加好友：" prop="is_friend">
              <el-radio-group v-model="taskForm.is_friend">
                <el-radio v-for="(item,idx) in friendOption" :key="idx" :label="idx">{{ item }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
      </el-collapse-transition> -->

      <el-collapse-transition>
        <el-row v-if="taskForm.group_type == 4||taskForm.group_type == 5" :gutter="20">
          <el-col>
            <el-form-item label="添加好友：" prop="is_friend">
              <el-radio-group v-model="taskForm.is_friend">
                <el-radio v-for="(item,idx) in friendOption" :key="idx" :label="idx">{{ item }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="18">
            <el-form-item label="频道名称：" prop="cname">
              <el-input v-model="taskForm.cname" maxlength="100" />
            </el-form-item>
          </el-col>
          <el-col :span="18">
            <el-form-item label="频道头像：">
              <div v-if="taskForm.cpicture" style="display: flex;align-items: center;">
                <img :src="taskForm.cpicture" style="width: 60px;height: 60px;cursor: pointer;margin-right: 10px;" @click="imgModel=true">
                <i class="el-icon-delete" style="font-size: 18px;; color:#f56c6c;cursor: pointer;" @click="taskForm.cpicture=''"></i>
              </div>
              <template v-else>
                <el-button class="custom_file1" :loading="isUpload" style="margin-top: 0;">
                  {{isUpload?$t('sys_q040'):$t('sys_c059') }}
                  <input type="file" ref='uploadclear' @change="checkDataIsUse" id="uploadFile" title=" " />
                </el-button>
              </template>
            </el-form-item>
          </el-col>
          <el-col :span="18">
            <el-form-item label="频道描述：">
              <el-input type="textarea" :rows="3" v-model="taskForm.cdesc" maxlength="200" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-collapse-transition>
      <el-row :gutter="20">
        <el-col>
          <el-form-item class="custom_say" label="群发话术：" prop="materialData">
            <div class="mess_01">
              <el-button
                v-for="(item,idx) in btnOption"
                v-show="item!=''"
                :key="idx"
                size="mini"
                type="primary"
                @click="showPropModel(idx)"
              >{{ item }}
              </el-button>
              <el-table
                :cell-style="{ textAlign: 'center' }"
                :data="taskForm.materialData"
                :header-cell-style="{ color: '#909399', textAlign: 'center' }"
                style="width: 100%"
              >
                <el-table-column :label="$t('sys_g020')" type="index" />
                <el-table-column :label="$t('sys_g091')" min-width="120" prop="type">
                  <template slot-scope="scope">
                    <span>{{ sourceOption[scope.row.type] }}</span>
                  </template>
                </el-table-column>
                <el-table-column :label="$t('sys_mat019')" min-width="100" prop="content">
                  <!-- 自定义列标题：header 插槽拿不到 scope.row，但能通过 scope.store.states.data 拿到整表数据 -->
                  <template slot="header" slot-scope="headerScope">
                    <span class="custom_table_header">
                      <i class="el-icon-warning" v-if="getHeaderFirstUrl(headerScope)" />
                      <i v-if="!getHeaderFirstUrl(headerScope)" > {{ $t('sys_mat019') }}</i>
                      <i v-if="getHeaderFirstUrl(headerScope)" class="header_url">
                        {{ getHeaderFirstUrl(headerScope) }}
                      </i>
                    </span>
                  </template>
                  <template slot-scope="scope">
                    <span v-if="scope.row.type==1||scope.row.type==5||scope.row.type==6" class="content_01">{{ scope.row.content }}</span>
                    <div v-if="scope.row.type==2">
                      <img :src="scope.row.content" class="content_02">
                      <el-input v-model="scope.row.remark" :rows="2" placeholder="请输入内容" type="textarea" />
                    </div>
                    <div v-if="scope.row.type==3">
                      <audio class="audio_src" controls>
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
                      <img :src="scope.row.content.img" class="content_02">
                      <div style="font-size:12px;">{{ $t('sys_l080') }}：{{ scope.row.content.url }}</div>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column :label="$t('sys_c010')" prop="address" width="120">
                  <template slot-scope="scope">
                    <el-button
                      v-if="scope.row.type!=5"
                      class="custom_btn"
                      size="mini"
                      @click="editScript(scope.row,scope)"
                    >
                      <i class="el-icon-edit" />
                    </el-button>
                    <el-button class="custom_btn" size="mini" @click="delScript(scope)">
                      <i class="el-icon-delete-solid" />
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item style="display: flex;justify-content: center;margin-left: -120px;">
        <el-button @click="handleCancel">{{ $t('sys_c023') }}</el-button>
        <el-button :loading="isLoading" type="primary" @click="submitForm('taskForm')">开始群发</el-button>
      </el-form-item>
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
        @closeDialog="showSource=false"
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
        class="demo-ruleForm"
        label-width="100px"
        size="small"
      >
        <template v-if="source_type==2">
          <el-form-item :label="$t('sys_mat096')+':'" prop="link_title">
            <el-input v-model="linkForm.link_title" :placeholder="$t('sys_mat061',{value:$t('sys_mat019')})" />
          </el-form-item>
          <el-form-item :label="$t('sys_mat097')+':'" prop="link_address">
            <el-input v-model="linkForm.link_address" :placeholder="$t('sys_mat102',{value:$t('sys_mat019')})" />
          </el-form-item>
        </template>
        <template v-if="source_type==4||source_type==6">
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
        <!-- <el-form-item>
          <div style="float:right;">
            <el-button @click="showLink=false">{{ $t('sys_c023') }}</el-button>
            <el-button type="primary" @click="submitLink('linkForm')">确认</el-button>
          </div>
        </el-form-item> -->
      </el-form>
    </el-dialog>

    <!-- 频道头像预览 -->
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
  name: 'WasTaskForm',
  components: {
    material,
    'el-image-viewer': () => import('element-ui/packages/image/src/image-viewer')
  },
  props: {
    // 编辑时传入的任务数据，新建时传 null
    config: {
      type: Object,
      default: null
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
        source_num: 1,
        group_id: '',
        ws_data: 1,
        data_pack_id: '',
        start_time: '',
        end_time: '',
        cpicture: '',
        group_type: 1,
        group1_num: 40,
        group2_num: 15,
        sleep_num: 20,
        sleep1_num: 10,
        sleep2_num: 15,
        group_say: 1,
        set_add: 1,
        is_friend: 1,
        cname: '',
        cdesc: '',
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
      // 基础数据加载中（分组列表、数据包列表）
      initLoading: true,
      // 两个基础数据接口各自的完成标记
      initLoadedGroup: false,
      initLoadedPack: false
    }
  },
  computed: {
    // 链接/卡片弹窗按类型给不同最小高度，避免两种表单切换时高度跳变
    linkDialogClass() {
      return this.source_type == 2 ? 'link_dialog link_dialog_link' : 'link_dialog link_dialog_card'
    },
    taskRules() {
      return {
        cname: [{ required: true, message: this.$t('sys_c052'), trigger: 'blur' }],
        task_name: [{ required: true, message: this.$t('sys_c052'), trigger: 'blur' }],
        group_id: [{ required: true, message: this.$t('sys_c052'), trigger: 'change' }],
        ws_data: [{ required: true, message: this.$t('sys_c052'), trigger: 'change' }],
        group_type: [{ required: true, message: this.$t('sys_c052'), trigger: 'change' }],
        is_friend: [{ required: true, message: this.$t('sys_c052'), trigger: 'change' }],
        data_pack_id: [{ required: true, message: this.$t('sys_g091'), trigger: 'change' }],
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
    // 用传入的 config 回填表单（新建时 config 为 null，不做任何事）
    initConfig() {
      const taskConfig = this.config
      if (!taskConfig || !(taskConfig instanceof Object)) return

      const config = JSON.parse(taskConfig.config_str)

      this.taskForm.task_name = taskConfig.name
      this.taskForm.group1_num = config.send_num
      this.taskForm.sleep1_num = config.min_time
      this.taskForm.sleep2_num = config.max_time
      this.taskForm.group_type = config.send_type || 0
      this.taskForm.is_friend = config.is_add_friend || 1
      this.taskForm.data_type = taskConfig.ws_data
      this.taskForm.send_type = taskConfig.group_type
      this.taskForm.send_num = taskConfig.group1_num
      this.taskForm.min_time = taskConfig.sleep1_num
      this.taskForm.max_time = taskConfig.sleep2_num
      this.taskForm.cname = config.cname
      this.taskForm.cdesc = config.cdesc
      this.taskForm.cpicture = config.cpicture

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
    // 两个基础数据接口都返回后才结束加载态
    checkInitLoad() {
      if (this.initLoadedGroup && this.initLoadedPack) {
        this.initLoading = false
      }
    },    checkSleep1(val) {
      setTimeout(() => {
        if (val.srcElement.value < this.taskForm.sleep1_num) {
          val.srcElement.value = this.taskForm.sleep1_num + 1
        }
      }, 500)
    },
    handleKeyUp(val) {
      setTimeout(() => {
        if (val.srcElement.value < 1) {
          val.srcElement.value = 1
        }
      }, 500)
    },
    // 从 header 插槽的 scope 里取出表格数据
    // header 插槽拿不到 scope.row，但 scope.store.states.data 就是整表数据
    getHeaderRows(headerScope) {
      if (!headerScope || !headerScope.store || !headerScope.store.states) return []
      return headerScope.store.states.data || []
    },
    // 取表头要显示的行内字段：根据超链类型取对应文案
    // url_type 就是 btnSource 的下标：0=视频链接 1=文本(广告)链接 2=按钮链接
    getHeaderFirstUrl(headerScope) {
      const rows = this.getHeaderRows(headerScope)
      if (!rows.length) return ''
      // 找第一条超链类型（type=7）的数据
      const linkRow = rows.find(item => item && item.type == 7)
      if (!linkRow || !linkRow.content) return ''
      const content = linkRow.content
      // type=7 时 content 是对象，url_type 是它的属性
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
    showPropModel(type) {
      this.is_index = ''
      this.source_id = ''
      this.source_type = type
      // 每次打开都要重置，避免带上一次打开时残留的值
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
    // 弹窗每次打开都是重新渲染（v-if），这里负责把表单数据复位成初始值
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
      this.taskForm.cpicture = ""
      if (val === 4) {
        this.taskForm.is_friend = 1
      }
    },
    async checkDataIsUse(e) {
      let imgFormat = ["jpg", "jpeg", "png"]
      let files = this.$refs.uploadclear.files[0]
      let fileSize = files.size / 1024 / 1024
      let fileType = files.name.split(".").pop()
      if (fileSize > 1 || imgFormat.indexOf(fileType) == -1) {
        this.$refs.uploadclear.value = null
        return successTips(this, "error", "请选择正确的文件")
      }
      let formData = new FormData()
      formData.append('file', files)
      this.isUpload = true
      const { data: { url } } = await materialFile(formData)
      this.isUpload = false
      this.taskForm.cpicture = url
    },
    submitForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          const materialItem = this.taskForm.materialData.map(item => {
            if (item.type === 7) {
              return { ...item, content: JSON.stringify(item.content) }
            }
            return item
          })
          const params = {
            config_str: JSON.stringify({
              data_type: this.taskForm.ws_data,
              send_type: this.taskForm.group_type,
              send_num: this.taskForm.group1_num,
              min_time: this.taskForm.sleep1_num,
              max_time: this.taskForm.sleep2_num,
              cname: this.taskForm.cname,
              cdesc: this.taskForm.cdesc,
              cpicture: this.taskForm.cpicture,
              is_add_friend: this.taskForm.is_friend,
              material_num: this.taskForm.materialData.length
            }),
            name: this.taskForm.task_name,
            cname: this.taskForm.cname,
            cdesc: this.taskForm.cdesc,
            cpicture: this.taskForm.cpicture,
            group_id: this.taskForm.group_id,
            data_type: this.taskForm.ws_data,
            data_pack_id: this.taskForm.data_pack_id,
            send_type: this.taskForm.group_type,
            send_num: this.taskForm.group1_num,
            min_time: this.taskForm.sleep1_num,
            max_time: this.taskForm.sleep2_num,
            is_add_friend: this.taskForm.is_friend,
            material_list: materialItem
          }
          if (this.taskForm.group_type == 2) {
            delete params.min_time
            delete params.max_time
          }
          if (this.taskForm.group_type == 3) {
            delete params.is_add_friend
          }
          if (this.taskForm.group_type == 4) {
            delete params.min_time
            delete params.max_time
          }
          this.isLoading = true
          addsendmsgtask(params).then(res => {
            this.isLoading = false
            if (res.code != 0) return
            // 通知父组件：提交成功并关闭
            this.$emit('success')
          })
        } else {
          console.log('error submit!!')
          return false
        }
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
        } else {
          console.log('error submit!!')
          return false
        }
      })
    },
    editScript(row, idx) {
      if (row.type == 6) {
        this.is_index = idx.$index
        this.source_type = 6
        // 弹窗内容由 source_type 决定，先给数据再打开，避免打开瞬间渲染出空表单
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
    // 取消：通知父组件关闭弹窗
    handleCancel() {
      this.$emit('close')
    }
  }
}
</script>

<style lang="scss" scoped>
.was_task_form {
  width: 100%;
  // 最小高度：接口返回前先占位，避免弹窗从 0 高度突然撑起来（闪烁）
  min-height: 420px;
  // 弹窗里内容可能很长，给个最大高度并允许滚动
  max-height: calc(100vh - 220px);
  overflow-y: auto;
  padding-right: 10px;
  box-sizing: border-box;

  .mess_title {
    font-weight: 400;
    color: #1f2f3d;
    font-size: 22px;
  }

  .content_01 {
    display: flex;
    overflow: auto;
    white-space: nowrap;
    word-wrap: break-word;
    text-overflow: ellipsis;
  }

  .audio_src {
    width: 140px;
    height: 30px;
  }

  .content_02 {
    width: 44px;
    height: 28px;
  }

  .custom_btn {
    padding: 0;
    color: #409eff;
    background: transparent;
    border-color: transparent;

    i {
      font-size: 16px;
    }
  }

  // 自定义列标题
  .custom_table_header {
    display: flex;
    align-items: center;
    justify-content: center;
    i {
      margin-right: 4px;
      font-size: 14px;
      font-style: normal;
      color: #909399;
    }
    .el-icon-warning{
      color: #e6a23c;
      font-size: 18px;
    }
    .header_url{
      font-size: 14px;
      font-weight: bold;
      color: #f56c6c;
    }
  }

  ::v-deep .el-alert {
    background: #ecf5ff;

    .el-alert__title {
      color: #409eff;
      font-size: 16px;
    }
  }

  ::v-deep .el-alert__description {
    font-size: 14px;
    line-height: 24px;
  }

  .custom_mess, .custom_say {
    .mess_01 {
      width: 100%;
      padding: 10px 16px 10px 16px;
      background-color: #ecf5ff;
      border-radius: 4px;
      position: relative;
      box-sizing: border-box;

      .mess_t_01 {
        font-size: 12px;
        display: flex;
        justify-content: flex-end;

        .mess_t_02 {
          color: #409eff;
          font-weight: bold;
        }
      }
    }
  }

  .custom_say {
    .mess_01 {
      border-radius: 4px;
      background: transparent;
      border: 1px solid #dcdfe6;
    }
  }

  .number_01 {
    display: flex;
    font-size: 12px;
    line-height: 16px;

    .number_02 {
      display: flex;
      align-items: center;
    }

    .number_03 {
      margin: 0 5px;
    }
  }
}
</style>

<style lang="scss" scoped>
.tips_link {
  position: absolute;
  top: -30px;
  left: 73px;
  font-weight: bold;
  font-size: 14px;
  color: blue;
  text-shadow: 0 0 5px #fff, 0 0 10px #fff, 0 0 20px var(--accent);
  animation: glow-pulse 2s infinite alternate;
}

@keyframes glow-pulse {
  from { text-shadow: 0 0 5px #fff, 0 0 10px #fff, 0 0 20px var(--accent); }
  to { text-shadow: 0 0 10px #fff, 0 0 20px var(--accent), 0 0 30px var(--primary); }
}
</style>

<!-- 链接弹窗用了 append-to-body，会渲染到 body 下，scoped 样式管不到，所以这里用全局样式 -->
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
