<template>
  <div style="width:100%;height: 100%; float: left; position: relative;">
    <el-form :inline="true" size="small" style="margin-top: 10px;">
      <el-form-item>
        <div v-show="!showGroup" class="show_group">
          <i class="el-icon-more" />
          <div class="show_g_text" @click="showGroup=true">
            {{ $t('sys_mat064') }}
            <i class="el-icon-d-arrow-right" />
          </div>
        </div>
      </el-form-item>
      <el-form-item class="select_body">
        <div style="display: flex;">
          <el-select
            v-model="model1.seat_id"
            :placeholder="$t('sys_c052')"
            class="select_ele"
            @change="model1.account=''"
          >
            <el-option v-for="(item, idx) in seatOption" v-show="item!=''" :key="idx" :label="item" :value="idx" />
          </el-select>
          <el-input v-model="model1.account" :placeholder="$t('sys_mat021')" class="input_ele" clearable />
        </div>
      </el-form-item>
      <el-form-item>
        <el-button icon="el-icon-search" type="primary" @click="initNumberList(1)">{{ $t('sys_c002') }}</el-button>
        <el-button icon="el-icon-refresh-right" @click="restQueryBtn">{{ $t('sys_c049') }}</el-button>
      </el-form-item>
      <el-form-item class="el-item-right">
        <el-dropdown style="margin-left:10px;" trigger="click" @command="(command)=>{handleCommand(0,command)}">
          <el-button type="success"> {{ $t('sys_g018') }}
            <i class="el-icon-arrow-down el-icon--right" />
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item
              v-for="(item, idx) in betchOption"
              :id="idx"
              :key="idx"
              :command="{item,idx}"
              :disabled="checkIdArry.length==0"
            >
              {{ item }}
            </el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
        <el-button style="margin-left: 10px;" type="primary" @click="newSeathandle">{{ $t('sys_mat078') }}</el-button>
      </el-form-item>
    </el-form>
    <!-- 分组管理 -->
    <div class="continer_main">
      <div :class="[!showGroup?'group_mian_hide':'']">
        <div class="group_head_warp">
          <div class="group_head" @click="changeGroup(0, 'clear')">
            <i class="el-icon-d-arrow-left" @click="showGroup=false" />
            {{ $t('sys_g049') }} ({{ numGroupTotal }})
          </div>
          <div class="group_icon">
            <el-popover v-model="model4.q_popover" placement="top" width="230">
              <p>
                <el-input
                  v-model="model4.g_name"
                  :placeholder="$t('sys_mat021')"
                  clearable
                  maxlength="20"
                  show-word-limit
                  size="small"
                />
              </p>
              <div style="text-align: right; margin: 0">
                <el-button size="mini" type="text" @click="model4.q_popover=false">{{ $t('sys_c023') }}</el-button>
                <el-button size="mini" type="primary" @click="initNumberGroup">{{ $t('sys_c024') }}</el-button>
              </div>
              <i slot="reference" class="el-icon-search" />
            </el-popover>
            <el-popover v-model="model4.add_popover" placement="top" width="230">
              <p>
                <el-input
                  v-model="model4.g_name"
                  :placeholder="$t('sys_c112')"
                  maxlength="10"
                  show-word-limit
                  size="small"
                />
              </p>
              <div style="text-align: right; margin: 0">
                <el-button size="mini" type="text" @click="model4.add_popover=false">{{ $t('sys_c023') }}</el-button>
                <el-button
                  :disabled="!model4.g_name.trim()"
                  :loading="model4.ipLoading"
                  size="mini"
                  type="primary"
                  @click="addGroup"
                >{{ $t('sys_c024') }}
                </el-button>
              </div>
              <i slot="reference" class="el-icon-plus" style="margin-left: 10px;" @click.stop="editGroup(0, 1)" />
            </el-popover>
          </div>
        </div>
        <el-button v-if="loadingGroup" :loading="true" class="loading_icon" style="margin-top: 10px;" type="primary" />
        <template v-else>
          <div class="group_warp">
            <template v-if="numberGroupList.length>0">
              <div
                v-for="(item, idx) in numberGroupList"
                :key="idx"
                :class="['group_item', groupIdx === idx ? 'group_active' : '']"
                @click="changeGroup(item, idx)"
              >
                <div class="group_name">
                  <i
                    :class="['left_icon', groupIdx === idx ? 'el-icon-folder-opened' : 'el-icon-folder']"
                    class="left_icon"
                  />
                  <span class="group_text">{{ item.name }}</span>
                  <span>({{ item.count }})</span>
                </div>
                <div v-if="idx!=0" class="group_icon">
                  <el-popover :key="idx" v-model="item.visible" placement="top" width="230">
                    <p>
                      <el-input
                        v-model="model4.g_name"
                        :placeholder="$t('sys_c112')"
                        clearable
                        maxlength="10"
                        show-word-limit
                        size="small"
                      />
                    </p>
                    <div style="text-align: right; margin: 0">
                      <el-button size="mini" type="text" @click="item.visible = false">{{ $t('sys_c023') }}</el-button>
                      <el-button
                        :disabled="!model4.g_name.trim()"
                        :loading="ipLoading"
                        size="mini"
                        type="primary"
                        @click="addGroup"
                      >{{ $t('sys_c024') }}
                      </el-button>
                    </div>
                    <i slot="reference" class="el-icon-edit" @click="editGroup(item, 2)" />
                  </el-popover>
                  <el-popconfirm
                    :cancel-button-text="$t('sys_c023')"
                    :confirm-button-text="$t('sys_c024')"
                    :title="$t('sys_c128')"
                    icon="el-icon-info"
                    @confirm="delGroup(item, idx)"
                  >
                    <i slot="reference" class="el-icon-delete" @click.stop />
                  </el-popconfirm>
                </div>
              </div>
            </template>
            <div v-else class="text_empty">{{ $t('sys_mat013') }}</div>
          </div>
        </template>
      </div>
      <div class="group_continer" style="margin-left: 20px;">
        <div class="tab_check_warp">
          <i slot="reference" class="el-icon-info" />
          <div v-html="$t('sys_mat007',{value:checkIdArry.length})" />
        </div>
        <el-table
          ref="serveTable"
          v-loading="loading"
          :cell-style="{ textAlign: 'center' }"
          :data="accountDataList"
          :header-cell-style="{ color: '#909399', textAlign: 'center' }"
          :summary-method="getSummaries"
          border
          element-loading-background="rgba(255, 255, 255,1)"
          element-loading-spinner="el-icon-loading"
          :height="cliHeight"
          show-summary
          style="width: 100%;"
          @selection-change="handleSelectionChange"
          @row-click="rowSelectChange"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column :label="$t('sys_mat063')" min-width="180" prop="account" />
          <el-table-column :label="$t('sys_mat062')" min-width="180" prop="name" />
          <el-table-column :label="$t('sys_g031')" prop="pwd_str" width="100" />
          <el-table-column :label="$t('sys_g074')" min-width="230" prop="work_id">
            <template slot-scope="scope">
              {{ scope.row.work_id || '-' }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('sys_mat065')" min-width="100" prop="online">
            <template slot-scope="scope">
              <el-tag :type="scope.row.online==2?'success':'danger'" size="small">
                {{ statusOptions[scope.row.online] || '未知' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column :label="$t('sys_mat066')" min-width="120" prop="platform_type">
            <template slot-scope="scope">
              <el-tag size="small" type="success">{{ $t('sys_mat081') }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column :label="$t('sys_mat067')" min-width="120" prop="reset_time">
            <template slot-scope="scope">
              <span @click.stop>
                <!-- {{ scope.row.reset_time }} -->
                <!-- {{ new Date(2016, 9, 10, 18, 40) }}  v-model="formatRestTime(scope.row)"-->
                <el-time-picker
                  v-model="scope.row.reset_time"
                  :clearable="false"
                  :placeholder="$t('sys_mat067')"
                  format="HH:mm"
                  size="mini"
                  @change="handleRestTime(scope.row)"
                />
              </span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('sys_c008')" min-width="160" prop="itime">
            <template slot-scope="scope">
              {{ scope.row.itime > 0 ? $baseFun.resetTime(scope.row.itime * 1000) : '-' }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('sys_mat069')" min-width="170" prop="today_passive_fan_num">
            <template slot="header" slot-scope="scope">
              <el-tooltip class="item" content="当日账号，被动添加的粉丝数量（需要对方发消息，视为一个有效进粉）" effect="dark" placement="top-start">
                <span style="color:#909399"> {{ $t('sys_mat069') }}
                  <i class="el-icon-info" />
                </span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column :label="$t('sys_mat070')" min-width="140" prop="passive_fan_num">
            <template slot="header" slot-scope="scope">
              <el-tooltip class="item" content="账号被动添加的粉丝总数（需要对方发消息，视为一个有效进粉）" effect="dark" placement="top-start">
                <span style="color:#909399"> {{ $t('sys_mat070') }}
                  <i class="el-icon-info" />
                </span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column :label="$t('sys_mat072')" min-width="140" prop="today_sent_num">
            <template slot="header" slot-scope="scope">
              <el-tooltip class="item" content="当日上传号码后，对粉丝已发消息的数量（一个粉丝账号，视为一个营销数" effect="dark" placement="top-start">
                <span style="color:#909399"> {{ $t('sys_mat072') }}
                  <i class="el-icon-info" />
                </span>
              </el-tooltip>
            </template>
          </el-table-column>
          <!-- <el-table-column prop="account" :label="$t('sys_mat073')" minWidth="140">
                        <template slot-scope="scope" slot="header">
                            <el-tooltip class="item" effect="dark" content="上传粉丝号码到账号通讯录的总数" placement="top-start">
                                <span style="color:#909399"> {{ $t('sys_mat073') }}
                                    <i class="el-icon-info" />
                                </span>
                            </el-tooltip>
                        </template>
                    </el-table-column> -->
          <el-table-column :label="$t('sys_mat074')" min-width="140" prop="sent_num">
            <template slot="header" slot-scope="scope">
              <el-tooltip class="item" content="上传号码后，对粉丝已发消息的总数（一个粉丝账号，视为一个营销数）" effect="dark" placement="top-start">
                <span style="color:#909399"> {{ $t('sys_mat074') }}
                  <i class="el-icon-info" />
                </span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column :label="$t('sys_q109')" min-width="140" prop="today_reply_num" />
          <el-table-column :label="$t('sys_q110')" min-width="100" prop="reply_num" />
          <el-table-column :label="$t('sys_mat075')" min-width="120" prop="today_die_num">
            <template slot="header" slot-scope="scope">
              <el-tooltip class="item" content="统计当日坐席内被封账号数" effect="dark" placement="top-start">
                <span style="color:#909399"> {{ $t('sys_mat075') }}
                  <i class="el-icon-info" />
                </span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column :label="$t('sys_mat076')" min-width="120" prop="die_num">
            <template slot="header" slot-scope="scope">
              <el-tooltip class="item" content="坐席内被封账号总数" effect="dark" placement="top-start">
                <span style="color:#909399"> {{ $t('sys_mat076') }}
                  <i class="el-icon-info" />
                </span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column :label="$t('sys_mat077')" min-width="120" prop="account_num" />
          <el-table-column :label="$t('sys_c010')" fixed="right" width="160">
            <template slot-scope="scope">
              <el-button
                :disabled="checkIdArry.length > 0"
                plain
                size="mini"
                type="success"
                @click.stop="goChatroom(scope.row)"
              >{{ $t('sys_mat088') }}
              </el-button>
              <el-button :disabled="checkIdArry.length>0" plain size="mini" @click.stop>
                <el-dropdown trigger="click" @command="(command)=>{handleCommand(scope.row,command)}">
                  <span class="el-dropdown-link">
                    <i class="el-icon-more" />
                  </span>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item
                      v-for="(item,idx) in moreOption"
                      :key="idx"
                      :command="{item,idx}"
                      :disabled="checkIdArry.length>0"
                    >
                      {{ item }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="layui_page">
          <el-pagination
            :current-page.sync="model1.page"
            :page-size="model1.limit"
            :page-sizes="pageOption"
            :total="model1.total"
            background
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="setPageSize"
            @current-change="switchPage"
          />
        </div>
      </div>
    </div>

    <!-- 设置IP -->
    <el-dialog :close-on-click-modal="false" :title="setIpName" :visible.sync="seatModel" center width="450px">
      <el-form ref="groupForm" :model="groupForm" :rules="groupRules" label-width="120px" size="small">
        <template v-if="setIpType == 2">
          <el-form-item :label="$t('sys_c053') + ':'" label-width="140px" prop="group_id">
            <el-select
              v-model="groupForm.group_id"
              :placeholder="$t('sys_c053')"
              clearable
              size="small"
              style="width:100%;"
            >
              <el-option v-for="item in numberGroupList" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item label-width="0">
            <div class="group_tips">一个席位只能存在于一个分组中！</div>
          </el-form-item>
        </template>
        <template v-if="setIpType == 3 || setIpType == 4">
          <el-form-item :label="$t('sys_mat066') + ':'" prop="plant_type">
            <el-radio-group v-model="groupForm.plant_type">
              <el-radio :label="1">WS</el-radio>
              <!-- <el-radio :label="2">网页客服</el-radio> -->
            </el-radio-group>
          </el-form-item>
          <el-form-item :label="$t('sys_mat062') + ':'" prop="set_name">
            <el-input
              v-model.trim="groupForm.set_name"
              :placeholder="$t('sys_mat061',{value:$t('sys_mat062')})"
              :rows="6"
              clearable
              maxlength="32"
              show-word-limit
            />
          </el-form-item>
          <el-form-item v-if="setIpType!=4" :label="$t('sys_mat063') + ':'" prop="set_account">
            <el-input
              v-model.trim="groupForm.set_account"
              :placeholder="$t('sys_mat061',{value:$t('sys_mat063')})"
              :rows="6"
              clearable
              maxlength="32"
              show-word-limit
            />
          </el-form-item>
          <el-form-item :label="$t('sys_g031') + ':'" prop="set_pwd">
            <el-input
              v-model.trim="groupForm.set_pwd"
              :placeholder="$t('sys_mat061',{value:$t('sys_g031')})"
              :rows="6"
              clearable
              maxlength="16"
              show-word-limit
            />
          </el-form-item>
          <el-form-item v-if="setIpType==3" :label="$t('sys_mat067') + ':'" prop="reset_time">
            <el-time-picker
              v-model="groupForm.reset_time"
              :clearable="false"
              :placeholder="$t('sys_mat067')"
              format="HH:mm"
              size="mini"
            />
            <!-- <el-time-select :placeholder="$t('sys_g117')" v-model="groupForm.reset_time" :picker-options="pickerOption" /> -->
          </el-form-item>
          <el-form-item :label="$t('sys_q113') + ':'" prop="is_sensitive">
            <el-radio-group v-model="groupForm.is_sensitive">
              <el-radio :label="1">{{ $t('sys_l096') }}</el-radio>
              <el-radio :label="2">{{ $t('sys_l106') }}</el-radio>
            </el-radio-group>
          </el-form-item>
        </template>
        <el-form-item class="el-item-bottom" label-width="0" style="text-align:center;margin-top: 40px;">
          <el-button @click="seatModel = false">{{ $t('sys_c023') }}</el-button>
          <el-button :loading="isLoading" type="primary" @click="submitSetBtn('groupForm')">{{
            $t('sys_c024')
          }}
          </el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>
<script>
import md5 from 'js-md5';
import { successTips, resetPage } from '@/utils/index'
import {
  getadmingrouplist,
  getcustomeruserlist,
  doadmingroup,
  addcustomeruser,
  doupcustomer,
  dobathdelcustomer,
  domovecustomergroup,
  doresettime
} from '@/api/staff'

export default {
  data() {
    return {
      cliHeight:null,
      model1: {
        page: 1,
        limit: 10,
        total: 0,
        seat_id: 1,
        account: '',
        group_id: '',
        set_name: '',
      },
      pickerOption: {
        start: '00:00',
        step: '00:15',
        end: '23:30'
      },
      numGroupTotal: 0,
      accountDataList: [],
      numberGroupList: [],
      loading: false,
      ipLoading: false,
      showGroup: false,
      loadingPort: false,
      seatModel: false,
      setIpName: '',
      checkIdArry: [],
      search_icon: false,
      loadingGroup: false,
      setIpType: '',
      groupForm: {
        id: '',
        group_id: '',
        plant_type: 1,
        set_account: '',
        set_name: '',
        set_pwd: '',
        is_sensitive: 1,
        reset_time: '10:30'
      },
      pageOption: resetPage(),
      offest: 1,
      limit: 200,
      total: 0,
      groupIdx: '',
      materType: '',
      checkedNum: 0,
      isLoading: false,
      visible: false,
      addVisible: false,
      groupModel: false,
      type: '',
      groupList: [],
      batchArry: [],
      model4: {
        id: '',
        g_name: '',
        ipLoading: false,
        q_popover: false,
        add_popover: false,
      },
      showNum: [9, 10, 11, 12, 13, 14, 15]
    }
  },
  computed: {
    groupRules() {
      return {
        group_id: [{ required: true, message: this.$t('sys_c052'), trigger: 'change' }],
        plant_type: [{ required: true, message: this.$t('sys_c052'), trigger: 'blure' }],
        set_account: [{
          required: true,
          message: this.$t('sys_mat061', { value: this.$t('sys_mat063') }),
          trigger: 'blure'
        }],
        set_name: [{
          required: true,
          message: this.$t('sys_mat061', { value: this.$t('sys_mat062') }),
          trigger: 'blure'
        }],
        set_pwd: [{ required: true, message: this.$t('sys_mat061', { value: this.$t('sys_g031') }), trigger: 'blure' }],
        reset_time: [{ required: true, message: this.$t('sys_c052'), trigger: 'blure' }],
        is_sensitive: [{ required: true, message: this.$t('sys_c052'), trigger: 'change' }]
      }
    },
    seatOption() {
      return ['', this.$t('sys_mat062'), this.$t('sys_mat063')]
    },
    statusOptions() {
      return ['', this.$t('sys_g032'), this.$t('sys_g033')]
    },
    betchOption() {
      return ['', this.$t('sys_l048'), this.$t('sys_l042')]
    },
    moreOption() {
      return ['', '', '', '', this.$t('sys_mat089'), this.$t('sys_c028')]
    }
  },
  created() {
    this.loading = true;
    this.initNumberGroup();
  },
  mounted() {
    this.setFullHeight();
    window.addEventListener('resize', this.setFullHeight);
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.setFullHeight);
  },
  methods: {
    setFullHeight() {
      this.cliHeight = document.documentElement.clientHeight - 280;
    },
    goChatroom(row) {
      this.$router.push({ path: '/chatroom', query: { staff: row.account, alt: '' }});
    },
    handleSelectionChange(row) {
      this.checkIdArry = row.map(item => {
        return item.uid
      })
    },
    rowSelectChange(row, column, event) {
      const refsElTable = this.$refs.serveTable;
      const findRow = this.checkIdArry.find(item => item == row.uid);
      if (findRow) {
        refsElTable.toggleRowSelection(row, false);
        return;
      }
      refsElTable.toggleRowSelection(row, true);
    },
    sorthandle({ column, prop, order }) {
      // this.model1.sort = order == 'descending' ? 'user_num' : '-user_num';
      // this.initNumberList();
    },
    restQueryBtn() {
      this.model1.seat_id = 1;
      this.model1.account = '';
      this.initNumberList(1)
    },
    initNumberList(num) {
      this.loading = true;
      this.model1.page = num || this.model1.page;
      const params = {
        page: this.model1.page,
        limit: this.model1.limit,
        group_id: this.model4.g_id // 分组
      }
      this.model1.seat_id == 1 ? params.name = this.model1.account : params.account = this.model1.account;
      getcustomeruserlist(params).then(res => {
        this.loading = false;
        this.model1.total = res.data.total;
        this.accountDataList = res.data.list || [];
        for (let k = 0; k < this.accountDataList.length; k++) {
          if (this.accountDataList[k].reset_time) {
            this.accountDataList[k].reset_time = new Date(this.$baseFun.resetTime(new Date(), 7) + ',' + this.accountDataList[k].reset_time);
          }
        }
        this.$nextTick(() => {
          if (this.$refs.serveTable) {
            this.$refs.serveTable.doLayout();
          }
        })
      })
    },
    async initNumberGroup() {
      this.loadingGroup = true;
      const { data } = await getadmingrouplist({ name: this.model1.group_name, page: 1, limit: 100 });
      this.search_icon = false;
      this.loadingGroup = false;
      this.numGroupTotal = data.total;
      this.numberGroupList = data.list || [];
      this.initNumberList(1);
    },
    editGroup(row, idx) {
      this.type = idx;
      this.model4.g_name = '';
      if (idx == 1) return;
      this.model4.id = row.id;
      this.model4.g_name = row.name;
    },
    async addGroup() {
      const params = {
        ptype: this.type,
        name: this.model4.g_name,
      }
      this.model4.ipLoading = true;
      this.type == 2 ? params.id = this.model4.id : '';
      const newBank = await doadmingroup(params);
      if (newBank.code !== 0) return;
      this.visible = false;
      this.model4.ipLoading = false;
      this.model4.add_popover = false;
      this.initNumberGroup();
      successTips(this)
    },
    async delGroup(row) {
      const res = await doadmingroup({ ptype: 3, del_id: [row.id] });
      if (res.code !== 0) return;
      this.groupIdx = 0;
      this.initNumberGroup();
      successTips(this)
      // for (let k = 0; k < this.numberGroupList.length; k++) {
      //     if (this.numberGroupList[k].id == row.id) {
      //         this.numberGroupList.splice(k, 1)
      //     }
      // }
    },
    changeGroup(row, idx) {
      this.batchArry = [];
      this.checkedNum = 0;
      this.groupIdx = idx;
      if (idx == 'clear') {
        this.model4.g_id = '';
        this.model4.g_name = '';
        this.initNumberList();
      } else {
        this.model4.g_id = row.id;
        this.initNumberList();
      }
    },
    setPageSize(val) {
      this.model1.limit = val;
      this.initNumberList();
    },
    switchPage(val) {
      this.model1.page = val;
      this.initNumberList();
    },
    newSeathandle() {
      this.setIpType = 3;
      this.seatModel = true;
      this.setIpName = this.$t('sys_mat078');
      this.$nextTick(() => {
        this.$refs.groupForm.resetFields();
        this.groupForm.set_pwd = '';
        this.groupForm.set_name = '';
        this.groupForm.set_account = '';
        this.groupForm.is_sensitive = 1;
        this.groupForm.reset_time = this.$baseFun.resetTime(new Date(), 8);
      })
    },
    submitSetBtn(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          console.log(this.groupForm.group_id);
          const params = {}
          const iTime = this.$baseFun.resetTime(this.groupForm.reset_time, 6)
          if (this.setIpType == 2) { // 移动分组
            params.group_id = this.groupForm.group_id
            params.uids = this.checkIdArry
          } else if (this.setIpType == 3) { // 新建席位
            params.reset_time = iTime
            params.group_id = this.model4.g_id
            params.name = this.groupForm.set_name
            params.account = this.groupForm.set_account
            params.pwd = md5(this.groupForm.set_pwd)
            params.pwd_str = this.groupForm.set_pwd
            params.is_sensitive = this.groupForm.is_sensitive
          } else if (this.setIpType == 4) { // 编辑席位
            params.reset_time = iTime
            params.uids = [this.groupForm.uid]
            params.name = this.groupForm.set_name
            params.pwd = md5(this.groupForm.set_pwd)
            params.pwd_str = this.groupForm.set_pwd
            params.is_sensitive = this.groupForm.is_sensitive
          }
          const allPost = ['', '', domovecustomergroup, addcustomeruser, doupcustomer]
          this.isLoading = true;
          allPost[this.setIpType](params).then(res => {
            this.isLoading = false;
            if (res.code != 0) return;
            this.seatModel = false;
            this.initNumberGroup();
            successTips(this)
          })
        } else {
          console.log('error submit!!');
          return false;
        }
      });
    },
    handleCommand(row, command) {
      this.setIpType = command.idx;
      this.setIpName = command.item;
      if (this.checkIdArry.length == 0 && command.idx <= 3) {
        return successTips(this, 'error', this.$t('sys_c126'));
      }
      if (this.setIpType == 2 || this.setIpType == 4) {
        this.seatModel = true;
        if (this.setIpType == 2) {
          this.groupForm.group_id = '';
          // this.$nextTick(()=>{
          //     this.$refs.groupForm.resetFields();
          // })
        } else {
          this.groupForm.uid = row.uid;
          this.groupForm.set_name = row.name;
          this.groupForm.set_pwd = row.pwd_str;
          this.groupForm.set_account = row.account;
          this.groupForm.reset_time = row.reset_time;
          this.groupForm.is_sensitive = row.is_sensitive || 1;
        }
      } else {
        const that = this;
        that.$confirm(that.$t('sys_c046', { value: that.setIpName }), that.$t('sys_l013'), {
          type: 'warning',
          confirmButtonText: that.$t('sys_c024'),
          cancelButtonText: that.$t('sys_c023'),
          beforeClose: function(action, instance, done) {
            if (action === 'confirm') {
              instance.confirmButtonLoading = true;
              dobathdelcustomer({ uids: that.setIpType == 1 ? that.checkIdArry : [that.groupForm.uid] }).then(res => {
                instance.confirmButtonLoading = false;
                if (res.code != 0) return;
                that.initNumberGroup();
                if (that.setIpType == 4) {
                  window.location.href = res.data.url
                }
                successTips(that)
                done();
              })
            } else {
              done();
              instance.confirmButtonLoading = false;
            }
          }
        }).catch(() => {
          that.$message({ type: 'info', message: that.$t('sys_c048') });
        })
      }
    },
    getSummaries(param) {
      const { columns, data } = param;
      const sums = [];
      columns.forEach((column, index) => {
        const values = data.map(item => Number(item[column.property]));
        if (index === 0) {
          sums[index] = this.$t('sys_c125');
          return;
        } else if (this.showNum.indexOf(index) > -1) {
          sums[index] = values.reduce((prev, curr) => {
            const value = Number(curr);
            if (!isNaN(value)) {
              return prev + curr;
            } else {
              return prev;
            }
          }, 0);
        } else {
          sums[index] = '--';
        }
      });
      return sums;
    },
    handleRestTime(row) {
      doresettime({ uid: row.uid, reset_time: this.$baseFun.resetTime(row.reset_time, 6) }).then(res => {
        if (res.code != 0) return;
        successTips(this)
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.show_group {
  height: 30px;
  padding: 0 15px;
  width: max-content;
  color: #e6a23c;
  cursor: pointer;
  font-size: 15px;
  border-top-right-radius: 15px;
  border-bottom-right-radius: 15px;
  background-color: #fdf6ec;

  .show_g_text {
    display: none;
  }
}

.show_group:hover {
  .show_g_text {
    display: block;
  }

  .el-icon-more {
    display: none;
  }
}

::v-deep .el-radio-group {
  margin-top: -2px;
}

::v-deep .el-radio-button:first-child .el-radio-button__inner {
  border-radius: 0;
}

.dropdown_selected {
  color: #fff;
  background-color: #209cdf;
}

.dropdown_title {
  color: #409eff !important;
}

.remark_ext {
  width: 90px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.select_body {
  .select_ele {
    width: 120px;

    ::v-deep .el-input__inner {
      border-right: transparent;
      border-top-right-radius: 0;
      border-bottom-right-radius: 0;
    }

    // ::v-deep .el-input__inner:focus{
    //     border-right: 1px solid #1890ff;
    // }
  }

  .input_ele {
    width: 202px;

    ::v-deep .el-input__inner {
      border-left: transparent;
      border-top-left-radius: 0;
      border-bottom-left-radius: 0;
      border-left: 1px solid #DCDFE6;
    }

    ::v-deep .el-input__inner:focus {
      border-left: 1px solid #1890ff;
    }
  }
}

.continer_main {
  display: flex;
  width: 100%;
  justify-content: space-between;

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

      .el-icon-d-arrow-left {
        color: #409eff;
        font-size: 18px;
        margin-right: 10px;
      }
    }

    .el-icon-setting {
      margin-left: 10px;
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
    flex-shrink: 0;
    flex-wrap: wrap;

    .group_item {
      display: flex;
      width: 100%;
      flex-shrink: 0;
      height: 36px;
      margin-top: 8px;
      cursor: pointer;
      font-size: 14px;
      align-items: center;
      justify-content: space-between;
      padding: 0 8px 0 12px;

      .group_name {
        width: 80%;
        display: flex;
        align-items: center;

        .left_icon {
          margin-right: 6px;
        }

        .group_text {
          max-width: 90%;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }

      .el-icon-more,
      .el-icon-delete {
        margin-left: 10px;
        position: relative;

        .del_alert {
          //opacity: 0;
          width: 60px;
          padding: 10px;
          display: flex;
          position: absolute;
          top: 15px;
          left: -22px;
          z-index: 99999;
          border-radius: 4px;
          align-items: center;
          justify-content: center;
          // background-color: darkgreen;
          border: 1px solid #ebeef5;;
          -webkit-box-shadow: 0 2px 12px 0 rgba(0, 0, 0, .1);
          box-shadow: 0 2px 12px 0 rgba(0, 0, 0, .1);

          .del_arrow {
            position: absolute;
            display: block;
            width: 0;
            height: 0;
            border-color: transparent;
            border-style: solid;
            top: -12px;
            left: 50%;
            transform: translateX(-50%);
            margin-right: 3px;
            border-bottom-width: 0;
            border-bottom-color: #ebeef5;
            border-width: 6px;
            filter: drop-shadow(0 2px 12px rgba(0, 0, 0, .03));
          }
        }
      }
    }

    .group_item:hover {
      background-color: #F5F8FA;
    }

    .group_active {
      background-color: #ebeef5;
    }
  }

  .group_continer {
    width: 100%;
    overflow-x: auto;
  }
}

.group_tips {
  display: flex;
  color: #f56c6c;
  font-size: 12px;
  align-items: center;
  justify-content: center;
}

::v-deep .el-alert--success.is-light,
::v-deep .el-alert--success.is-light .el-alert__description {
  color: #67c23a;
  background-color: #f0f9eb;
}
</style>
