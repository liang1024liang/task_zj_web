<template>
  <div class="">
    <el-form :inline="true" size="small" style="margin-top: 10px;">

      <el-form-item>
        <el-button type="primary" @click="showGroupModel">{{ $t('sys_q139') }}</el-button>
      </el-form-item>
      <el-form-item>
        <el-input v-model="invite_link" :placeholder="$t('sys_mat061',{value:$t('sys_q133')})" clearable />
      </el-form-item>
      <el-form-item>
        <el-input v-model="group_id" :placeholder="$t('sys_mat061',{value:$t('sys_rai087')})" clearable />
      </el-form-item>
      <el-form-item>
        <el-input v-model="group_num" :placeholder="$t('sys_mat061',{value:$t('sys_q135')})" clearable />
      </el-form-item>
      <el-form-item>
        <el-input v-model="reason" :placeholder="$t('sys_mat061',{value:$t('sys_c071')})" clearable />
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="getDetailList(1)">{{ $t('sys_c002') }}</el-button>
        <el-button icon="el-icon-refresh-right" @click="restQuery">{{ $t('sys_c049') }}</el-button>
      </el-form-item>
      <el-form-item class="fr" style="position: relative;z-index: 1;">
        <span v-if="join__account_status" style="margin-right: 10px;color: #ff4949">无可用账号，请删除进行中的任务</span>
        <span style="margin-right: 10px;">炸群数量:{{ task_num }}</span> 自动炸群:
        <el-switch v-model="auto_scamper" active-text="开启" inactive-text="关闭" @change="handleScamper" />
        <el-button :disabled="checkIdArry.length===0" style="margin-left: 10px;" type="primary" @click="handleBatchFun">
          批量处理
        </el-button>
        <el-button style="margin-left: 10px;" type="primary" @click="handleGroupHypeFun">批量炒群</el-button>
        <el-button :disabled="checkIdArry.length===0" style="margin-left: 10px;" type="danger" @click="handleDelBtn">
          {{ $t('sys_l048') }}
        </el-button>
        <el-button type="primary" @click="showConfig">{{ $t('sys_q140') }}</el-button>
        <el-button type="primary" @click="exportBtn">{{ $t('sys_c080') }}</el-button>
      </el-form-item>
    </el-form>
    <div>
      <div class="tab_check_warp">
        <i class="el-icon-info" />
        <div v-html="$t('sys_mat007',{value:checkIdArry.length})" />
      </div>
      <u-table
        ref="serveTable"
        v-loading="l_loading"
        :current-page="page"
        :data="detailDataList"
        :height="cliHeight"
        :page-size="limit"
        :page-sizes="pageOption"
        :pagination-show="false"
        :total="total"
        border
        element-loading-spinner="el-icon-loading"
        row-key="id"
        show-body-overflow="title"
        style="width: 100%;"
        use-virtual
        @selection-change="handleSelectionChange"
        @row-click="rowSelectChange"
      >
        <u-table-column :reserve-selection="true" type="selection" width="55" />
        <u-table-column :label="$t('sys_g020')" type="index" width="60" />
        <u-table-column :label="$t('sys_q133')" min-width="160" prop="invite_link" show-overflow-tooltip>
          <template slot-scope="scope">
            <span>{{ scope.row.invite_link || '-' }}</span>
          </template>
        </u-table-column>
        <u-table-column :label="$t('sys_rai087')" min-width="120" prop="qid">
          <template slot-scope="scope">
            {{ scope.row.qid || '-' }}
          </template>
        </u-table-column>
        <u-table-column :label="$t('sys_q142')" min-width="100" prop="member_num" />
        <!-- <u-table-column prop="task_num" label="炸群数量" minWidth="100" /> -->
        <u-table-column :label="$t('sys_q135')" min-width="100" prop="ad_account" />
        <u-table-column :label="$t('sys_l059')" prop="state" width="120">
          <template slot="header">
            <el-dropdown size="medium " trigger="click" @command="(command) => handleNewwork(command,1)">
              <span :class="[state?'dropdown_title':'']" style="color:#909399"> {{ $t('sys_l080') }}{{ $t('sys_c005') }}
                <i class="el-icon-arrow-down el-icon--right" />
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="(item,idx) in linkOptions"
                  :key="idx"
                  :class="{'dropdown_selected':idx==state}"
                  :command="idx"
                >{{ item === '' ? $t('sys_l053') : item }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </template>
          <template slot-scope="scope">
            <el-tag :type="scope.row.state==1?'success':'danger'" size="small"> {{
              linkOptions[scope.row.state] || '-'
            }}
            </el-tag>
          </template>
        </u-table-column>
        <u-table-column :label="$t('sys_l059')" prop="status" width="100">
          <template slot="header">
            <el-dropdown size="medium " trigger="click" @command="(command) => handleNewwork(command,2)">
              <span :class="[status?'dropdown_title':'']" style="color:#909399"> {{ $t('sys_l059') }}
                <i class="el-icon-arrow-down el-icon--right" />
              </span>
              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item
                  v-for="(item,idx) in statusOptions"
                  :key="idx"
                  :class="{'dropdown_selected':idx==status}"
                  :command="idx"
                >{{ item === '' ? $t('sys_l053') : item }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </template>
          <template slot-scope="scope">
            <el-tag
              :type="scope.row.status==1?'info':scope.row.status==2?'warning':scope.row.status==5?'success':'danger'"
              size="small"
            > {{ statusOptions[scope.row.status] || '-' }}
            </el-tag>
          </template>
        </u-table-column>
        <u-table-column :label="$t('sys_c071')" min-width="120" prop="reason">
          <template slot-scope="scope">
            {{ scope.row.reason || '-' }}
          </template>
        </u-table-column>
        <u-table-column :label="$t('sys_c008')" min-width="140" prop="itime">
          <template slot-scope="scope">
            <div>{{ scope.row.itime > 0 ? $baseFun.resetTime(scope.row.itime * 1000) : '-' }}</div>
          </template>
        </u-table-column>
      </u-table>
      <div class="layui_page">
        <el-pagination
          :current-page.sync="page"
          :page-size="limit"
          :page-sizes="pageOption"
          :total="total"
          background
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="setPageSize"
          @current-change="switchPage"
        />
      </div>
    </div>

    <el-dialog :close-on-click-modal="false" :visible.sync="groupModel" center title="上传群组" width="560px">
      <el-form
        ref="groupForm"
        :model="groupForm"
        :rules="groupRules"
        class="demo-ruleForm"
        label-width="90px"
        size="small"
      >
        <el-form-item :label="$t('sys_m063')+':'" prop="file_type">
          <el-radio-group v-model="groupForm.file_type" @change="radioChange">
            <el-radio :label="1">自定义</el-radio>
            <el-radio :label="2">上传文件</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="groupForm.file_type==2" :label="$t('sys_c052')+':'" prop="file_name">
          <div class="submit_btn">
            <el-button :loading="f_loading" class="custom_file1" style="margin-top: 0;">
              {{ f_loading ? $t('sys_q015') : $t('sys_c059') }}
              <input ref="uploadclear" title=" " type="file" @change="uploadFileBtn">
            </el-button>
            <div class="file_name">{{ groupForm.file_name }}</div>
          </div>
        </el-form-item>
        <el-form-item v-else :label="$t('sys_q117')+':'" prop="group_link">
          <el-input
            v-model="groupForm.group_link"
            :placeholder="$t('sys_mat061',{value:$t('sys_q117')})"
            clearable
            rows="6"
            type="textarea"
          />
        </el-form-item>
        <el-form-item label-width="0px" style="text-align:center;">
          <el-button @click="groupModel=false">{{ $t('sys_c023') }}</el-button>
          <el-button :loading="isLoading" type="primary" @click="submitLink('groupForm')">
            {{ isLoading ? $t('sys_q040') : $t('sys_c024') }}
          </el-button>
        </el-form-item>
      </el-form>
    </el-dialog>

    <el-dialog :close-on-click-modal="false" :visible.sync="configModel" center title="营销配置" width="860px">
      <el-form ref="taskForm" :model="taskForm" :rules="taskRules" label-width="100px" size="small">
        <el-form-item label="营销分组：" prop="market_group">
          <el-select v-model="taskForm.market_group" :placeholder="$t('sys_c052')">
            <el-option
              v-for="(item,idx) in marketingList"
              :key="idx"
              :label="item.name+'(数量：'+item.count+'，在线：'+item.online_num+')'"
              :value="item.group_id"
            />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('sys_q141')+'：'" class="custom_say" prop="materialData">
          <div class="mess_01">
            <el-button size="mini" type="primary" @click="showPropModel">{{ $t('sys_mat093') }}</el-button>
            <el-table
              v-loading="loading"
              :cell-style="{ textAlign: 'center' }"
              :data="taskForm.materialData"
              :header-cell-style="{ color: '#909399', textAlign: 'center' }"
              element-loading-background="rgba(255, 255, 255,1)"
              element-loading-spinner="el-icon-loading"
              style="width: 100%"
            >
              <el-table-column :label="$t('sys_g020')" type="index" width="100" />
              <el-table-column :label="$t('sys_g091')" min-width="100" prop="type">
                <template slot-scope="scope">
                  <span>{{ sourceOption[scope.row.type] }}</span>
                </template>
              </el-table-column>
              <el-table-column :label="$t('sys_mat019')" min-width="230" prop="content">
                <template slot-scope="scope">
                  <template v-if="scope.row.type!==7">
                    <el-tooltip :content="scope.row.content" effect="dark" placement="top">
                      <span
                        v-if="scope.row.type==1||scope.row.type==5||scope.row.type==6"
                        class="content_01"
                      >{{ scope.row.content }}</span>
                    </el-tooltip>
                  </template>
                  <div v-if="scope.row.type==2">
                    <img :src="scope.row.content" class="content_02" @click="showImg(scope.row.content)">
                    <el-input v-model="scope.row.remark" :rows="2" placeholder="请输入内容" type="textarea" />
                  </div>
                  <audio v-if="scope.row.type==3" class="audio_src" controls>
                    <source :src="scope.row.content" type="audio/mpeg">
                  </audio>
                  <video v-if="scope.row.type==4" controls height="35" width="60">
                    <source :src="scope.row.content" type="video/mp4">
                  </video>
                  <div v-if="scope.row.type==7" style="display: flex;align-items: center;flex-direction:column;">
                    <img :src="scope.row.content.img" class="content_02" @click="showImg(scope.row.content.img)">
                    <div style="font-size:12px;">{{ $t('sys_l080') }}：{{ scope.row.content.url }}</div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column :label="$t('sys_c010')" min-width="120" prop="address">
                <template slot-scope="scope">
                  <el-button
                    v-if="scope.row.type!==5"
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
        <el-form-item class="text-center" label-width="0px">
          <el-button :loading="isLoading" type="primary" @click="submitForm('taskForm')">保存</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>

    <el-dialog :close-on-click-modal="false" :visible.sync="showSource" center title="选择素材" width="60%">
      <material
        :key="source_type==1?Math.floor(new Date().getTime()):''"
        :message="childMess"
        @changeEle="getChildren"
        @closeDialog="showSource=false"
      />
    </el-dialog>
    <el-image-viewer
      v-if="imgModel"
      :on-close="closeViewer"
      :url-list="[taskForm.qavatar]"
      style="z-index:9999"
      @click.native="cloneImgpreview"
    />
    <!-- 批量处理 -->
    <el-dialog :close-on-click-modal="false" :visible.sync="batchModal.show" center title="批量处理" width="600px">
      <el-form
        ref="taskForm"
        :model="batchModal.formData"
        :rules="batchModal.rulesData"
        label-width="100px"
        size="small"
      >
        <el-form-item label="营销分组：" prop="market_group">
          <el-radio-group v-model="batchModal.formData.ptype">
            <el-radio :label="1">异常或者无效修改为进行中</el-radio>
            <el-radio :label="2">进行中修改为异常</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item class="text-center" label-width="0px">
          <el-button :loading="isLoading" @click="closeBatchModalForm">取消</el-button>
          <el-button :loading="isLoading" type="primary" @click="submitBatchModalForm">保存</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import material from '../content/material.vue';
import { successTips, resetPage } from '@/utils/index'
import {
  getmarketgroupinfotwolist,
  dooutexcel,
  addmarketgroupinfotwo,
  getpullgroupgroup,
  gettaskconfiginfo,
  dotaskconfiginfo,
  dobatchdelmarketgroupinfo,
  getsysconfig,
  upsysconfig,
  dosendmsgApi, doBatchMarketGroupInfoApi
} from '@/api/task'

export default {
  components: { material, 'el-image-viewer': () => import('element-ui/packages/image/src/image-viewer') },
  data() {
    return {
      page: 1,
      limit: 10,
      total: 0,
      join__account_status: 0,
      state: '',
      status: '',
      reason: '',
      cliHeight: 0,
      task_num: 0,
      is_index: '',
      group_id: '',
      group_num: '',
      imgModel: false,
      invite_link: '',
      ad_account: '',
      loading: false,
      groupFiles: null,
      l_loading: false,
      isLoading: false,
      f_loading: false,
      groupModel: false,
      configModel: false,
      source_type: null,
      showSource: false,
      detailDataList: [],
      marketingList: [],
      checkIdArry: [],
      auto_scamper: null,
      pageOption: resetPage(),
      groupForm: {
        group_link: '',
        file_name: '',
        file_type: 1
      },
      taskForm: {
        qavatar: '',
        market_group: '',
        materialData: [],
      },
      childMess: {
        check: false,
        is_show: 1,
        type: 0
      },
      batchModal: {
        show: false,
        formData: {
          ptype: 1
        },
        rulesData: {}
      }
    }
  },
  computed: {
    btnOption() {
      return ['', '99999']
    },
    taskRules() {
      return {
        market_group: [{
          required: true,
          message: this.$t('sys_mat061', { value: this.$t('sys_q117') }),
          trigger: 'blure'
        }],
        materialData: [{
          type: 'array',
          required: true,
          message: this.$t('sys_c089', { value: this.$t('sys_q141') }),
          trigger: 'change'
        }]
      }
    },
    sourceOption() {
      return ['', this.$t('sys_mat008'), this.$t('sys_mat009'), this.$t('sys_mat010'), this.$t('sys_mat011'), this.$t('sys_mat091'), this.$t('sys_mat092'), this.$t('sys_mat113')]
    },
    linkOptions() {
      return ['', this.$t('sys_q137'), this.$t('sys_q138'), this.$t('sys_l024')]
    },
    statusOptions() {
      return ['', this.$t('sys_l071'), this.$t('sys_l072'), this.$t('sys_g068'), this.$t('sys_g067'), this.$t('sys_mat047')]
    },
    groupRules() {
      return {
        file_type: [{
          required: true,
          message: this.$t('sys_c089', { value: this.$t('sys_q141') }),
          trigger: 'change'
        }],
        file_name: [{
          required: true,
          message: this.$t('sys_c089', { value: this.$t('sys_m064') }),
          trigger: 'change'
        }],
        group_link: [{
          required: true,
          message: this.$t('sys_mat061', { value: this.$t('sys_q117') }),
          trigger: 'blure'
        }],
      }
    }
  },
  watch: {
    showSource(val) {
      if (!val) {
        this.source_type = null;
      }
    }
  },
  created() {
    this.task_id = this.$route.query.task_id;
    this.getDetailList();
    this.initGroupConfig();
  },
  mounted() {
    this.setFullHeight();
    window.addEventListener('resize', this.setFullHeight);
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.setFullHeight);
  },
  methods: {
    radioChange() {
      this.groupFiles = '';
      this.groupForm.file_name = '';
      this.groupForm.group_link = ''
    },
    uploadFileBtn() {
      this.f_loading = true;
      this.groupFiles = this.$refs.uploadclear.files[0];
      this.groupForm.file_name = this.groupFiles.name;
      this.$refs.uploadclear.value = null;
      this.$refs.groupForm.clearValidate('file_name');
      this.f_loading = false;
    },
    restQuery() {
      this.status = ''
      this.reason = '';
      this.account = '';
      this.group_id = '';
      this.group_num = '';
      this.ad_account = '';
      this.invite_link = '';
      this.getDetailList(1);
    },
    setFullHeight() {
      this.cliHeight = document.documentElement.clientHeight - 260;
    },
    handleSelectionChange(row) {
      this.checkIdArry = row.map(item => {
        return item.id
      })
    },
    async initGroupConfig() {
      const { data: { auto_market_group }} = await getsysconfig();
      this.auto_scamper = auto_market_group === 1;
    },
    async handleScamper(e) {
      const { code } = await upsysconfig({
        auto_pull_group: -1,
        auto_big_group: -1,
        auto_market_group: this.auto_scamper ? 1 : 0
      });
      if (code !== 0) return;
      this.auto_scamper = e;
      successTips(this)
    },
    rowSelectChange(row) {
      const tableCell = this.$refs.serveTable;
      if (this.checkIdArry.includes(row.id)) {
        tableCell.toggleRowSelection([{ row: row, selected: false }]);
        return;
      }
      tableCell.toggleRowSelection([{ row: row, selected: true }]);
    },
    async getDetailList(num) {
      this.page = num || this.page;
      const params = {
        page: this.page,
        limit: this.limit,
        qid: this.group_id,
        reason: this.reason,
        ad_account: this.group_num,
        invite_link: this.invite_link,
        status: this.status || -1,
        state: this.state || -1
      }
      this.l_loading = true;
      const { data } = await getmarketgroupinfotwolist(params)
      this.l_loading = false;
      this.join__account_status = data.join__account_status;
      this.total = data.total;
      this.task_num = data.task_num;
      this.detailDataList = data.list || [];
    },
    handleNewwork(row, idx) {
      this.page = 1;
      idx === 1 ? this.state = row : this.status = row;
      this.getDetailList();
    },
    setPageSize(val) {
      this.limit = val;
      this.getDetailList();
    },
    switchPage(val) {
      this.page = val;
      this.getDetailList();
    },
    // sizeHandle(val){
    //   this.limit = val;
    //   this.getDetailList();
    // },
    // pageHandle(val){
    //   this.page = val;
    //   this.getDetailList();
    // },
    async exportBtn() {
      const params = {
        invite_link: this.invite_link,
        status: this.status || -1,
        state: this.state || -1,
        task_id: this.task_id,
        qid: this.group_id,
        reason: this.reason,
        ad_account: this.group_num
      }
      const { data } = await dooutexcel(params);
      window.location.href = data.url;
    },
    async getPullGroup() {
      const { data: { list2 }} = await getpullgroupgroup({ page: 1, limit: 100 });
      this.marketingList = list2 || [];
    },
    async getConfiglist() {
      this.loading = true;
      const { data } = await gettaskconfiginfo();
      this.loading = false;
      if (data.material_list && data.material_list.length > 0) {
        this.taskForm.market_group = data.market_group_id;
        this.taskForm.data_pack_id = data.data_pack_id;
        const materialItem = data.material_list.map(item => {
          if (item.type === 7) {
            return { ...item, content: JSON.parse(item.content) };
          }
          return item;
        })
        this.taskForm.materialData = materialItem;
      }
    },
    showConfig() {
      this.getPullGroup();
      this.getConfiglist();
      this.configModel = true;
    },
    showGroupModel() {
      this.groupModel = true;
      this.$nextTick(() => {
        this.$refs.groupForm.resetFields();
      })
    },
    submitForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          const materialItem = this.taskForm.materialData.map(item => {
            if (item.type === 7) {
              return { ...item, material_id: item.id, content: JSON.stringify(item.content) };
            }
            return item;
          });
          this.isLoading = true;
          dotaskconfiginfo({ market_group_id: this.taskForm.market_group, material_list: materialItem }).then(res => {
            this.isLoading = false;
            if (res.code !== 0) return;
            this.getConfiglist();
            successTips(this);
          })
        } else {
          console.log('error submit!!');
          return false;
        }
      });
    },
    showImg(img) {
      this.imgModel = true;
      this.taskForm.qavatar = img;
    },
    closeViewer(e) {
      this.imgModel = false;
    },
    cloneImgpreview(e) {
      if (e.target.getAttribute('class') === 'el-image-viewer__mask') {
        this.imgModel = false;
      }
    },
    showPropModel() {
      this.is_index = '';
      this.source_id = '';
      this.source_type = 1;
      this.childMess.type = '';
      this.showSource = true;
    },
    getChildren(msg) {
      this.showSource = false;
      this.source_type = null;
      const item = JSON.parse(msg);
      msg.type === 2 ? item.remark = '' : '';
      if (this.source_id) {
        for (let k = 0; k < this.taskForm.materialData.length; k++) {
          const index = this.taskForm.materialData[k];
          if (index.material_id === this.source_id || index.id === this.source_id) {
            this.$set(this.taskForm.materialData, k, item)
          }
        }
      } else {
        this.taskForm.materialData.push(item);
      }
    },
    editScript(row, idx) {
      const material_id = row.id || row.material_id;
      if (row.type === 6) {
        this.showLink = true;
        this.is_index = idx.$index;
        this.$nextTick(() => {
          this.linkForm.card_text = row.content;
        })
      } else {
        this.source_type = 1;
        this.source_id = material_id;
        this.childMess.type = String(row.type);
        this.showSource = true;
      }
    },
    delScript(row) {
      for (let k = 0; k < this.taskForm.materialData.length; k++) {
        if (k === row.$index) {
          this.taskForm.materialData.splice(k, 1)
        }
      }
    },
    submitLink(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          this.isLoading = true;
          const formData = new FormData();
          this.groupForm.file_type === 1 ? formData.append('invite_link', this.groupForm.group_link) : formData.append('file', this.groupFiles);
          addmarketgroupinfotwo(formData).then(res => {
            this.isLoading = false;
            if (res.code !== 0) return;
            successTips(this)
            this.getDetailList(1);
            this.groupModel = false;
          })
        } else {
          console.log('error submit!!');
          return false;
        }
      })
    },
    handleDelBtn() {
      const that = this;
      that.$confirm(that.$t('sys_rai046', { value: that.$t('sys_c028') }), that.$t('sys_l013'), {
        type: 'warning',
        confirmButtonText: that.$t('sys_c024'),
        cancelButtonText: that.$t('sys_c023'),
        beforeClose: function(action, instance, done) {
          if (action === 'confirm') {
            instance.confirmButtonLoading = true;
            dobatchdelmarketgroupinfo({ ids: that.checkIdArry }).then(res => {
              instance.confirmButtonLoading = false;
              if (res.code !== 0) return;
              that.getDetailList(1);
              successTips(that)
              done();
            })
          } else {
            done();
          }
        }
      }).catch(() => {
        that.$message({ type: 'info', message: that.$t('sys_c048') });
      })
    },
    // 批量炒群
    handleGroupHypeFun() {
      const that = this;
      that.$confirm('确认批量炒群吗', '提示', {
        type: 'warning',
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        beforeClose: function(action, instance, done) {
          if (action === 'confirm') {
            instance.confirmButtonLoading = true;
            dosendmsgApi({ ids: that.checkIdArry }).then(res => {
              instance.confirmButtonLoading = false;
              if (res.code !== 0) return;
              that.getDetailList(1);
              successTips(that)
              done();
            })
          } else {
            done();
          }
        }
      }).catch(() => {
        that.$message({ type: 'info', message: that.$t('sys_c048') });
      })
    },
    // 批量处理
    handleBatchFun() {
      this.batchModal.show = true
    },
    // 关闭 批量处理
    closeBatchModalForm() {
      this.batchModal.show = false
      this.batchModal.formData.ptype = 1
      this.checkIdArry = []
      const tableCell = this.$refs.serveTable;
      tableCell.clearSelection()
    },
    // 提交 批量处理
    submitBatchModalForm() {
      const params = {
        ptype: this.batchModal.formData.ptype,
        ids: this.checkIdArry
      }
      doBatchMarketGroupInfoApi(params).then(res => {
        if (res.code !== 0) return;
        this.getDetailList(1);
        successTips(this)
        this.closeBatchModalForm()
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.title_01 {
  display: flex;
  font-size: 14px;
  margin: 0 0 10px 10px;
}

.content_01 {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.audio_src {
  width: 140px;
  height: 30px;
}

.content_02 {
  width: 44px;
  height: 28px;
  cursor: pointer;
}

.file_name {
  width: 230px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  margin-left: 10px;
}
</style>
