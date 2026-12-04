<template>
  <div ref="appEle" class="common-main">
    <div class="common-header">
      <!-- 统计卡片 -->
      <div class="stat_row">
        <div
          v-for="(item, idx) in allPortList"
          v-show="item != ''"
          :key="idx"
          class="stat_item">
          <div class="stat_card" :class="'is-' + item.theme">
            <span class="stat_icon">
              <i v-if="loadingPort" class="el-icon-loading" />
              <i v-else :class="item.icon" />
            </span>
            <div class="stat_info">
              <span class="stat_num">
                <odometer-num :value="item.num" :animate="statAnimated" />
              </span>
              <span class="stat_title">{{ item.name }}</span>
            </div>
            <div class="refsh_icon" @click="getPortNum">
              <i class="el-icon-refresh" size="16" />
            </div>
          </div>
        </div>
      </div>
      <!-- 筛选条件 -->
      <el-form :inline="true" size="small" class="filter_bar">
        <el-form-item label="筛选国家">
          <el-select v-model="model1.lang" filterable clearable placeholder="请选择" style="width: 230px;">
            <img
              v-if="getFlagUrl(model1.lang)"
              slot="prefix"
              class="flag-prefix"
              :src="getFlagUrl(model1.lang)"
              alt="" />
            <el-option-group v-for="group in countryOptions" :key="group.label" :label="group.label">
              <el-option
                v-for="item in group.options"
                :key="item.value"
                :label="item.label"
                :value="item.value">
                <span class="flag-option">
                  <img class="flag-img" :src="getFlagUrl(item.value)" alt="" />
                  <span>{{ item.label }}</span>
                </span>
              </el-option>
            </el-option-group>
          </el-select>
        </el-form-item>
        <el-form-item label="是否可发送">
          <el-select v-model="model1.isSend" clearable placeholder="请选择">
            <el-option
              v-for="item in sendStatus"
              :key="item.value"
              :label="item.label"
              :value="item.value"
              :disabled="item.disabled">
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-dropdown trigger="click" @command="(command)=>{handleCommand(2,command)}">
            <el-button type="primary"> {{ $t('sys_g018') }}
              <i class="el-icon-arrow-down el-icon--right" />
            </el-button>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item v-for="(item, idx) in betchOption" v-show="item.label" :key="idx" :command="{item,idx}">
                <i :class="'el-icon-' + item.icon" />
                {{ item.label }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </el-form-item>
        <el-form-item>
          <el-button icon="el-icon-search" type="primary" @click="initNumberList(1)">{{ $t('sys_c002') }}</el-button>
          <el-button icon="el-icon-refresh-right" @click="restQueryBtn">{{ $t('sys_c049') }}</el-button>
        </el-form-item>
      </el-form>
    </div>
    <!-- 分组管理 -->
    <div class="common-continer">
        <div class="left_group_list" :class="[!showGroup?'group_mian_hide':'']">
          <div class="group_head_warp">
            <div class="group_head" @click="changeGroup(0, 'clear')">
              <i class="el-icon-d-arrow-left" @click.stop="showGroup=false" />
              {{ $t('sys_g049') }} ({{ numGroupTotal }})
            </div>
            <div class="group_icon">
              <el-popover v-model="search_icon" placement="top" width="230">
                <p>
                  <el-select
                    v-model="model1.group_name"
                    :placeholder="$t('sys_c053')"
                    clearable
                    filterable
                    size="small"
                    style="width:100%;"
                  >
                    <el-option v-for="item in numberGroupList" :key="item.id" :label="item.name" :value="item.name" />
                  </el-select>
                </p>
                <div style="text-align: right; margin: 0">
                  <el-button size="mini" type="text" @click="search_icon=false">{{ $t('sys_c023') }}</el-button>
                  <el-button size="mini" type="primary" @click="initNumberGroup">{{ $t('sys_c024') }}</el-button>
                </div>
                <i slot="reference" class="el-icon-search" style="margin-right: 10px;" />
              </el-popover>
              <el-popover v-model="addVisible" placement="top" width="230">
                <p>
                  <el-input
                    v-model="group_name"
                    :placeholder="$t('sys_c112')"
                    maxlength="10"
                    show-word-limit
                    size="small"
                  />
                </p>
                <div style="text-align: right; margin: 0">
                  <el-button size="mini" type="text" @click="addVisible=false">{{ $t('sys_c023') }}</el-button>
                  <el-button
                    :disabled="!group_name.trim()"
                    :loading="ipLoading"
                    size="mini"
                    type="primary"
                    @click="addGroup(0, 0)"
                  >{{ $t('sys_c024') }}
                  </el-button>
                </div>
                <i slot="reference" class="el-icon-plus" @click.stop="editGroup(0, 1)" />
              </el-popover>
            </div>
          </div>
          <el-button v-if="loadingGroup" :loading="true" class="loading_icon" type="primary" />
          <template v-else>
            <div class="group_warp">
              <template v-if="numberGroupList.length>0">
                <transition-group name="fade">
                  <div
                    v-for="(item, idx) in numberGroupList"
                    :key="idx"
                    :class="['group_item', model1.group_id === item.id ? 'group_active' : '']"
                    :draggable="true"
                    @click="changeGroup(item, idx)"
                    @dragstart="dragStart(idx)"
                    @drop="handleMoveSort(idx)"
                    @dragover.prevent
                  >
                    <div class="group_name">
                      <i
                        :class="['left_icon', model1.group_id === item.id ? 'el-icon-folder-opened' : 'el-icon-folder']"
                        class="left_icon"
                      />
                      <span class="group_text">{{ item.name }}</span>
                      <span class="group_count">【{{ item.count }}】</span>
                    </div>
                    <div class="group_icon group_ops" v-if="!isFixedGroup(item)">
                      <el-popover :key="idx" v-model="item.visible" placement="top" width="230">
                        <p>
                          <el-input
                            v-model="group_name"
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
                            :disabled="!group_name.trim()"
                            :loading="ipLoading"
                            size="mini"
                            type="primary"
                            @click="addGroup(item, 2)"
                          >{{ $t('sys_c024') }}
                          </el-button>
                        </div>
                        <i slot="reference" class="el-icon-edit" @click.stop="editGroup(item, 2)" />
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
                </transition-group>
              </template>
              <div v-else class="text_empty">{{ $t('sys_mat013') }}</div>
            </div>
          </template>
        </div>
        <div  class="table_panel">
          <div class="tab_check_warp">
            <span v-if="!showGroup" style="margin-right: 8px;cursor: pointer; color:#409eff;" @click="showGroup=true">
              <el-tooltip content="展开分组" effect="dark" placement="top">
                <i class="el-icon-d-arrow-right" />
              </el-tooltip>
            </span>
            <i class="el-icon-info" />
            <div v-html="$t('sys_mat007',{value:checkIdArry.length})" />
          </div>
          <div ref="tableEle" class="table_continer">
          <u-table
            :height="cliHeight"
            ref="serveTable"
            v-loading="loading"
            :current-page="model1.page"
            :data="accountDataList"
            :page-size="model1.limit"
            :page-sizes="pageOption"
            :pagination-show="false"
            :total="model1.total"
            border
            element-loading-spinner="el-icon-loading"
            row-key="id"
            show-body-overflow="title"
            use-virtual
            @selection-change="handleSelectionChange"
            @row-click="rowSelectChange"
          >
            <u-table-column :reserve-selection="true" type="selection" width="55" />
            <u-table-column label="设备ID" prop="deviceId" min-width="100" />
            <u-table-column :label="$t('sys_c022')" min-width="80" prop="onlineState">
              <template slot="header">
                <el-dropdown size="medium " trigger="click" @command="(command) => handleNewwork(command,1)">
                  <span :class="[model1.onlineState?'dropdown_title':'']" style="color:#909399">设备状态
                    <i class="el-icon-arrow-down el-icon--right" />
                  </span>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item
                      v-for="(item,idx) in deviceStatus"
                      :key="idx"
                      :class="{'dropdown_selected':item.value==model1.onlineState}"
                      :command="item.value"
                    >{{ item.label }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </template>
              <template slot-scope="scope">
                <el-tag :type="handleTag(deviceStatus, scope.row.onlineState)" size="small">
                  {{ getOptionLabel(deviceStatus, scope.row.onlineState) }}
                </el-tag>
              </template>
            </u-table-column>
            <!-- <u-table-column label="国家代码" prop="countryCode" width="100" /> -->
            <u-table-column label="国家" prop="countryName" min-width="100">
              <template slot-scope="scope">
                <span class="flag-cell">
                  <img
                    class="flag-img"
                    v-if="getFlagUrl(getCountryCode(scope.row))"
                    :src="getFlagUrl(getCountryCode(scope.row))"
                    :alt="scope.row.countryName" />
                  <span>{{ scope.row.countryName || '-' }}</span>
                </span>
              </template>
            </u-table-column>
            <u-table-column label="设备型号" prop="deviceModel" min-width="100" />
            <u-table-column label="屏幕状态" width="130" prop="screenState">
              <template slot="header">
                <el-dropdown size="medium " trigger="click" @command="(command) => handleNewwork(command,2)">
                  <span :class="[model1.screenState?'dropdown_title':'']" style="color:#909399">屏幕状态
                    <i class="el-icon-arrow-down el-icon--right" />
                  </span>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item
                      v-for="(item,idx) in screenStatus"
                      :key="idx"
                      :class="{'dropdown_selected':item.value==model1.screenState}"
                      :command="item.value"
                    >{{ item.label }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </template>
              <template slot-scope="scope">
                <el-tag :type="handleTag(screenStatus, scope.row.screenState)" size="small">
                  <span
                    class="screen-dot"
                    :class="{ 'is-on': scope.row.screenState == 'screen_on' }" />
                  {{ getOptionLabel(screenStatus, scope.row.screenState) }}
                </el-tag>
              </template>
            </u-table-column>
            <u-table-column label="执行状态" min-width="100" prop="loadState">
              <template slot="header">
                <el-dropdown size="medium " trigger="click" @command="(command) => handleNewwork(command,3)">
                  <span :class="[model1.loadState?'dropdown_title':'']" style="color:#909399">执行状态
                    <i class="el-icon-arrow-down el-icon--right" />
                  </span>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item
                      v-for="(item,idx) in runStatus"
                      :key="idx"
                      :class="{'dropdown_selected':item.value==model1.loadState}"
                      :command="item.value"
                    >{{ item.label }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </template>
              <template slot-scope="scope">
                <el-tag :type="handleTag(runStatus, scope.row.loadState)" size="small">
                  {{ getOptionLabel(runStatus, scope.row.loadState) }}
                </el-tag>
              </template>
            </u-table-column>
            <u-table-column label="设备版本" prop="appVersionName" min-width="110" align="center" header-align="left">
              <template slot="header">
                <span class="col_header">
                  <svg-icon icon-class="mobile" class-name="col_header_icon" />
                  设备版本
                </span>
              </template>
              <template slot-scope="scope">
                {{ scope.row.appVersionName || '-' }}
              </template>
            </u-table-column>
            <u-table-column label="模块版本" prop="moduleVersion" min-width="100">
              <template slot-scope="scope">
                 {{ scope.row.moduleVersion || '-' }}
              </template>
            </u-table-column>
            <u-table-column label="模块状态" min-width="100" prop="moduleState">
              <template slot="header">
                <el-dropdown size="medium " trigger="click" @command="(command) => handleNewwork(command,4)">
                  <span :class="[model1.moduleState?'dropdown_title':'']" style="color:#909399">模块状态
                    <i class="el-icon-arrow-down el-icon--right" />
                  </span>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item
                      v-for="(item,idx) in modelStatus"
                      :key="idx"
                      :class="{'dropdown_selected':item.value==model1.moduleState}"
                      :command="item.value"
                    >{{ item.label }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </template>
              <template slot-scope="scope">
                <el-tag :type="handleTag(modelStatus, scope.row.moduleState)" size="small">
                  {{ getOptionLabel(modelStatus, scope.row.moduleState) }}
                </el-tag>
              </template>
            </u-table-column>
            <u-table-column label="支持的操作" prop="supportedActions" min-width="100" >
              <template slot-scope="scope">
                  <el-tag :type="handleTag(sendStatus, scope.row.isSend)" size="small">
                    {{ getOptionLabel(sendStatus, scope.row.isSend) }}
                  </el-tag>
                </template>
              </u-table-column>
            <u-table-column label="最近一次掉线时间" prop="disconnectedAtMs" width="180">
              <template slot-scope="scope">
                {{ getDisconnectTime(scope.row.disconnectedAtMs) }}
              </template>
            </u-table-column>

            isSend
          </u-table>
        </div> 
      </div>
    </div>
    <div class="common-page">
        <el-pagination
          style="margin-top: 10px"
          background
          :page-size="model1.limit"
          :page-sizes="pageOption"
          :current-page.sync="model1.page"
          layout="total, sizes, prev, pager, next, jumper"
          :total="model1.total"
          @size-change="handleSizeFun"
          @current-change="handlePageFun"
        />
      </div>
    <!-- 移动账号 -->
    <el-dialog :close-on-click-modal="false" title="移动账号" :visible.sync="setIpModel" width="550px" center >
      <el-form v-if="setIpModel" ref="ipForm" :model="ipForm" :rules="ipRules" label-width="100px" size="small">
        <el-form-item :label="$t('sys_c053') + ':'" label-width="140px" prop="group_id">
          <el-select v-model="ipForm.group_id" :placeholder="$t('sys_c053')" clearable filterable size="small" style="width:100%;">
            <el-option v-for="item in numberGroupList" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label-width="0">
          <div class="group_tips">一个账号只能存在于一个分组中！</div>
        </el-form-item>
        <el-form-item class="el-item-bottom" label-width="0" style="text-align:center;margin-top: 40px;">
          <el-button @click="setIpModel = false">{{ $t('sys_c023') }}</el-button>
          <el-button :loading="isLoading" type="primary" @click="submitSetBtn('ipForm')">{{ $t('sys_c024') }}</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>
<script>
import { successTips, resetPage } from '@/utils/index'
import { countryOptions, getFlagUrl, countryNameToCode } from '@/utils/country'
import OdometerNum from '@/components/OdometerNum/index'
import {
  USE_MOCK,
  createMockList,
  createMockGroups,
  createMockPort,
  filterMockList
} from '@/mock/whats-app-list'
import {
  getaccountinfolist,
  getaccountgrouplist,
  doaccountgroup,
  getwaport,
  doupgroup,
  doupremark,
  sortgroup
} from '@/api/device'

// 列表筛选条件初始值，新增筛选项只需改这里
// restQueryBtn 直接用整个 model1 覆盖回这个值，避免漏字段
const createFilterModel = () => ({
  page: 1,
  limit: 10,
  total: 0,
  account: '',
  group_id: '',
  isSend: '',
  select_sort: 'account',
  onlineState: '',
  screenState: '',
  loadState: '',
  moduleState: '',
  sort_type: 1,
  group_name: '',
  lang: ''
})

// 弹窗表单初始值，新增字段只需改这里
// watch 里直接用整个 ipForm 覆盖回这个值，避免漏字段
const createIpForm = () => ({
  account: '',
  group_id: '',
  remock_text: ''
})

export default {
  components: { OdometerNum },
  data() {
    return {
      model1: createFilterModel(),
      cliHeight: 0,
      numGroupTotal: 0,
      accountDataList: [],
      numberGroupList: [],
      loading: false,
      ipLoading: false,
      showGroup: true,
      loadingPort: false,
      // 统计数字只在首次加载时播放滚动动画，之后刷新只更新数值
      statAnimated: false,
      setIpModel: false,
      checkIdArry: [],
      checkAccount: [],
      search_icon: false,
      loadingGroup: false,
      setIpType: '',
      ipForm: createIpForm(),
      pageOption: resetPage(),
      countryOptions: countryOptions,
      isLoading: false,
      addVisible: false,
      groupForm: {
        id: ''
      },
      group_name: '',
      type: '',
      cardAcyive: '1',
      draggedItemIndex: 0
    }
  },
  computed: {
    ipRules() {
      return {
        group_id: [{ required: true, message: this.$t('sys_c052'), trigger: 'change' }],
      }
    },
    runStatus() {
      return [
        { value: '', label: this.$t('sys_l053') },
        { value: 'idle', label: '空闲可下发', type: 'success' },
        { value: 'busy', label: '正在执行其他指令', type: 'warning' },
        { value: 'cooldown', label: '毫秒级冷却保护期', type: 'info' },
        { value: 'offline', label: '不可下发', type: 'danger' }
      ]
    },
    modelStatus() {
      return [
        { value: '', label: this.$t('sys_l053') },
        { value: 'ready', label: '可接收指令', type: 'success' },
        { value: 'offline', label: '不可接收指令', type: 'danger' }
      ]
    },
    sendStatus() {
      return [
        { value: "send_message", label: '可发送', type: 'success' },
        { value: "notify", label: '不可发送', type: 'danger' }
      ]
    },
    screenStatus (){
      return [
        { value: '', label: this.$t('sys_l053') },
        { value: 'screen_off', label: '息屏', type: 'info' },
        { value: 'screen_on', label: '亮屏', type: 'success' }
      ]
    },
    deviceStatus() {
      return [
        { value: '', label: this.$t('sys_l053') },
        { value: 'online', label: '在线', type: 'success' },
        { value: 'offline', label: '掉线', type: 'info' },
        { value: 'disabled', label: '禁用', type: 'danger' }
      ]
    },
    allPortList() {
      return [
        { name: this.$t('设备总数'), num: 0, icon: 'el-icon-s-data', theme: 'blue' },
        { name: this.$t('在线设备'), num: 0, icon: 'el-icon-connection', theme: 'green' },
        { name: this.$t('可用设备'), num: 0, icon: 'el-icon-circle-check', theme: 'cyan' },
        { name: this.$t('离线设备'), num: 0, icon: 'el-icon-remove-outline', theme: 'gray' }
      ]
    },
    betchOption() {
      return [
        {
          icon: 'rank',
          label: this.$t('sys_g042')
        }
      ]
    }
  },
  watch: {
    setIpModel(val) {
      if (!val) {
        // 表单是 v-if 渲染，关闭时节点已被销毁，$refs.ipForm 不存在，不能调 resetFields
        this.ipForm = createIpForm();
      }
    }
  },
  created() {
    // 首次加载时播放数字滚动动画，之后（刷新/筛选）只更新数值
    this.statAnimated = true;
    this.getPortNum();
    this.initNumberGroup();
    this.initNumberList();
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
      const tableEle = this.$refs.tableEle;
      if (!tableEle) return;
      this.cliHeight = tableEle.clientHeight;
      // this.$nextTick(() => {
      //   if (this.$refs.serveTable && this.$refs.serveTable.doLayout) {
      //     this.$refs.serveTable.doLayout();
      //   }
      // });
    },
    handleSelectionChange(row) {
      this.checkIdArry = row.map(item => {
        return item.id
      })
      this.checkAccount = row.map(item => {
        return item.account
      })
    },
    rowSelectChange(row) {
      const tableCell = this.$refs.serveTable;
      if (this.checkIdArry.includes(row.id)) {
        tableCell.toggleRowSelection([{ row: row, selected: false }]);
        return;
      }
      tableCell.toggleRowSelection([{ row: row, selected: true }]);
    },
    // 各列下拉的筛选字段，与 handleNewwork 的 idx 一一对应
    // 1-设备状态 2-屏幕状态 3-执行状态 4-模块状态
    handleNewwork(row, idx) {
      const fieldMap = {
        1: 'onlineState',
        2: 'screenState',
        3: 'loadState',
        4: 'moduleState'
      };
      const field = fieldMap[idx];
      if (!field) return;
      this.model1[field] = row;
      this.initNumberList();
    },
    // 按 value 查选项（选项为 {value,label,type} 对象数组时）
    getOption(options, value) {
      return options.find(opt => opt.value == value) || {};
    },
    // 按 value 查文案，找不到返回 '-'
    getOptionLabel(options, value) {
      const item = this.getOption(options, value);
      return item.label || '-';
    },
    // 从行数据里取国家码：优先 countryCode，其次用中文国家名反查
    getCountryCode(row) {
      if (!row) return '';
      if (row.countryCode) return row.countryCode;
      return countryNameToCode[row.countryName] || '';
    },
    // 取国旗地址（国家码或语言码都能取）
    getFlagUrl(code) {
      return getFlagUrl(code);
    },
    // 掉线时间：后端字段名带 Ms，返回的是毫秒时间戳；兼容秒级数据
    // 没有掉线记录（值为 0 / 空 / 非数字）统一显示 -
    getDisconnectTime(val) {
      // null / undefined / '' / 0 都没有掉线记录
      if (val === null || val === undefined) return '-';
      if (typeof val === 'string' && !val.trim()) return '-';
      const num = Number(val);
      if (isNaN(num) || !num) return '-';
      // 10 位是秒级时间戳（1.7e9），13 位是毫秒级时间戳（1.7e12）
      // 阈值取 1e11：小于它按秒处理，大于它按毫秒处理
      const ms = num < 100000000000 ? num * 1000 : num;
      const time = this.$baseFun.resetTime(ms);
      // 格式化失败或结果为空，都统一显示 -
      if (!time || typeof time !== 'string' || !time.trim() || time.includes('NaN')) return '-';
      return time;
    },
    addRemark(row, idx) {
      this.setIpType = idx;
      this.setIpModel = true;
      this.ipForm.account = row.account;
      this.ipForm.remock_text = row.remark || '';
    },
    restQueryBtn() {
      // 整个 model1 覆盖回初始值，新增筛选项只需改 createFilterModel
      this.model1 = createFilterModel();
      this.checkIdArry = [];
      this.checkAccount = [];
      this.initNumberList(1)
      this.$refs.serveTable.clearSelection();
    },
    initNumberList(num) {
      this.loading = true;
      this.model1.page = num || this.model1.page;
      const params = {
        page: this.model1.page,
        limit: this.model1.limit,
        account: this.model1.account, // 账号
        group_id: this.model1.group_id, // 分组
        lang: this.model1.lang, // 语言/国家
        supportedActions: this.model1.isSend // 语言/国家
      }
      // 选“全部”时不传该参数
      if (this.model1.onlineState) {
        params.onlineState = this.model1.onlineState;
      }
      if (this.model1.screenState) {
        params.screenState = this.model1.screenState;
      }
      if (this.model1.loadState) {
        params.loadState = this.model1.loadState;
      }
      if (this.model1.moduleState) {
        params.moduleState = this.model1.moduleState;
      }
      // 假数据模式：本地过滤 + 分页，不请求后端
      if (USE_MOCK) {
        const filtered = filterMockList(params);
        this.loading = false;
        this.model1.total = filtered.total;
        this.accountDataList = (filtered.list || []).map(item => {
          item.isSend = !!item.supportedActions && item.supportedActions.includes('send_message') ? 'send_message' : 'notify';
          return item;
        });
        return;
      }
      getaccountinfolist(params).then(res => {
        this.loading = false;
        this.model1.total = res.data.total;
        this.accountDataList = (res.data.list || []).map(item => {
          item.isSend = !!item.supportedActions && item.supportedActions.includes('send_message') ? 'send_message' : 'notify';
          return item;
        });
        console.log(this.accountDataList);
        
      })
    },
    async initNumberGroup() {
      this.loadingGroup = true;
      // 假数据模式
      if (USE_MOCK) {
        this.search_icon = false;
        this.loadingGroup = false;
        const groups = createMockGroups();
        this.numGroupTotal = groups.length;
        this.numberGroupList = groups;
        return;
      }
      const { data } = await getaccountgrouplist({ name: this.model1.group_name, page: 1, limit: 100 });
      this.search_icon = false;
      this.loadingGroup = false;
      this.numGroupTotal = data.total;
      this.numberGroupList = data.list || [];
    },
    getPortNum() {
      this.loadingPort = true;
      // 假数据模式
      if (USE_MOCK) {
        setTimeout(() => {
          this.loadingPort = false;
        }, 500)
        const port = createMockPort();
        this.allPortList[0].num = port.device_num;
        this.allPortList[1].num = port.online_num;
        this.allPortList[2].num = port.least_num;
        this.allPortList[3].num = port.offline_num;
        return;
      }
      getwaport({}).then(res => {
        setTimeout(() => {
          this.loadingPort = false;
        }, 500)
        const port = res.data || '';
        this.allPortList[0].num = port.device_num;
        this.allPortList[1].num = port.online_num;
        this.allPortList[2].num = port.least_num;
        this.allPortList[3].num = port.offline_num;
      })
    },
    editGroup(row, idx) {
      this.type = idx;
      this.group_name = '';
      if (idx == 1) return;
      if (this.isFixedGroup(row)) return;
      this.groupForm.id = row.id;
      this.group_name = row.name;
    },
    // 系统默认分组（未分组）不允许编辑和删除
    isFixedGroup(item) {
      return item && item.name === '未分组';
    },
    async addGroup(row, idx) {
      const params = {
        ptype: this.type,
        name: this.group_name,
        type: Number(this.cardAcyive),
      }
      this.ipLoading = true;
      this.type == 2 ? params.id = this.groupForm.id : '';
      const newBank = await doaccountgroup(params);
      if (newBank.code !== 0) {
        this.ipLoading = false;
        return;
      }
      this.ipLoading = false;
      this.addVisible = false;
      this.initNumberGroup();
      successTips(this)
    },
    async delGroup(row) {
      if (this.isFixedGroup(row)) return;
      const res = await doaccountgroup({ ptype: 3, del_id: [row.id] });
      if (res.code !== 0) return;
      successTips(this)
      for (let k = 0; k < this.numberGroupList.length; k++) {
        if (this.numberGroupList[k].id == row.id) {
          this.numberGroupList.splice(k, 1)
        }
      }
    },
    changeGroup(row, idx) {
      this.model1.group_id = idx == 'clear' ? '' : row.id;
      if (idx == 'clear') {
        this.initNumberGroup()
      }
      this.initNumberList(1);
      this.$refs.serveTable.clearSelection();
    },
    handleSizeFun(limit) {
      this.model1.limit = limit;
      this.initNumberList();
    },
    handlePageFun(page) {
      this.model1.page = page;
      this.initNumberList();
    },
    handleCommand(row, command) {
      this.setIpType = 1;
      this.setIpModel = true;
    },
    submitSetBtn(formName) {
      this.$refs[formName].validate((valid) => {
        if (!valid) return false;
        const params = {}
        params.accounts = this.ipForm.account ? [this.ipForm.account] : this.checkAccount;
        let reqApi;
        if (this.setIpType == 8) {
          params.remark = this.ipForm.remock_text;
          reqApi = doupremark;
        } else {
          params.group_id = this.ipForm.group_id;
          reqApi = doupgroup;
        }
        this.isLoading = true;
        reqApi(params).then(res => {
          this.isLoading = false;
          if (res.code != 0) return;
          this.setIpModel = false;
          this.initNumberGroup();
          this.initNumberList();
          this.$refs.serveTable.clearSelection();
          successTips(this)
        })
      });
    },
    handleTag(options, value) {
      // 颜色与文案同源，都放在各自的状态选项数组里，这里只做查找
      return this.getOption(options, value).type || 'info';
    },
    dragStart(index) {
      this.draggedItemIndex = index;
    },
    async handleMoveSort(index) {
      const draggedItem = this.numberGroupList[this.draggedItemIndex];
      this.numberGroupList.splice(this.draggedItemIndex, 1);
      this.numberGroupList.splice(index, 0, draggedItem);
      this.draggedItemIndex = -1;
      const sortMap = this.numberGroupList.map(item => {
        return item.id
      });
      const res = await sortgroup({ list: sortMap });
      if (res.code != 0) return;
    }
  }
}
</script>
<style lang="scss" scoped>
// ===== 顶部统计卡片 =====
.stat_row {
  display: flex;
  gap: 16px;
}

.stat_item {
  flex: 1;
  min-width: 0;
}

.stat_card {
  position: relative;
  display: flex;
  align-items: center;
  height: 96px;
  padding: 0 18px;
  background: #fff;
  border-radius: 8px;
  border: 1px solid #ebeef5;
  overflow: hidden;
  transition: box-shadow .25s, transform .25s;

  // 左侧主题色竖条
  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 3px;
    background: var(--stat-color, #409eff);
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 18px 0 rgba(0, 0, 0, .1);
  }

  &.is-blue  { --stat-color: #409eff; --stat-bg: #ecf5ff; }
  &.is-green { --stat-color: #67c23a; --stat-bg: #f0f9eb; }
  &.is-cyan  { --stat-color: #13ce66; --stat-bg: #e6fffb; }
  &.is-gray  { --stat-color: #909399; --stat-bg: #f4f4f5; }
}

// 圆形图标
.stat_icon {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  margin-right: 16px;
  font-size: 24px;
  color: var(--stat-color, #409eff);
  background: var(--stat-bg, #ecf5ff);
  border-radius: 50%;
}

// 数字 + 标题
.stat_info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.stat_num {
  font-size: 28px;
  font-weight: 600;
  line-height: 34px;
  color: #303133;
  font-family: 'DIN Alternate', 'Helvetica Neue', Helvetica, Arial, sans-serif;
}

.stat_title {
  margin-top: 3px;
  font-size: 13px;
  color: #909399;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

// 刷新按钮
.refsh_icon {
  cursor: pointer;
  color: #c0c4cc;
  position: absolute;
  top: 10px;
  right: 10px;
  transition: color .2s;

  &:hover {
    color: #409eff;
  }
}

// ===== 筛选区 =====
.filter_bar {
  margin-top: 12px;
  padding: 12px 16px 2px;
  background: #fff;
  border-radius: 8px;
  border: 1px solid #ebeef5;
}

::v-deep .el-form-item {
  margin-bottom: 10px;
}

.remark_ext {
  width: 90px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.common-continer {
  display: flex;
  width: 100%;
  overflow: hidden;
  .left_group_list{
    flex: 0 0 200px;
    margin-right: 16px;
  }
  .group_mian_hide {
    display: none;
  }
  .table_panel {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    .tab_check_warp{
      flex: 0 0 auto;
    }
    .table_continer {
      flex: 1;
      min-height: 0;
      overflow: hidden;
    }
  }
}
.common-main .common-header{
  flex: 0 0 auto;
  padding: 12px 0;
}
.common-page{
  margin-left: 240px;
}

.group_tips {
  display: flex;
  color: #f56c6c;
  font-size: 12px;
  align-items: center;
  justify-content: center;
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
        // margin-left: 6px;
        font-size: 11px;
        line-height: 16px;
        // padding: 0 6px;
        border-radius: 8px;
        // background: #e9edf3;
        // color: #909399;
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

  // 选中态：渐变蓝胶囊 + 发光
  .group_active {
    background: linear-gradient(90deg, #409eff, #5b8cff);
    color: #fff;
    border-color: transparent;
    box-shadow: 0 3px 4px rgba(64, 158, 255, 0.32);
    .left_icon {
      color: #fff;
    }

    .group_count {
      // background: rgba(255, 255, 255, 0.25);
      color: #fff;
    }

    // 选中态下操作图标默认就可见，hover 变实心白
    .group_ops {
      opacity: 1;

      i {
        color: rgba(255, 255, 255, 0.9);
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);

        &:hover {
          color: #fff;
          transform: scale(1.15);
        }
      }

      .el-icon-delete:hover {
        color: #ffd04b;
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
      }
    }
  }

  // 选中项 hover：渐变略微加深，视觉上"压住"这一项
  .group_item.group_active:hover {
    background: linear-gradient(90deg, #3a8ee6, #4f83f5);
    box-shadow: 0 4px 14px rgba(64, 158, 255, 0.42);
  }
}

.loading_icon {
  margin-top: 10px;
}

// 国旗
.flag-img {
  width: 20px;
  height: 15px;
  object-fit: cover;
  border: 1px solid #dcdfe6;
  border-radius: 2px;
  flex-shrink: 0;
  margin-right: 8px;
  vertical-align: middle;
}

// 表格单元格里的国旗 + 国名
.flag-cell {
  display: flex;
  align-items: center;
  // justify-content: center;
  overflow: hidden;
  span {
    margin-left: 6px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

// 下拉选项里的国旗 + 国名
.flag-option {
  display: flex;
  align-items: center;
}

// select 输入框里的前缀国旗（配合 el-select 的 prefix 插槽）
.flag-prefix {
  width: 20px;
  height: 15px;
  object-fit: cover;
  border: 1px solid #dcdfe6;
  border-radius: 2px;
  flex-shrink: 0;
  vertical-align: middle;
}

// el-input 的 prefix 是绝对定位的 span，让里面的国旗垂直居中
::v-deep .el-input__prefix {
  display: flex;
  align-items: center;
}

// 表头：图标 + 文字（左对齐）
.col_header {
  display: inline-flex;
  align-items: center;

  .col_header_icon {
    width: 14px;
    height: 14px;
    margin-right: 5px;
    color: #909399;
    flex-shrink: 0;
  }
}

// 屏幕状态指示灯
.screen-dot {
  position: relative;
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 8px;
  border-radius: 50%;
  vertical-align: middle;
  background: #c0c4cc;
  box-sizing: border-box;
}

// 亮屏：绿色呼吸灯（电源 LED 效果，比硬闪烁柔和）
.screen-dot.is-on {
  background: #5cc02e;
  // 白色描边把亮点从浅绿标签底色上"托"出来
  border: 1px solid rgba(255, 255, 255, 0.95);
  animation: screen-core 2s ease-in-out infinite;
}

// 外扩光环：真正的"波纹"，比 box-shadow 扩散更明显
.screen-dot.is-on::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 8px;
  height: 8px;
  margin: -4px 0 0 -4px;
  border-radius: 50%;
  border: 1.5px solid rgba(92, 192, 46, 0.9);
  animation: screen-ring 2s ease-out infinite;
}

// 核心亮点：亮度 + 体积呼吸
@keyframes screen-core {
  0%,
  100% {
    box-shadow: 0 0 4px 0 rgba(92, 192, 46, 0.5);
    transform: scale(1);
  }
  50% {
    box-shadow: 0 0 10px 2px rgba(92, 192, 46, 0.95);
    transform: scale(1.2);
  }
}

// 外扩光环：向外扩散并淡出
@keyframes screen-ring {
  0% {
    transform: scale(0.6);
    opacity: 0.9;
  }
  70%,
  100% {
    transform: scale(2.6);
    opacity: 0;
  }
}

// 尊重系统的"减少动态效果"设置
@media (prefers-reduced-motion: reduce) {
  .screen-dot.is-on,
  .screen-dot.is-on::after {
    animation: none;
  }
}
</style>
