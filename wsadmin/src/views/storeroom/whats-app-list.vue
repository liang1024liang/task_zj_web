<template>
  <div ref="appEle" class="common-main">
    <div class="common-header">
      <!-- 单容器融合（WeatherBox 风格）：一组四卡，每卡总量在上、今日新增在下 -->
      <div class="stat_unified_panel">
        <div class="stat_section_label">
          <span class="stat_section_label_main">账号总览 <span>全部存量账号 · 今日新增 {{ todayDateText }}</span><i class="el-icon-date stat_date_icon" /></span>
          <!-- 方案A：极简细条 + 深色悬浮小卡，默认只占一行高度 -->
          <div
            v-if="IsShow"
            class="offline_a_bar"
            @mouseenter="offlineDetailVisible = true"
            @mouseleave="offlineDetailVisible = false">
            <template v-if="offlineBrandSummary.length">
              <span class="offline_a_dot"><i class="el-icon-remove-outline" /></span>
              <span class="offline_a_title">掉线账号类型占比<small>按品牌 · 鼠标放上看明细</small></span>
              <div class="offline_a_track">
                <span
                  v-for="item in offlineBrandSummary"
                  :key="item.brand"
                  :style="{ width: item.percent + '%', background: item.color }"
                  :title="item.brand + '：' + formatNum(item.num) + ' 台（' + item.percentText + '%）'" />
              </div>
              <span class="offline_a_total">{{ formatNum(offlineTypeTotal) }} 台<small>掉线总数</small></span>
              <!-- 深色悬浮小卡：鼠标划入才展开 -->
              <div v-if="offlineDetailVisible" class="offline_a_pop">
                <div class="offline_a_pop_title">掉线品牌明细</div>
                <div
                  v-for="(item, idx) in offlineBrandSummary.slice(0, 8)"
                  :key="'pop-' + item.brand"
                  class="offline_a_row"
                  :class="{ on: offlineActiveBrand === item.brand || (!offlineActiveBrand && idx === 0) }"
                  @mouseenter="offlineActiveBrand = item.brand"
                  @click="handleOfflineTypeClick">
                  <i class="offline_a_sw" :style="{ background: item.color }" />
                  <span class="offline_a_brand">{{ item.brand }}</span>
                  <span class="offline_a_bar2"><i :style="{ width: offlineBrandSummary[0] ? (item.num / offlineBrandSummary[0].num * 100) + '%' : '0%', background: item.color }" /></span>
                  <span class="offline_a_pct">{{ item.percentText }}%</span>
                  <span class="offline_a_cnt">{{ formatNum(item.num) }} 台</span>
                  <div v-if="offlineActiveBrand === item.brand || (!offlineActiveBrand && idx === 0)" class="offline_a_models">{{ item.topModelsText }}</div>
                </div>
                <div v-if="offlineBrandSummary.length > 8" class="offline_a_more">其余 {{ offlineBrandSummary.length - 8 }} 个品牌合计 {{ offlineRestPercentText }}% · 点击品牌可只看掉线账号</div>
                <div v-else class="offline_a_more">点击品牌可只看掉线账号</div>
              </div>
            </template>
            <div v-else class="offline_a_empty">掉线账号类型占比：{{ loadingOfflineType ? '加载中…' : '暂无掉线数据' }}</div>
          </div>
          <button type="button" class="stat_refresh_btn" :disabled="loadingPort" @click="handleRefreshStats">
            <i :class="loadingPort ? 'el-icon-loading' : 'el-icon-refresh'" />刷新数据
          </button>
        </div>
        <div class="stat_grid_fused">
          <div v-for="(item, idx) in allPortList" v-show="item != ''" :key="idx" class="stat_item">
            <div class="stat_card" :class="'is-' + item.theme">
              <span class="stat_icon">
                <i v-if="loadingPort" class="el-icon-loading" />
                <i v-else :class="item.icon" />
              </span>
              <div class="stat_info">
                <span class="stat_num"><odometer-num :value="item.num" :animate="statAnimated" /></span>
                <span class="stat_title">{{ item.name }}</span>
              </div>
              <div class="stat_today_block" :style="{ color: statThemeColor(item.theme) }">
                <small>今日新增</small>
                <strong><span class="stat_plus">↑</span><odometer-num :value="todayPortList[idx] ? todayPortList[idx].num : 0" :animate="statAnimated" :height="22" :font-size="18" /></strong>
              </div>
            </div>
          </div>
        </div>

        <!-- 封号 / 申诉四项（同一统计接口返回），单独一排 -->
        <div class="stat_grid_fused stat_grid_sub">
          <div v-for="item in banPortList" :key="item.key" class="stat_item">
            <div class="stat_card is-sub" :class="'is-' + item.theme">
              <span class="stat_icon">
                <i v-if="loadingPort" class="el-icon-loading" />
                <i v-else :class="item.icon" />
              </span>
              <div class="stat_info">
                <span class="stat_num"><odometer-num :value="item.num" :animate="statAnimated" :height="32" :font-size="27" /></span>
                <span class="stat_title">{{ item.name }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- 筛选条件 -->
      <el-form :inline="true" size="small" class="filter_bar">
        <el-form-item label="账号ID">
          <el-input
            v-model.trim="model1.deviceId"
            clearable
            placeholder="请输入账号ID"
            style="width: 200px;"
            @keyup.enter.native="initNumberList(1)"
            @clear="initNumberList(1)" />
        </el-form-item>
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
            <el-button type="primary" :disabled="checkIdArry.length==0"> {{ $t('sys_g018') }}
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
                    :key="item.id || idx"
                    :class="['group_item', model1.group_id === item.id ? 'group_active' : '', isFixedGroup(item) ? 'group_item_fixed' : '']"
                    :draggable="!isFixedGroup(item)"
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
            <u-table-column label="账号ID" prop="deviceId" width="120">
              <template slot-scope="scope">
                <span class="device-id-cell">
                  <span class="device-id-text">{{ scope.row.deviceId || '-' }}</span>
                  <el-tooltip content="复制账号ID" placement="top" :enterable="false">
                    <i
                      v-if="scope.row.deviceId"
                      class="el-icon-document-copy device-id-copy"
                      @click.stop="handleCopyDeviceId(scope.row.deviceId, $event)" />
                  </el-tooltip>
                </span>
              </template>
            </u-table-column>
            <u-table-column label="WS账号" minWidth="150" prop="phone">
              <template slot-scope="scope">
                <span class="device-id-cell">
                  <span class="device-id-text">{{ scope.row.phone || '-' }}</span>
                  <el-tooltip content="复制WhatsApp账号" placement="top" :enterable="false">
                    <i
                      v-if="scope.row.phone"
                      class="el-icon-document-copy device-id-copy"
                      @click.stop="handleCopyDeviceId(scope.row.phone, $event)" />
                  </el-tooltip>
                </span>
              </template>
            </u-table-column>
             <u-table-column label="模块ID" min-width="100" prop="moduleId">
              <template slot="header">
                <el-dropdown size="medium " trigger="click" @command="(command) => handleNewwork(command,6)">
                  <span :class="[model1.moduleId?'dropdown_title':'']" style="color:#909399">账号类型
                    <i class="el-icon-arrow-down el-icon--right" />
                  </span>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item
                      v-for="(item,idx) in moduleList"
                      :key="idx"
                      :class="{'dropdown_selected':item.value==model1.moduleId}"
                      :command="item.value"
                    >{{ item.label }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </template>
              <template slot-scope="scope">
                <el-tag :type="handleTag(moduleList, getRowModuleId(scope.row))" size="small">
                  {{ getOptionLabel(moduleList, getRowModuleId(scope.row)) }}
                </el-tag>
              </template>
            </u-table-column>
            <u-table-column :label="$t('sys_c022')" width="120" prop="onlineState">
              <template slot="header">
                <el-dropdown size="medium " trigger="click" @command="(command) => handleNewwork(command,1)">
                  <span :class="[model1.onlineState?'dropdown_title':'']" style="color:#909399">账号状态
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
            <u-table-column label="WS状态" width="140" prop="state">
              <template slot="header">
                <el-dropdown size="medium " trigger="click" @command="(command) => handleNewwork(command,7)">
                  <span :class="[model1.state?'dropdown_title':'']" style="color:#909399">WS运行状态
                    <i class="el-icon-arrow-down el-icon--right" />
                  </span>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item
                      v-for="(item,idx) in waStateList"
                      :key="idx"
                      :class="{'dropdown_selected':item.value==model1.state}"
                      :command="item.value"
                    >{{ item.label }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </template>
              <template slot-scope="scope">
                <el-tag v-if="scope.row.state" :type="handleTag(waStateList, scope.row.state)" size="small">
                  {{ getOptionLabel(waStateList, scope.row.state) }}
                </el-tag>
                <span v-else>-</span>
              </template>
            </u-table-column>
            <u-table-column label="封号/申诉状态" width="140" prop="supportBanAppealState">
              <template slot="header">
                <el-dropdown size="medium " trigger="click" @command="(command) => handleNewwork(command,8)">
                  <span :class="[model1.supportBanAppealState?'dropdown_title':'']" style="color:#909399">封号/申诉状态
                    <i class="el-icon-arrow-down el-icon--right" />
                  </span>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item
                      v-for="(item,idx) in banAppealStateList"
                      :key="idx"
                      :class="{'dropdown_selected':item.value==model1.supportBanAppealState}"
                      :command="item.value"
                    >{{ item.label }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </template>
              <template slot-scope="scope">
                <el-tag v-if="scope.row.supportBanAppealState" :type="handleTag(banAppealStateList, scope.row.supportBanAppealState)" size="small">
                  {{ getOptionLabel(banAppealStateList, scope.row.supportBanAppealState) }}
                </el-tag>
                <span v-else>-</span>
              </template>
            </u-table-column>
            <!-- <u-table-column label="国家代码" prop="countryCode" width="100" /> -->
            <u-table-column label="国家" prop="countryName" width="120">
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
            <!-- <u-table-column label="WS状态" min-width="100" prop="wsStatus">
              <template slot="header">
                <el-dropdown size="medium " trigger="click" @command="(command) => handleNewwork(command,5)">
                  <span :class="[model1.wsStatus?'dropdown_title':'']" style="color:#909399">WS状态
                    <i class="el-icon-arrow-down el-icon--right" />
                  </span>
                  <el-dropdown-menu slot="dropdown">
                    <el-dropdown-item
                      v-for="(item,idx) in wsStatusList"
                      :key="idx"
                      :class="{'dropdown_selected':item.value==model1.wsStatus}"
                      :command="item.value"
                    >{{ item.label }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </el-dropdown>
              </template>
              <template slot-scope="scope">
                <el-tag :type="handleTag(wsStatusList, getRowWsStatus(scope.row))" size="small">
                  {{ getOptionLabel(wsStatusList, getRowWsStatus(scope.row)) }}
                </el-tag>
              </template>
            </u-table-column> -->
            <u-table-column label="WS版本" prop="appVersionName" min-width="110" align="center" header-align="left">
              <template slot="header">
                <span class="col_header">
                  <svg-icon icon-class="mobile" class-name="col_header_icon" />WS版本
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
            <u-table-column label="账号型号" prop="deviceModel" min-width="100" />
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
import handleClipboard from '@/utils/clipboard'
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
  wsStatus: 0,
  moduleId: '',
  state: '',
  supportBanAppealState: '',
  sort_type: 1,
  group_name: '',
  deviceId: '',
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
      // 封号/申诉四项（来自统计接口），key 与后端字段名一致
      subStatNum: {
        unbanned_num: 0,
        in_review_num: 0,
        banned_num: 0,
        no_login_num: 0
      },
      // 掉线账号类型占比：原始分类 [{name, num}]，占比在 computed 里现算
      offlineTypeRaw: [],
      loadingOfflineType: false,
      offlineDetailVisible: false,
      offlineActiveBrand: '',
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
    IsShow(){
      let dev = process.env.NODE_ENV=="development"?true:false;
      return dev;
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
    // ws状态：0-全部 1-正常 2-封号（number 类型，筛选时传 ws_status，0 不传）
    wsStatusList() {
      return [
        { value: 0, label: '全部', type: 'info' },
        { value: 1, label: '正常', type: 'success' },
        { value: 2, label: '封号', type: 'danger' }
      ]
    },
    // WhatsApp 运行状态（前台/后台），筛选传 state
    waStateList() {
      return [
        { value: '', label: this.$t('sys_l053'), type: 'info' },
        { value: 'foreground', label: '前台运行', type: 'warning' },
        { value: 'background', label: '后台运行', type: 'success' }
      ]
    },
    // 封号/申诉状态：空字符串表示未登录、宿主配置键不存在、模块离线或旧版模块未上报
    banAppealStateList() {
      return [
        { value: '', label: this.$t('sys_l053'), type: 'info' },
        { value: 'UNBANNED', label: '正常', type: 'success' },
        { value: 'IN_REVIEW', label: '申诉审核中', type: 'warning' },
        { value: 'PERMANENT_BAN', label: '永久封禁', type: 'danger' },
        { value: 'BANNED', label: '已封号', type: 'danger' }
      ]
    },
    // 模块id：ws个人 / ws商业（筛选时传 moduleId）
    moduleList() {
      return [
        { value: '', label: this.$t('sys_l053'), type: 'info' },
        { value: 'mod_com.whatsapp', label: 'ws个人', type: 'success' },
        { value: 'mod_com.whatsapp.w4b', label: 'ws商业', type: 'warning' }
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
        { name: this.$t('账号总数'), num: 0, icon: 'el-icon-s-data', theme: 'blue' },
        { name: this.$t('在线账号'), num: 0, icon: 'el-icon-connection', theme: 'cyan' },
        { name: this.$t('可用账号'), num: 0, icon: 'el-icon-circle-check', theme: 'green' },
        { name: this.$t('离线账号'), num: 0, icon: 'el-icon-remove-outline', theme: 'gray' }
      ]
    },
    // 封号/申诉四项：key 与后端 json tag 一致，数值来自 subStatNum
    banPortList() {
      return [
        { key: 'banned_num', name: '已封号', num: this.subStatNum.banned_num, icon: 'el-icon-circle-close', theme: 'red' },
        { key: 'in_review_num', name: '申请解封中', num: this.subStatNum.in_review_num, icon: 'el-icon-time', theme: 'orange' },
        { key: 'unbanned_num', name: '已解封恢复', num: this.subStatNum.unbanned_num, icon: 'el-icon-refresh-left', theme: 'green' },
        { key: 'no_login_num', name: '未登录空号', num: this.subStatNum.no_login_num, icon: 'el-icon-user', theme: 'gray' }
      ]
    },
    // 今日新增：文案在上面四项基础上前面加「今日新增」，图标/配色与上面一一对应
    todayPortList() {
      return [
        { name: this.$t('今日新增总账号'), num: 0, icon: 'el-icon-s-data', theme: 'blue' },
        { name: this.$t('今日新增在线账号'), num: 0, icon: 'el-icon-connection', theme: 'cyan' },
        { name: this.$t('今日新增可用账号'), num: 0, icon: 'el-icon-circle-check', theme: 'green' },
        { name: this.$t('今日新增离线账号'), num: 0, icon: 'el-icon-remove-outline', theme: 'gray' }
      ]
    },
    todayDateText() {
      const d = new Date();
      const pad = n => String(n).padStart(2, '0');
      return `${d.getFullYear()}年${d.getMonth() + 1}月${pad(d.getDate())}日`;
    },
    offlineTypeTotal() {
      return (this.offlineTypeRaw || []).reduce((sum, item) => sum + (Number(item.num) || 0), 0)
    },
    // 按品牌大类汇总（三星/小米/OPPO/moto…），不再按单个型号罗列
    offlineBrandSummary() {
      const total = this.offlineTypeTotal
      if (!total) return []
      const colors = ['#3b6cf6', '#159bb2', '#12b76a', '#ff8f09', '#f56c6c', '#7c5cf6', '#13c2c2', '#eb2f96']
      const brandMap = {}
      ;(this.offlineTypeRaw || []).forEach(item => {
        const num = Number(item.num) || 0
        if (!num) return
        const name = item.name || '未知型号'
        const brand = this.getBrandName(name, item)
        if (!brandMap[brand]) brandMap[brand] = { brand, num: 0, models: [] }
        brandMap[brand].num += num
        brandMap[brand].models.push({ name, num })
      })
      return Object.keys(brandMap)
        .map(brand => brandMap[brand])
        .sort((a, b) => b.num - a.num)
        .map((item, idx) => {
          const percent = total ? (item.num / total) * 100 : 0
          const models = [...item.models].sort((a, b) => b.num - a.num)
          const top = models.slice(0, 6)
          return {
            brand: item.brand,
            num: item.num,
            percent: Math.round(percent * 100) / 100,
            percentText: (Math.round(percent * 10) / 10).toFixed(1),
            color: colors[idx % colors.length],
            models,
            modelCount: models.length,
            topModelsText: top.map(m => `${m.name} ${this.formatNum(m.num)}台`).join(' · ') +
              (models.length > top.length ? ` · 等${models.length}个型号` : '')
          }
        })
    },
    offlineRestPercentText() {
      const total = this.offlineTypeTotal
      if (!total || this.offlineBrandSummary.length <= 8) return '0.0'
      const rest = this.offlineBrandSummary.slice(8).reduce((s, i) => s + i.num, 0)
      return ((rest / total) * 100).toFixed(1)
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
    // 掉线类型占比仅开发环境展示，正式环境不请求数据
    if (this.IsShow) this.getOfflineTypeSummary();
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
    // 今日新增跟左边图标同色：按 theme 直接返回色值，模板内联绑定，不依赖 CSS 变量继承
    statThemeColor(theme) {
      const map = {
        blue: '#3b6cf6',
        cyan: '#159bb2',
        green: '#12b76a',
        gray: '#7a88a3'
      }
      return map[theme] || '#3b6cf6'
    },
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
    handleCopyDeviceId(deviceId, event) {
      if (deviceId) handleClipboard(String(deviceId), event);
    },
    handleSelectionChange(row) {
      this.checkIdArry = row.map(item => {
        return item.deviceId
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
    // 1-账号状态 2-屏幕状态 3-执行状态 4-模块状态 5-WS状态 6-账号类型 7-WhatsApp状态 8-封号/申诉状态
    handleNewwork(row, idx) {
      const fieldMap = {
        1: 'onlineState',
        2: 'screenState',
        3: 'loadState',
        4: 'moduleState',
        5: 'wsStatus',
        6: 'moduleId',
        7: 'state',
        8: 'supportBanAppealState'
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
    // ws状态是 number 类型（0/1/2），兼容后端返回字符串或 ws_status 命名
    getRowWsStatus(row) {
      if (!row) return '';
      const val = row.ws_status !== undefined && row.ws_status !== null ? row.ws_status : row.wsStatus;
      if (val === undefined || val === null || val === '') return '';
      return Number(val);
    },
    // 模块id兼容 moduleId / module_id 两种返回
    getRowModuleId(row) {
      if (!row) return '';
      return row.moduleId || row.module_id || '';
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
        deviceId: this.model1.deviceId, // 账号ID
        // phone: this.model1.deviceId, // 账号ID
        group_id: this.model1.group_id, // 分组
        supportedActions: this.model1.isSend, // 语言/国家
        countryCode: (this.model1.lang || '').toUpperCase(),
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
      // ws状态是 number：0-全部不传，1-正常 / 2-封号才传
      if (this.model1.wsStatus) {
        params.ws_status = Number(this.model1.wsStatus);
      }
      if (this.model1.moduleId) {
        params.moduleId = this.model1.moduleId;
      }
      if (this.model1.state) {
        params.state = this.model1.state;
      }
      if (this.model1.supportBanAppealState) {
        params.supportBanAppealState = this.model1.supportBanAppealState;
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
        this.numberGroupList = this.pinFixedGroupFirst(groups);
        this._groupListComplete = true;
        return;
      }
      const { data } = await getaccountgrouplist({ name: this.model1.group_name, page: 1, limit: 100 });
      this.search_icon = false;
      this.loadingGroup = false;
      this.numGroupTotal = data.total;
      // 新增分组排最后（除非自己拖动排序）：合并接口数据，已有分组保持当前顺序，新分组追加末尾
      const { list, hasNew } = this.mergeGroupListForAdd(data.list || []);
      this.numberGroupList = list;
      this._groupListComplete = !this.model1.group_name;
      // 有新分组被追加到末尾时，把这个顺序回写后端，后续刷新就按此顺序返回
      if (hasNew && this._groupListComplete) {
        sortgroup({ list: this.numberGroupList.map(item => item.id) }).catch(() => {});
      }
    },
    getPortNum() {
      this.loadingPort = true;
      // 假数据模式
      if (USE_MOCK) {
        return new Promise(resolve => {
          setTimeout(() => {
            this.loadingPort = false;
            const port = createMockPort();
            this.setPortNum(port);
            resolve(port);
          }, 500)
        })
      }
      return getwaport({}).then(res => {
        setTimeout(() => {
          this.loadingPort = false;
        }, 500)
        this.setPortNum(res.data || {});
        return res.data || {};
      }).catch(() => ({}))
    },
    // 把统计接口返回的数字写入统计卡片，缺字段时用 0 兜底
    // 今日新增字段兼容多种命名（today_*/new_*），后端未返回时为 0
    setPortNum(port) {
      this.allPortList[0].num = Number(port.device_num) || 0;
      this.allPortList[1].num = Number(port.online_num) || 0;
      this.allPortList[2].num = Number(port.least_num) || 0;
      this.allPortList[3].num = Number(port.offline_num) || 0;
      // 封号/申诉四项：字段名与后端 json tag 一致，缺字段时兜底 0
      this.subStatNum = {
        unbanned_num: Number(port.unbanned_num) || 0, // 已解封恢复
        in_review_num: Number(port.in_review_num) || 0, // 申请解封中
        banned_num: Number(port.banned_num) || 0, // 已封号
        no_login_num: Number(port.no_login_num) || 0 // 未登录空号
      };
      this.todayPortList[0].num = Number(port.today_device_num ?? port.new_device_num ?? port.today_total_num) || 0;
      this.todayPortList[1].num = Number(port.today_online_num ?? port.new_online_num) || 0;
      this.todayPortList[2].num = Number(port.today_least_num ?? port.new_least_num) || 0;
      this.todayPortList[3].num = Number(port.today_offline_num ?? port.new_offline_num) || 0;
      // 后端若已返回掉线分类字段，直接采用，省去再拉全量掉线列表聚合
      const fromPort = this.normalizeOfflineTypeList(port);
      this._offlineTypeFromPort = fromPort.length > 0;
      if (fromPort.length) this.offlineTypeRaw = fromPort;
    },
    // 顶部刷新按钮：先刷新四卡统计（顺带看后端是否给了分类），没有分类再拉列表聚合
    async handleRefreshStats() {
      this._offlineTypeFromPort = false;
      await this.getPortNum();
      if (this.IsShow) await this.getOfflineTypeSummary();
    },
    formatNum(num) {
      return (Number(num) || 0).toLocaleString('en-US');
    },
    // 型号 -> 品牌大类：先用后端 cnName/brand，没有再按型号前缀 dict 归类
    getBrandName(name, rawItem) {
      const raw = String(name || '').trim()
      if (rawItem && (rawItem.brand || rawItem.brandName)) return rawItem.brand || rawItem.brandName
      if (!raw || raw === '未知型号') return '未知品牌'
      if (/[\u4e00-\u9fa5]/.test(raw)) {
        // 已是中文名：取括号前/第一个空格前的品牌词，取不到整段返回
        return raw.split(/[（(\s]/)[0] || raw
      }
      const up = raw.toUpperCase()
      const dict = [
        [/^SM-/, '三星'],
        [/^IPHONE/, '苹果'],
        [/^PIXEL/, '谷歌'],
        [/^MOTO/, '摩托罗拉'],
        [/^XT\d/, '摩托罗拉'],
        [/^REDMI/, '小米（红米）'],
        [/^MI\s/, '小米'],
        [/^2[0-9]{4}/, '小米'],
        [/^M2007|^M201|^M210|^M220/, '小米'],
        [/^OPPO|^CPH\d|^P[A-Z]{3,}\d/, 'OPPO'],
        [/^VIVO|^V\d{4}/, 'vivo'],
        [/^INFINIX|^X\d{4}/, 'Infinix'],
        [/^TECNO/, 'TECNO'],
        [/^ITEL/, 'itel'],
        [/^LAVA/, 'LAVA'],
        [/^NOKIA|^TA-\d/, '诺基亚'],
        [/^HONOR|^ANN-/, '荣耀'],
        [/^HUAWEI|^BAL-|^ALN-/, '华为'],
        [/^ONEPLUS/, '一加'],
        [/^REALME|^RMX/, 'realme'],
        [/^ASUS|^Z[A-Z0-9]{4}/, '华硕'],
        [/^SONY/, '索尼'],
        [/^LG-|^LM-/, 'LG'],
        [/^HTC/, 'HTC'],
        [/^ZTE/, '中兴'],
        [/^TCL/, 'TCL'],
        [/^MEIZU/, '魅族'],
        [/^ULEFONE/, 'Ulefone'],
        [/^DOOGEE/, 'Doogee'],
        [/^BLACKVIEW/, 'Blackview'],
        [/^AGM/, 'AGM'],
        [/^CAT/, 'CAT'],
        [/^GIONEE/, '金立'],
        [/^COOLPAD/, '酷派'],
        [/^LENOVO/, '联想']
      ]
      for (const [re, brand] of dict) {
        if (re.test(up)) return brand
      }
      // 识别不了的按厂商前缀大写首词兜底，避免再出现几百个型号平铺
      const head = up.replace(/[^A-Z].*$/, '')
      return head ? `${head}账号` : '其他品牌'
    },
    // 账号型号英文码 -> 中文名：图例/悬浮卡显示中文，括号里保留原型号方便核对
    // 优先用后端返回的 cnName/chineseName，没有就按型号前缀 dict 翻译
    getModelCnName(name) {
      const raw = String(name || '').trim()
      if (!raw || raw === '未知型号') return '未知账号'
      // 后端已带中文名时直接用（normalize 时 item.cnName 透传在 raw 项里，这里兜底查原始数据）
      const found = (this.offlineTypeRaw || []).find(it => (it.name || '') === raw)
      if (found && (found.cnName || found.chineseName || found.cn_name)) {
        return found.cnName || found.chineseName || found.cn_name
      }
      const up = raw.toUpperCase()
      const dict = [
        [/^SM-A\d+/i, '三星 Galaxy A 系列手机'],
        [/^SM-S\d+/i, '三星 Galaxy S 系列手机'],
        [/^SM-N\d+/i, '三星 Galaxy Note 系列手机'],
        [/^SM-/i, '三星手机'],
        [/^2506/i, '小米手机'],
        [/^23129/i, '小米手机'],
        [/^220[0-9]/i, '小米手机'],
        [/^M2007/i, '小米手机'],
        [/^REDMI/i, '红米手机'],
        [/^MI\s/i, '小米手机'],
        [/^IPHONE/i, '苹果 iPhone 手机'],
        [/^PIXEL/i, '谷歌 Pixel 手机'],
        [/^OPPO/i, 'OPPO 手机'],
        [/^VIVO/i, 'vivo 手机'],
        [/^CPH\d+/i, 'OPPO 手机'],
        [/^P[a-zA-Z]{3,}\d/i, 'OPPO 手机']
      ]
      for (const [re, cn] of dict) {
        if (re.test(up)) return `${cn}（${raw}）`
      }
      // 已是中文或无法识别：原样返回，英文码不加前缀避免误标
      return raw
    },
    // 点击掉线类型图例：列表接口没有型号筛选参数，先按「掉线」状态筛选列表
    handleOfflineTypeClick() {
      this.model1.onlineState = this.model1.onlineState === 'offline' ? '' : 'offline';
      this.initNumberList(1);
    },
    // 兼容后端可能返回的分类字段：数组项 {name/model/deviceModel, num/count/value}
    // 或对象映射 {型号: 数量}，字段名见下方候选列表
    normalizeOfflineTypeList(source) {
      if (!source) return [];
      const keys = [
        'offline_type_list', 'offline_model_list', 'offline_by_model',
        'offline_device_model_list', 'offlineTypeList', 'offlineModels',
        'offline_device_models', 'offline_model_num', 'offline_type_num'
      ];
      let raw = null;
      for (const key of keys) {
        if (source[key] !== undefined && source[key] !== null) { raw = source[key]; break; }
      }
      if (!raw) return [];
      if (Array.isArray(raw)) {
        return raw.map(item => ({
          name: item.name || item.model || item.deviceModel || item.label || '未知型号',
          num: Number(item.num ?? item.count ?? item.value ?? item.total) || 0
        })).filter(item => item.num > 0);
      }
      if (typeof raw === 'object') {
        return Object.keys(raw).map(name => ({ name, num: Number(raw[name]) || 0 }))
          .filter(item => item.num > 0);
      }
      return [];
    },
    // 按账号型号聚合掉线账号数量
    aggregateByModel(list) {
      const map = {};
      (list || []).forEach(item => {
        const name = (item && item.deviceModel) || '未知型号';
        map[name] = (map[name] || 0) + 1;
      });
      return Object.keys(map).map(name => ({ name, num: map[name] }));
    },
    async getOfflineTypeSummary() {
      // 仅开发环境展示，正式环境直接跳过，不发任何请求
      if (!this.IsShow) return;
      // 假数据模式：用本地假列表里掉线的账号按型号聚合
      if (USE_MOCK) {
        this.loadingOfflineType = true;
        const list = createMockList(46).filter(item => item.onlineState === 'offline');
        this.offlineTypeRaw = this.aggregateByModel(list);
        this.loadingOfflineType = false;
        return;
      }
      // 后端已在统计接口返回分类时，setPortNum 已写入 offlineTypeRaw，避免重复请求
      if (this._offlineTypeFromPort) {
        this.loadingOfflineType = false;
        return;
      }
      this.loadingOfflineType = true;
      try {
        const pageSize = 500;
        let page = 1;
        let total = 0;
        let all = [];
        // 安全上限：最多聚合 5000 台掉线账号，避免大存量下接口被打爆
        while (true) {
          const res = await getaccountinfolist({ page, limit: pageSize, onlineState: 'offline' });
          const data = (res && res.data) || {};
          const list = data.list || [];
          total = Number(data.total) || 0;
          all = all.concat(list);
          if (!list.length || all.length >= total || all.length >= 5000) break;
          page++;
        }
        this.offlineTypeRaw = this.aggregateByModel(all);
      } catch (e) {
        this.offlineTypeRaw = [];
      } finally {
        this.loadingOfflineType = false;
      }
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
    // 未分组永远置顶：接口返回/新增分组后顺序不保证，把未分组移到第 0 位
    pinFixedGroupFirst(list) {
      const arr = list || [];
      const idx = arr.findIndex(item => this.isFixedGroup(item));
      if (idx > 0) {
        const [fixed] = arr.splice(idx, 1);
        arr.unshift(fixed);
      }
      return arr;
    },
    // 新增分组一律放最后：按当前列表顺序保留已有分组（即手动拖动后的顺序），
    // 接口返回里本地没见过的新分组按接口顺序追加到末尾；未分组仍固定第一位。
    // 返回 { list, hasNew }，hasNew 表示有新分组被追加到末尾、需要回写后端顺序
    mergeGroupListForAdd(serverList) {
      const server = serverList || [];
      // 搜索过滤时返回的是子集，不能用它跟完整列表合并；首次加载也没有旧顺序可保留
      if (this.model1.group_name || !this.numberGroupList.length || !this._groupListComplete) {
        return { list: this.pinFixedGroupFirst([...server]), hasNew: false };
      }
      const serverById = {};
      server.forEach(item => { serverById[item.id] = item; });
      // 已有分组保持当前顺序（手动拖动的结果），已删除的自然丢掉
      const kept = this.numberGroupList.filter(item => serverById[item.id]).map(item => serverById[item.id]);
      const keptIds = {};
      kept.forEach(item => { keptIds[item.id] = true; });
      // 新分组（本地没见过的）追加到最后
      const fresh = server.filter(item => !keptIds[item.id]);
      const merged = this.pinFixedGroupFirst(kept.concat(fresh));
      return { list: merged, hasNew: fresh.length > 0 };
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
        this.isLoading = true;
        doupgroup({group_id:this.ipForm.group_id,devices:this.checkIdArry,}).then(res => {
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
      // 未分组不可拖动（模板 draggable 已为 false，这里再兜底拦截）
      if (this.isFixedGroup(this.numberGroupList[index])) {
        this.draggedItemIndex = -1;
        return;
      }
      this.draggedItemIndex = index;
    },
    async handleMoveSort(index) {
      // 拖动源为未分组时不做任何排序
      if (this.draggedItemIndex < 0 || this.isFixedGroup(this.numberGroupList[this.draggedItemIndex])) {
        this.draggedItemIndex = -1;
        return;
      }
      // 目标为未分组时不允许把其他分组拖到未分组前面，只能放到未分组之后
      if (this.isFixedGroup(this.numberGroupList[index])) {
        index = this.numberGroupList.findIndex(item => this.isFixedGroup(item)) + 1;
        if (index <= 0) index = 1;
      }
      const draggedItem = this.numberGroupList[this.draggedItemIndex];
      this.numberGroupList.splice(this.draggedItemIndex, 1);
      let targetIndex = index;
      if (targetIndex < 1 && this.isFixedGroup(this.numberGroupList[0])) targetIndex = 1;
      this.numberGroupList.splice(targetIndex, 0, draggedItem);
      // 排序后再次兜底：未分组必须保持第一位
      this.pinFixedGroupFirst(this.numberGroupList);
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
// ===== 顶部统计：跟 WeatherBox 所在页同一底色（#f4f6fb），一组四卡融合 =====
.stat_unified_panel {
  padding: 16px 18px 18px;
  border-radius: 12px;
  background: #f4f6fb;
  border: 1px solid #e3e9f4;
}
.stat_section_label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 15px;
  font-weight: 700;
  color: #1f2b45;
  .stat_section_label_main {
    display: flex;
    align-items: baseline;
    span {
      margin-left: 8px;
      font-size: 11.5px;
      font-weight: 400;
      letter-spacing: .4px;
      color: #93a1bb;
    }
  }
}
.stat_refresh_btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 11px;
  border: 1px solid #dbe4f0;
  border-radius: 999px;
  background: #fff;
  color: #3b6cf6;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color .18s, background .18s, color .18s;
  &:hover:not(:disabled) {
    border-color: #3b6cf6;
    background: #eef3ff;
  }
  &:disabled { opacity: .55; cursor: default; }
}
.stat_date_icon { margin-left: 6px; color: #ff8f09; font-style: normal; align-self: center; }
// ===== 红色框位置：掉线账号类型占比汇总 =====
.offline_a_bar{position:relative;flex:none;display:inline-flex;align-items:center;gap:10px;margin:0 14px;background:#fff;border:1px solid #e3e9f4;border-radius:999px;padding:5px 14px 5px 8px}
.offline_a_dot{width:22px;height:22px;border-radius:50%;background:#fff1f1;color:#f56c6c;display:flex;align-items:center;justify-content:center;font-size:11px;flex:none}
.offline_a_title{font-size:12px;font-weight:700;color:#1f2b45;white-space:nowrap;line-height:1.25}
.offline_a_title small{display:block;font-size:9.5px;font-weight:400;color:#93a1bb}
.offline_a_track{flex:none;width:150px;height:8px;border-radius:999px;background:#eef1f7;display:flex;overflow:hidden}
.offline_a_track span{height:100%;transition:width .4s ease}
.offline_a_total{font-size:12px;color:#1f2b45;font-weight:700;white-space:nowrap;text-align:left;line-height:1.2}
.offline_a_total small{display:block;font-size:9.5px;color:#93a1bb;font-weight:400}
.offline_a_empty{flex:1;text-align:center;font-size:12px;color:#93a1bb;line-height:26px}
.offline_a_pop{position:absolute;left:8px;top:calc(100% + 10px);width:min(460px,92vw);z-index:60;background:rgb(38,38,38);border-radius:10px;padding:12px 16px 12px;color:#fff;box-shadow:0 12px 32px rgba(0,0,0,.28)}
.offline_a_pop:before{content:'';position:absolute;left:36px;top:-6px;width:12px;height:12px;background:rgb(38,38,38);transform:rotate(45deg)}
.offline_a_pop_title{font-size:13px;font-weight:700;margin-bottom:6px}
.offline_a_row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:12px;padding:5px 6px;border-radius:6px;cursor:pointer}
.offline_a_row:hover,.offline_a_row.on{background:rgba(255,255,255,.09)}
.offline_a_sw{width:8px;height:8px;border-radius:2px;flex:none}
.offline_a_brand{width:76px;font-weight:700}
.offline_a_bar2{flex:1;height:6px;border-radius:999px;background:rgba(255,255,255,.18);overflow:hidden}
.offline_a_bar2 i{display:block;height:100%}
.offline_a_pct{width:46px;text-align:right;font-weight:700;color:#fff}
.offline_a_cnt{width:64px;text-align:right;color:rgba(255,255,255,.65)}
.offline_a_models{flex-basis:100%;font-size:11px;color:rgba(255,255,255,.55);padding:1px 6px 4px 16px;line-height:1.5;word-break:break-all}
.offline_a_more{margin-top:7px;font-size:11px;color:rgba(255,255,255,.55)}
@media (max-width: 900px){.stat_section_label{flex-wrap:wrap;gap:8px}.offline_a_bar{order:3;margin:0}.offline_a_track{width:100px}}
.stat_grid_fused {
  display: flex;
  gap: 14px;
  align-items: stretch;
}
// 第二排：封号/申诉四项，比第一排矮一点，无「今日新增」块
.stat_grid_sub {
  margin-top: 14px;
  .stat_card {
    height: 72px;
  }
}
@media (max-width: 1100px) {
  .stat_grid_fused { flex-wrap: wrap; }
  .stat_grid_fused .stat_item { flex: 1 1 46%; }
}
@media (max-width: 640px) {
  .stat_grid_fused .stat_item { flex: 1 1 100%; }
}
.stat_today_block {
  flex: none;
  text-align: right;
  border-left: 1px solid #eef1f7;
  padding-left: 14px;
  margin-left: 14px;
  align-self: center;
  // 整块跟随左边图标主题色：颜色由模板内联绑定（statThemeColor），小字/数值统一继承
  color: var(--stat-color, #3b6cf6);
  small {
    display: block;
    font-size: 11.5px;
    color: inherit;
    opacity: .72;
    letter-spacing: 1px;
    margin-bottom: 3px;
    white-space: nowrap;
  }
  strong {
    display: inline-flex;
    align-items: center;
    font-size: 18px;
    font-weight: 700;
    line-height: 22px;
    color: inherit;
    white-space: nowrap;
  }
}
// OdometerNum 在 scoped 子组件内，需显式继承父级主题色（写在顶层，避免嵌套 ::v-deep 导致编译/HMR 异常）
.stat_today_block ::v-deep .odo_num,
.stat_today_block ::v-deep .odo_cell {
  color: inherit;
}
.stat_plus { margin-right: 2px; font-size: 13px; line-height: 1; color: inherit; vertical-align: 2px; }

.stat_item {
  flex: 1;
  min-width: 0;
}

// 方案A卡内布局：图标在左、大数字居左、今日新增靠右竖排成块；其余不动
.stat_card {
  position: relative;
  display: flex;
  align-items: center;
  height: 84px;
  padding: 0 18px;
  background: #fff;
  border-radius: 14px;
  border: 1px solid #e3e9f4;
  overflow: hidden;
  transition: border-color .2s;

  &:hover { border-color: #c9d6ee; }

  &.is-blue  { --stat-color: #3b6cf6; --stat-bg: #eef3ff; --stat-border: #c7d7fb; }
  &.is-green { --stat-color: #12b76a; --stat-bg: #e8f9f1; --stat-border: #b9e8cf; }
  &.is-cyan  { --stat-color: #159bb2; --stat-bg: #e8f8fb; --stat-border: #b5e3ec; }
  &.is-gray  { --stat-color: #7a88a3; --stat-bg: #f1f4f9; --stat-border: #d3dae6; }
  &.is-red   { --stat-color: #f56c6c; --stat-bg: #fff1f1; --stat-border: #ffd4d4; }
  &.is-orange { --stat-color: #ff8f09; --stat-bg: #fff5e8; --stat-border: #ffe0b8; }
}

// 圆形图标（方案A）
.stat_icon {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  margin-right: 14px;
  font-size: 20px;
  color: var(--stat-color, #3b6cf6);
  background: var(--stat-bg, #eef3ff);
  border-radius: 50%;
}

// 数字 + 标题：占满中间区，把今日新增块推到卡片右侧（方案A）
.stat_info {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.stat_num {
  display: block;
  font-size: 28px;
  line-height: 34px;
  font-weight: 600;
  color: #1f2b45;
  font-family: 'DIN Alternate', 'Helvetica Neue', Helvetica, Arial, sans-serif;
}

.stat_title {
  margin-top: 3px;
  font-size: 12.5px;
  color: #5a6a86;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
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

  // 未分组：固定置顶且不可拖动，光标保持普通手型（可点击筛选）
  .group_item_fixed {
    cursor: pointer;
  }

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
      // background: rgba(255, 255, 255, 0.25);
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

// 账号ID：默认只显示 ID，悬浮时出现复制图标
.device-id-cell {
  display: inline-flex;
  align-items: center;
  max-width: 100%;
  gap: 6px;
}
.device-id-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.device-id-copy {
  flex: none;
  color: #409eff;
  cursor: pointer;
  opacity: 0;
  transition: opacity .15s;
}
.el-table__row:hover .device-id-copy,
.device-id-cell:hover .device-id-copy {
  opacity: 1;
}

// 表格单元格里的国旗 + 国名
.flag-cell {
  display: flex;
  align-items: center;
  justify-content: center;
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
<!-- 掉线占比悬浮卡改为自绘 fixed 浮层，样式在 scoped 内即可生效 -->

