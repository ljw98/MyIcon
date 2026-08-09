<template>
  <div class="setting-page">
    <div v-for="(col, colIndex) in columns" :key="colIndex" class="masonry-col">
      <template v-for="cardKey in col" :key="cardKey">
    <!-- 外观设置 -->
    <div class="card" v-if="cardKey === 'appearance'">
      <div class="card-title">
        <span class="icon-bg bg-appearance"><img src="/data/img/appearance.png" /></span>
        <div>{{ $t("settings.appearance") }}</div>
        <el-tooltip v-if="props.isAdmin && dirtySections.appearance" :content="$t('settings.publishToServer')" placement="bottom">
            <el-button
              @click="publishSection('外观设置')"
              class="publish-btn"
              type="success"
              :icon="IconPublish"
              circle
            />
          </el-tooltip>
        <el-tooltip :content="$t('settings.resetTitle')" placement="bottom">
          <el-button
            @click="resetSection('外观设置')"
            class="reset-btn"
            type="warning"
            :icon="RefreshLeft"
            circle
          />
        </el-tooltip>
      </div>
      <div class="card-item">
        <div class="card-item2">
          <div class="card-subtitle">{{ $t("settings.darkMode") }}</div>
          <el-switch
            @change="saveLocalStorage('外观设置', $t('settings.darkMode'))"
            v-model="globalVars.setting.appearance.isDark"
          />
        </div>
        <div class="card-item2">
          <div class="card-subtitle">{{ $t("settings.bgBlur") }}</div>
          <el-slider
            @change="saveLocalStorage('外观设置', $t('settings.bgBlur'))"
            v-model="globalVars.setting.appearance.bgBlur"
            :min="0"
            :max="20"
          />
        </div>
      </div>
      <div class="card-item">
        <div class="card-item2">
          <div class="card-subtitle">{{ $t("settings.themeColor") }}</div>
          <div class="card-picker">
            <el-tooltip :content="$t('settings.primaryColor')" placement="bottom">
              <span>
                <el-color-picker
                  @change="saveLocalStorage('外观设置', $t('settings.primaryColor'))"
                  v-model="globalVars.setting.appearance.themeColor.primary"
                  show-alpha
                />
              </span>
            </el-tooltip>
            <el-tooltip :content="$t('settings.accentColor')" placement="bottom">
              <span>
                <el-color-picker
                  @change="saveLocalStorage('外观设置', $t('settings.accentColor'))"
                  v-model="globalVars.setting.appearance.themeColor.accent"
                  show-alpha
                />
              </span>
            </el-tooltip>
            <el-tooltip :content="$t('settings.cardBgColor')" placement="bottom">
              <span>
                <el-color-picker
                  @change="saveLocalStorage('外观设置', $t('settings.cardBgColor'))"
                  v-model="globalVars.setting.appearance.themeColor.card"
                  show-alpha
                />
              </span>
            </el-tooltip>
          </div>
        </div>
        <div class="card-item2">
          <div class="card-subtitle">{{ $t("settings.textColors") }}</div>
          <div class="card-picker">
            <el-tooltip :content="$t('settings.cardTitleColor')" placement="bottom">
              <span>
                <el-color-picker
                  @change="saveLocalStorage('外观设置', $t('settings.cardTitleColor'))"
                  v-model="globalVars.setting.appearance.themeColor.cardTitle"
                />
              </span>
            </el-tooltip>
            <el-tooltip :content="$t('settings.cardDescColor')" placement="bottom">
              <span>
                <el-color-picker
                  @change="saveLocalStorage('外观设置', $t('settings.cardDescColor'))"
                  v-model="globalVars.setting.appearance.themeColor.cardDesc"
                />
              </span>
            </el-tooltip>
          </div>
        </div>
      </div>
      <div class="card-item">
        <div class="card-item2" style="width: 100%">
          <div class="card-subtitle">{{ $t("settings.iconCardColors") }}</div>
          <div class="card-picker">
            <el-tooltip :content="$t('settings.iconCardTextColor')" placement="bottom">
              <span>
                <el-color-picker
                  @change="saveLocalStorage('外观设置', $t('settings.iconCardTextColor'))"
                  v-model="globalVars.setting.icon.iconCardTextColor"
                />
              </span>
            </el-tooltip>
            <el-tooltip :content="$t('settings.iconCardBgColor')" placement="bottom">
              <span>
                <el-color-picker
                  @change="saveLocalStorage('外观设置', $t('settings.iconCardBgColor'))"
                  v-model="globalVars.setting.icon.iconCardBgColor"
                  show-alpha
                />
              </span>
            </el-tooltip>
          </div>
        </div>
      </div>
    </div>
    <!-- 壁纸设置 -->
    <div class="card" v-if="cardKey === 'wallpaper'">
      <div class="card-title">
        <span class="icon-bg bg-wallpaper"><img src="/data/img/wallpaper.png" /></span>
        <div>{{ $t("settings.wallpaper") }}</div>
        <el-tooltip v-if="props.isAdmin && dirtySections.wallpaper" :content="$t('settings.publishToServer')" placement="bottom">
            <el-button
              @click="publishSection('壁纸设置')"
              class="publish-btn"
              type="success"
              :icon="IconPublish"
              circle
            />
          </el-tooltip>
        <el-tooltip :content="$t('settings.resetTitle')" placement="bottom">
          <el-button
            @click="resetSection('壁纸设置')"
            class="reset-btn"
            type="warning"
            :icon="RefreshLeft"
            circle
          />
        </el-tooltip>
      </div>
      <div class="card-subtitle">{{ $t("settings.bgType") }}</div>
      <el-radio-group
        @change="saveLocalStorage('壁纸设置', $t('settings.bgType'))"
        v-model="globalVars.setting.wallpaper.bgType"
      >
        <el-radio value="local">{{ $t("settings.local") }}</el-radio>
        <el-radio value="network">{{ $t("settings.network") }}</el-radio>
        <el-radio v-if="props.isAdmin" value="custom">{{ $t("settings.custom") }}</el-radio>
      </el-radio-group>
      <div class="card-item">
        <div class="card-item2" v-if="globalVars.setting.wallpaper.bgType === 'local'" style="width: 100%">
          <div class="card-subtitle">{{ $t("settings.local") }}</div>
          <el-select
            @change="saveLocalStorage('壁纸设置', $t('settings.local'))"
            v-model="globalVars.setting.wallpaper.localPath"
            :placeholder="$t('settings.placeholder.localPath')"
            popper-class="setting-dropdown"
            style="width: 100%"
          >
            <el-option
              v-for="item in wallpaperOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </div>
        <div class="card-item2" v-if="globalVars.setting.wallpaper.bgType === 'network'" style="width: 100%">
          <div class="card-subtitle">{{ $t("settings.network") }}</div>
          <el-input
            @change="saveLocalStorage('壁纸设置', $t('settings.network'))"
            v-model="globalVars.setting.wallpaper.networkUrl"
            :placeholder="$t('settings.placeholder.networkUrl')"
          />
        </div>
        <div class="card-item2" v-if="globalVars.setting.wallpaper.bgType === 'custom' && props.isAdmin" style="width: 100%">
          <div class="card-subtitle">{{ $t("settings.custom") }}</div>
          <el-upload
            :show-file-list="false"
            :before-upload="handleWallpaperUpload"
            accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
          >
            <el-button :icon="Upload">
              {{ $t("settings.uploadImage") }}
            </el-button>
          </el-upload>
        </div>
      </div>
      <!-- 镜像显示开关（单独一行，独立于 card-item） -->
      <div class="card-item2" style="width: 100%; margin-top: 10px">
        <div class="card-subtitle">{{ $t("settings.mirrorDisplay") }}</div>
        <el-switch
          v-model="globalVars.setting.wallpaper.mirrorDisplay"
          @change="saveLocalStorage('壁纸设置', $t('settings.mirrorDisplay'))"
        />
      </div>
    </div>
    <!-- 图标设置 -->
    <div class="card" v-if="cardKey === 'icon'">
      <div class="card-title">
        <span class="icon-bg bg-icon"><img src="/data/img/icon.png" /></span>
        <div>{{ $t("settings.icon") }}</div>
        <el-tooltip v-if="props.isAdmin && dirtySections.icon" :content="$t('settings.publishToServer')" placement="bottom">
            <el-button
              @click="publishSection('图标设置')"
              class="publish-btn"
              type="success"
              :icon="IconPublish"
              circle
            />
          </el-tooltip>
        <el-tooltip :content="$t('settings.resetTitle')" placement="bottom">
          <el-button
            @click="resetSection('图标设置')"
            class="reset-btn"
            type="warning"
            :icon="RefreshLeft"
            circle
          />
        </el-tooltip>
      </div>
      <div class="card-item">
        <div class="card-item2">
          <div class="card-subtitle">{{ $t("settings.iconSize") }}</div>
          <el-slider
            @change="saveLocalStorage('图标设置', $t('settings.iconSize'))"
            v-model="globalVars.setting.icon.iconSize"
            :min="32"
            :max="128"
          />
        </div>
        <div class="card-item2">
          <div class="card-subtitle">{{ $t("settings.borderRadius") }}</div>
          <el-slider
            @change="saveLocalStorage('图标设置', $t('settings.borderRadius'))"
            v-model="globalVars.setting.icon.borderRadius"
            :min="0"
            :max="30"
          />
        </div>
      </div>
      <div class="card-item">
        <div class="card-item2">
          <div class="card-subtitle">{{ $t("settings.iconSpacing") }}</div>
          <el-slider
            @change="saveLocalStorage('图标设置', $t('settings.iconSpacing'))"
            v-model="globalVars.setting.icon.iconSpacing"
            :min="0"
            :max="30"
          />
        </div>
      </div>
      <div class="card-item">
        <div class="card-item2">
          <div class="card-subtitle">{{ $t("settings.showIconName") }}</div>
          <el-switch
            @change="saveLocalStorage('图标设置', $t('settings.showIconName'))"
            v-model="globalVars.setting.icon.showIconName"
          />
        </div>
        <div class="card-item2">
          <div class="card-subtitle">{{ $t("settings.showBorder") }}</div>
          <el-switch
            @change="saveLocalStorage('图标设置', $t('settings.showBorder'))"
            v-model="globalVars.setting.icon.showBorder"
          />
        </div>
      </div>
    </div>
    <!-- 搜索设置 -->
    <div class="card" v-if="cardKey === 'search'">
      <div class="card-title">
        <span class="icon-bg bg-search"><img src="/data/img/search.png" /></span>
        <div>{{ $t("settings.search") }}</div>
        <el-tooltip v-if="props.isAdmin && dirtySections.search" :content="$t('settings.publishToServer')" placement="bottom">
            <el-button
              @click="publishSection('搜索设置')"
              class="publish-btn"
              type="success"
              :icon="IconPublish"
              circle
            />
          </el-tooltip>
        <el-tooltip :content="$t('settings.resetTitle')" placement="bottom">
          <el-button
            @click="resetSection('搜索设置')"
            class="reset-btn"
            type="warning"
            :icon="RefreshLeft"
            circle
          />
        </el-tooltip>
      </div>
      <div class="card-item">
        <div class="card-item2">
          <div class="card-subtitle">{{ $t("settings.showSearch") }}</div>
          <el-switch
            @change="saveLocalStorage('搜索设置', $t('settings.showSearch'))"
            v-model="globalVars.setting.search.showSearch"
          />
        </div>
        <div class="card-item2">
          <div class="card-subtitle">{{ $t("settings.realSearch") }}</div>
          <el-switch
            @change="saveLocalStorage('搜索设置', $t('settings.realSearch'))"
            v-model="globalVars.setting.search.realSearch"
          />
        </div>
      </div>
      <div class="card-subtitle">{{ $t("settings.sortBy") }}</div>
      <el-radio-group
        @change="saveLocalStorage('搜索设置', $t('settings.sortBy'))"
        v-model="globalVars.setting.search.sortBy"
      >
        <el-radio value="name">{{ $t("settings.sortByName") }}</el-radio>
        <el-radio value="size">{{ $t("settings.sortBySize") }}</el-radio>
        <el-radio value="time">{{ $t("settings.sortByTime") }}</el-radio>
      </el-radio-group>
      <div class="card-subtitle">{{ $t("settings.sortOrder") }}</div>
      <el-radio-group
        @change="saveLocalStorage('搜索设置', $t('settings.sortOrder'))"
        v-model="globalVars.setting.search.sortOrder"
      >
        <el-radio value="asc">{{ $t("settings.asc") }}</el-radio>
        <el-radio value="desc">{{ $t("settings.desc") }}</el-radio>
      </el-radio-group>
    </div>
    <!-- 分页设置 -->
    <div class="card" v-if="cardKey === 'pagination'">
      <div class="card-title">
        <span class="icon-bg bg-pagination"><img src="/data/img/pagination.png" /></span>
        <div>{{ $t("settings.pagination") }}</div>
        <el-tooltip v-if="props.isAdmin && dirtySections.pagination" :content="$t('settings.publishToServer')" placement="bottom">
            <el-button
              @click="publishSection('分页设置')"
              class="publish-btn"
              type="success"
              :icon="IconPublish"
              circle
            />
          </el-tooltip>
        <el-tooltip :content="$t('settings.resetTitle')" placement="bottom">
          <el-button
            @click="resetSection('分页设置')"
            class="reset-btn"
            type="warning"
            :icon="RefreshLeft"
            circle
          />
        </el-tooltip>
      </div>
      <div class="card-item">
        <div class="card-item2">
          <div class="card-subtitle">{{ $t("settings.showPagination") }}</div>
          <el-switch
            @change="saveLocalStorage('分页设置', $t('settings.showPagination'))"
            v-model="globalVars.setting.pagination.showPagination"
          />
        </div>
        <div class="card-item2">
          <div class="card-subtitle">{{ $t("settings.hideSinglePage") }}</div>
          <el-switch
            @change="saveLocalStorage('分页设置', $t('settings.hideSinglePage'))"
            v-model="globalVars.setting.pagination.hideSinglePage"
          />
        </div>
      </div>
      <div class="card-subtitle">{{ $t("settings.paginationSize") }}</div>
      <div class="pagination-size-row">
        <el-slider
          v-model="globalVars.setting.pagination.paginationSize"
          @change="saveLocalStorage('分页设置', $t('settings.paginationSize'))"
          :min="50"
          :max="500"
          :step="10"
          class="pagination-size-slider"
        />
        <el-input-number
          v-model="globalVars.setting.pagination.paginationSize"
          @change="saveLocalStorage('分页设置', $t('settings.paginationSize'))"
          :min="50"
          :max="500"
          :step="10"
          controls-position="right"
          class="pagination-size-input"
        />
      </div>
    </div>
    <!-- 站点设置（管理员写服务端，游客仅本地浏览器） -->
    <div class="card" v-if="cardKey === 'site'">
      <div class="card-title">
        <span class="icon-bg bg-site"><img src="/data/img/site.png" /></span>
        <div>{{ $t("settings.site") }}</div>
        <el-button
          v-if="data.systemButton"
          @click="handleCancel('系统设置')"
          class="cancel-btn"
          type="info"
          :icon="Close"
          circle
        />
        <el-button
          v-if="data.systemButton"
          @click="saveFile('系统设置')"
          class="save-btn"
          type="success"
          :icon="Check"
          circle
        />
      </div>
      <div class="card-subtitle">{{ $t("settings.language") }}</div>
      <el-select
        @change="handleLang"
        v-model="globalVars.setting.site.language"
        popper-class="setting-dropdown"
      >
        <el-option :label="$t('settings.zh-CN')" value="zh-CN" />
        <el-option :label="$t('settings.en-US')" value="en-US" />
      </el-select>
      <div class="card-subtitle">{{ $t("settings.urlPrefix") }}</div>
      <el-input
        @input="showButton('系统设置')"
        v-model="globalVars.setting.site.urlPrefix"
        :placeholder="$t('settings.placeholder.urlPrefix')"
      />
      <div class="card-subtitle">{{ $t("settings.customCss") }}</div>
      <el-input
        @input="showButton('系统设置')"
        v-model="globalVars.setting.site.customCss"
        type="textarea"
        resize="none"
        :rows="3"
        placeholder=".home-page {
  background-color: white;
}"
      />
    </div>
    <!-- 文字内容（仅管理员） -->
    <div class="card" v-if="cardKey === 'text' && props.isAdmin">
      <div class="card-title">
        <span class="icon-bg bg-font"><img src="/data/img/font.png" /></span>
        <div>{{ $t("settings.text") }}</div>
        <el-button
          v-if="data.fontButton"
          @click="handleCancel('文字内容')"
          class="cancel-btn"
          type="info"
          :icon="Close"
          circle
        />
        <el-button
          v-if="data.fontButton"
          @click="saveFile('文字内容')"
          class="save-btn"
          type="success"
          :icon="Check"
          circle
        />
      </div>
      <div class="card-subtitle">{{ $t("settings.websiteName") }}</div>
      <el-input
        @input="showButton('文字内容')"
        v-model="globalVars.setting.text.websiteName"
        :placeholder="$t('settings.placeholder.websiteName')"
      />
      <div class="card-subtitle">{{ $t("settings.features") }}</div>
      <el-input
        @input="showButton('文字内容')"
        v-model="globalVars.setting.text.features"
        :placeholder="$t('settings.placeholder.features')"
      />
      <div class="card-subtitle">{{ $t("settings.desc1") }}</div>
      <el-input
        @input="showButton('文字内容')"
        v-model="globalVars.setting.text.desc1"
        :placeholder="$t('settings.placeholder.desc1')"
      />
      <div class="card-subtitle">{{ $t("settings.desc2") }}</div>
      <el-input
        @input="showButton('文字内容')"
        v-model="globalVars.setting.text.desc2"
        :placeholder="$t('settings.placeholder.desc2')"
      />
    </div>
    <!-- 账号安全（仅管理员） -->
    <div class="card" v-if="cardKey === 'security' && props.isAdmin">
      <div class="card-title">
        <span class="icon-bg bg-security"><img src="/data/img/security.png" /></span>
        <div>{{ $t("settings.security") }}</div>
        <el-button
          v-if="data.securityButton"
          @click="handleCancel('账号安全')"
          class="cancel-btn"
          type="info"
          :icon="Close"
          circle
        />
        <el-button
          v-if="data.securityButton"
          @click="saveFile('账号安全')"
          class="save-btn"
          type="success"
          :icon="Check"
          circle
        />
      </div>
      <div class="card-item">
        <div class="card-item2">
          <div class="card-subtitle">{{ $t("settings.tourist") }}</div>
          <el-switch @change="showButton('账号安全')" v-model="data.tourist" />
        </div>
        <div class="card-item2" style="justify-content: center">
          <el-button type="warning" @click="handleLogout">
            {{ $t("settings.logout") }}
          </el-button>
        </div>
      </div>
      <div class="card-subtitle">{{ $t("settings.username") }}</div>
        <el-input
          @input="showButton('账号安全')"
          v-model="data.username"
          :placeholder="$t('settings.placeholder.username')"
        />
      <div class="card-subtitle">{{ $t("settings.password") }}</div>
      <el-input
        @input="showButton('账号安全')"
        v-model="data.password"
        type="password"
        :placeholder="$t('settings.passwordHint')"
        show-password
        autocomplete="new-password"
      />
    </div>
    <!-- 数据管理（仅管理员） -->
    <div class="card" v-if="cardKey === 'data' && props.isAdmin">
      <div class="card-title">
        <span class="icon-bg bg-data"><img :src="'/data/img/data.png'" /></span>
        <div>{{ $t("settings.dataManagement") }}</div>
        <div class="card-title-btns">
          <el-tooltip :content="$t('settings.generateThumbnail')" placement="bottom">
            <span>
              <el-button
                circle
                type="info"
                :loading="data.thumbLoading"
                :icon="Refresh"
                @click="handleGenerateThumb"
              />
            </span>
          </el-tooltip>
          <el-tooltip :content="$t('settings.deleteThumbnail')" placement="bottom">
            <span>
              <el-button
                circle
                type="danger"
                :disabled="data.thumbLoading || dataStats.thumbCacheSize === 0"
                @click="handleDeleteThumb"
              >
                <svg viewBox="0 0 1024 1024" width="14" height="14" style="display:block;">
                  <path d="M426.688 94.144a32 32 0 0 0-32 32v138.688h-288a32 32 0 0 0-32 32v170.688a32 32 0 0 0 32 32h32v353.792a32 32 0 0 0 32 32h682.624a32 32 0 0 0 32-32V499.52h32a32 32 0 0 0 32-32V296.832a32 32 0 0 0-32-32h-288V126.144a32 32 0 0 0-32-32H426.688z m394.624 727.168h-106.624v-97.792a32 32 0 1 0-64 0v97.792H544V723.2a32 32 0 1 0-64 0v98.176H373.312v-97.792a32 32 0 1 0-64 0v97.792H202.688v-320h618.624v320zM458.688 296.832V158.144h106.624v138.688a32 32 0 0 0 32 32h288v106.688H138.688V328.832h288a32 32 0 0 0 32-32z" fill="currentColor"></path>
                </svg>
              </el-button>
            </span>
          </el-tooltip>
        </div>
      </div>
      <!-- 图标分类 -->
      <div class="card-subtitle">{{ $t("settings.chartCategory") }}</div>
      <div v-if="statsLoaded" ref="chartRef" style="width: 100%; height: 200px; margin-top: -10px; margin-bottom: -10px;"></div>
      <div v-else class="chart-placeholder" style="width: 100%; height: 200px; margin-top: -10px; margin-bottom: -10px;">
        <div class="chart-placeholder-ring"></div>
        <div class="chart-placeholder-text">{{ $t("settings.loading") }}</div>
      </div>
      <!-- 数据统计 -->
      <div class="card-subtitle" style="margin-top: 12px; margin-bottom: 8px;">{{ $t("settings.dataStats") }}</div>
      <div class="data-stats-grid">
        <div class="data-stat-cell">
          <span class="data-stat-value">{{ dataStats.totalIconCount }}</span>
          <span class="data-stat-label">{{ $t("settings.iconCount") }}</span>
        </div>
        <div class="data-stat-cell">
          <span class="data-stat-value">{{ formatSize(dataStats.totalIconSize) }}</span>
          <span class="data-stat-label">{{ $t("settings.totalIconSize") }}</span>
        </div>
        <div class="data-stat-cell">
          <span class="data-stat-value">{{ dataStats.thumbCacheCount }}</span>
          <span class="data-stat-label">{{ $t("settings.thumbCacheCount") }}</span>
        </div>
        <div class="data-stat-cell">
          <span class="data-stat-value">{{ formatSize(dataStats.thumbCacheSize) }}</span>
          <span class="data-stat-label">{{ $t("settings.thumbCacheSize") }}</span>
        </div>
      </div>
    </div>
      </template>
    </div>
  </div>
</template>
<script setup>
import { Check, Close, Refresh, RefreshLeft, Upload } from "@element-plus/icons-vue";
  import IconPublish from "~/components/IconPublish.vue";
import { computed, onMounted, onBeforeUnmount, onActivated, onDeactivated, reactive, ref, watch, nextTick } from "vue";
import { ElNotification } from "element-plus";
import { init, use } from "echarts/core";
import { PieChart } from "echarts/charts";
import { TooltipComponent, LegendComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
use([CanvasRenderer, PieChart, TooltipComponent, LegendComponent]);
import api from "~/utils/api.js";

const { locale, t } = useI18n();
const globalVars = inject("globalVars");
const props = defineProps({
  isAdmin: { type: Boolean, default: false },
});

// ===== 瀑布流：固定列数轮询分配（与 about.vue 一致，无高度计算、无重排） =====

// 所有卡片 key：游客可见前 5 张，管理员额外可见后 4 张
const ALL_CARD_KEYS = [
  "appearance",
  "wallpaper",
  "icon",
  "search",
  "pagination",
  "site",
  "text",
  "security",
  "data",
];

// 当前角色可见的卡片 key 列表
// 游客：前 5 张本地卡片 + 站点设置（site，本地存储）；管理员：全部
const cardKeys = computed(() =>
  props.isAdmin
    ? ALL_CARD_KEYS
    : [...ALL_CARD_KEYS.slice(0, 5), "site"],
);

// 使用 useCookie 持久化列数（SSR 可读，刷新后 SSR 直接渲染正确列数，不重排）
const colCountCookie = useCookie("myicon_setting_cols", { default: () => 3 });

// 根据屏幕宽度计算列数
function getColumnCount() {
  if (import.meta.client) {
    const width = window.innerWidth;
    if (width < 768) return 1;
    if (width < 1200) return 2;
  }
  return 3;
}

// 按指定列数轮询分配卡片
function distributeCards(count) {
  const cols = Array.from({ length: count }, () => []);
  cardKeys.value.forEach((key, i) => {
    cols[i % count].push(key);
  });
  return cols;
}

// SSR 阶段用 cookie 值渲染，客户端挂载后仅在列数不一致时才重新分配
const columns = ref(distributeCards(colCountCookie.value));

onMounted(() => {
  const count = getColumnCount();
  if (count !== colCountCookie.value) {
    columns.value = distributeCards(count);
    colCountCookie.value = count;
  }
  window.addEventListener("resize", handleMasonryResize);
});

function handleMasonryResize() {
  const count = getColumnCount();
  if (count !== colCountCookie.value) {
    columns.value = distributeCards(count);
    colCountCookie.value = count;
  }
}

// 角色变化（游客→管理员）时重新分配卡片，确保管理卡片出现
watch(
  () => props.isAdmin,
  () => {
    columns.value = distributeCards(getColumnCount());
  },
);

// 瀑布流列重排时，图表旧 DOM 会被销毁重建，需释放旧实例并在 DOM 更新后重渲染
watch(
  columns,
  () => {
    if (chartInstance) {
      window.removeEventListener("resize", handleChartResize);
      chartInstance.dispose();
      chartInstance = null;
    }
    if (statsLoaded.value) {
      nextTick(() => renderChart());
    }
  },
);

// 各分区「本页已修改」标志：修改后显示发布按钮，发布后隐藏，刷新后自动重置
const dirtySections = reactive({
  appearance: false,
  wallpaper: false,
  icon: false,
  search: false,
  pagination: false,
});

// 标记某分区已被修改（显示发布按钮）
function markDirty(key) {
  dirtySections[key] = true;
}

// 各分区出厂默认值（与 app.vue 中 globalVars.setting 初始值一致）
const DEFAULT_SETTINGS = {
  appearance: {
    isDark: false,
    bgBlur: 10,
    themeColor: {
      primary: "rgba(64, 64, 32, 0.3)",
      accent: "rgb(192, 192, 192)",
      text: "#333333",
      card: "#fafbf6",
      cardTitle: "#333333",
      cardDesc: "#666666",
    },
  },
  wallpaper: {
    bgType: "local",
    localPath: "/data/wallpaper/bg6.jpg",
    networkUrl: "https://wallpaper.ospyo.com/api/v2/anime",
    customPath: "",
    bgColor: "#606266",
    mirrorDisplay: true,
  },
  icon: {
    iconSize: 64,
    borderRadius: 12,
    iconSpacing: 12,
    showIconName: true,
    showBorder: false,
    backgroundColor: "#f5f5f5",
    iconNameColor: "#333",
    iconCardTextColor: "#333",
    iconCardBgColor: "#fafbf6",
  },
  search: {
    showSearch: true,
    realSearch: true,
    sortBy: "name",
    sortOrder: "asc",
  },
  pagination: {
    showPagination: true,
    hideSinglePage: true,
    paginationSize: 100,
  },
};

const RESET_SECTION_KEY = {
  "外观设置": "appearance",
  "壁纸设置": "wallpaper",
  "图标设置": "icon",
  "搜索设置": "search",
  "分页设置": "pagination",
};

const sectionNames = {
  "外观设置": () => t("settings.appearance"),
  "壁纸设置": () => t("settings.wallpaper"),
  "图标设置": () => t("settings.icon"),
  "搜索设置": () => t("settings.search"),
  "分页设置": () => t("settings.pagination"),
  "系统设置": () => t("settings.site"),
};

const FIELD_NAMES = {
  websiteName: () => t("settings.websiteName"),
  features: () => t("settings.features"),
  desc1: () => t("settings.desc1"),
  desc2: () => t("settings.desc2"),
  language: () => t("settings.language"),
  urlPrefix: () => t("settings.urlPrefix"),
  customCss: () => t("settings.customCss"),
  tourist: () => t("settings.tourist"),
  username: () => t("settings.username"),
  password: () => t("settings.password"),
};
const wallpaperOptions = computed(() => {
  if (!globalVars.data.wallpaper) return [];
  return globalVars.data.wallpaper
    .filter((file) => !file.name.startsWith("custom_uploaded"))
    .map((file) => ({
      value: `/data/wallpaper/${file.name}${file.ext}`,
      label: `${file.name}${file.ext}`,
    }));
});

// 上传壁纸到固定文件名 custom_uploaded
async function handleWallpaperUpload(file) {
  try {
    const ext = file.name.includes(".") ? file.name.split(".").pop() : "png";
    const fileName = `custom_uploaded.${ext}`;
    const uploadPath = `public/data/wallpaper/${fileName}`;
    await api.uploadFile(uploadPath, file);
    // 刷新壁纸列表
    const folder = await api.readDir("public/data/wallpaper");
    globalVars.data.wallpaper = folder;
    // 自动选中
    globalVars.setting.wallpaper.customPath = `/data/wallpaper/${fileName}`;
    globalVars.setting.wallpaper.bgType = "custom";
    saveLocalStorage("壁纸设置", "自定义壁纸");
    // 实时更新背景 CSS 变量，加时间戳防缓存
    const ts = Date.now();
    const bgSrc = `/data/wallpaper/${fileName}?t=${ts}`;
    document.documentElement.style.setProperty("--init-bg-image", "url(" + JSON.stringify(bgSrc) + ")");
    document.documentElement.setAttribute("data-bg-src", bgSrc);
  } catch (err) {
    ElNotification({
      title: "壁纸设置",
      message: "上传失败: " + (err.message || "未知错误"),
      type: "error",
      duration: 2000,
    });
  }
  return false;
}
const data = reactive({
  fontButton: false,
  securityButton: false,
  systemButton: false,
  tourist: false,
  username: "",
  password: "",
  thumbLoading: false,
});

// ==================== 数据管理 ====================
const chartRef = ref(null);
const statsLoaded = ref(false); // 统计数据是否已加载
let chartInstance = null;

function handleChartResize() {
  chartInstance?.resize();
}

function ensureChartInstance() {
  // 图表容器在瀑布流 v-for 内，模板 ref 会收集为数组，取首个元素
  const dom = Array.isArray(chartRef.value) ? chartRef.value[0] : chartRef.value;
  if (!dom) return null;
  if (!chartInstance) {
    chartInstance = init(dom);
    window.addEventListener("resize", handleChartResize);
  }
  return chartInstance;
}

const dataStats = reactive({
  totalIconCount: 0,
  totalIconSize: 0,
  thumbCacheSize: 0,
  thumbCacheCount: 0,
  categories: [],
});

// 字节数格式化
function formatSize(bytes) {
  if (!bytes && bytes !== 0) return "-";
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  if (bytes < 1024 * 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + " MB";
  return (bytes / 1024 / 1024 / 1024).toFixed(2) + " GB";
}

// 加载统计数据并渲染图表
async function loadDataStats() {
  try {
    const res = await $fetch("/api/data-stats");
    Object.assign(dataStats, res);
    statsLoaded.value = true;
    nextTick(() => renderChart());
  } catch (e) {
    console.error("加载数据统计失败", e);
  }
}

// 渲染分类饼图（文字色跟随主题变量）
function renderChart() {
  const instance = ensureChartInstance();
  if (!instance) return;
  instance.clear();
  instance.setOption({
    tooltip: {
      trigger: "item",
      formatter: "{b}: {c} ({d}%)",
    },
    legend: {
      orient: 'vertical',
      left: '60%',
      top: 'middle',
    },
    series: [
      {
        type: "pie",
        radius: ["38%", "65%"],
        center: ["40%", "50%"],
        avoidLabelOverlap: false,
        padAngle: 5,
        itemStyle: { borderRadius: 10, borderColor: "transparent", borderWidth: 2 },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 18,
            fontWeight: 'bold'
          }
        },
        labelLine: { show: false },
        data: dataStats.categories.map((c) => ({ name: c.name, value: c.count })),
      },
    ],
  });
}

// ==================== 缩略图生成（后台任务 + 轮询进度） ====================
let progressTimer = null;
const genBaseCount = ref(0); // 开始生成时的缓存数量基值

// 生成缩略图缓存（后台任务，立即返回）
async function handleGenerateThumb() {
  if (data.thumbLoading) return;
  data.thumbLoading = true;
  try {
    await $fetch("/api/data-stats", {
      method: "POST",
      headers: api.getHeaders(),
      body: { action: "generate" },
    });
    genBaseCount.value = dataStats.thumbCacheCount;
    startProgressPolling();
  } catch (e) {
    data.thumbLoading = false;
    ElNotification({
      title: t("settings.dataManagement"),
      message: e.message || "未知错误",
      type: "error",
      duration: 2000,
    });
  }
}

// 每秒轮询一次生成进度，实时更新「缓存数量」
function startProgressPolling() {
  stopProgressPolling();
  pollProgress();
  progressTimer = setInterval(pollProgress, 1000);
}

function stopProgressPolling() {
  if (progressTimer) {
    clearInterval(progressTimer);
    progressTimer = null;
  }
}

async function pollProgress() {
  try {
    const p = await $fetch("/api/data-stats", {
      method: "POST",
      headers: api.getHeaders(),
      body: { action: "progress" },
    });
    // 实时更新：基值 + 本次新生成数
    dataStats.thumbCacheCount = genBaseCount.value + p.created;
    if (!p.running) {
      stopProgressPolling();
      data.thumbLoading = false;
      if (p.result) {
        ElNotification({
          title: t("settings.generateThumbSuccess"),
          message: t("settings.generateThumbMsg", { n: p.result.generated, m: p.result.failed }),
          type: "success",
          duration: 2000,
        });
      }
      await loadDataStats(); // 任务结束，对齐真实统计
    }
  } catch (e) {
    stopProgressPolling();
    data.thumbLoading = false;
  }
}

// 页面刷新后恢复进行中的生成任务
async function checkRunningTask() {
  try {
    const p = await $fetch("/api/data-stats", {
      method: "POST",
      headers: api.getHeaders(),
      body: { action: "progress" },
    });
    if (p.running) {
      genBaseCount.value = Math.max(0, dataStats.thumbCacheCount - p.created);
      data.thumbLoading = true;
      startProgressPolling();
    }
  } catch (e) {
    // 忽略：进度查询失败不影响页面
  }
}

// 删除缩略图缓存
async function handleDeleteThumb() {
  try {
    await $fetch("/api/data-stats", {
      method: "POST",
      headers: api.getHeaders(),
      body: { action: "delete" },
    });
    ElNotification({
      title: t("settings.deleteThumbnail"),
      message: t("settings.deleteThumbSuccess"),
      type: "success",
      duration: 1500,
    });
    await loadDataStats();
  } catch (e) {
    ElNotification({
      title: t("settings.dataManagement"),
      message: e.message || "未知错误",
      type: "error",
      duration: 2000,
    });
  }
}

// 深浅模式切换时重绘图表（文字色跟随）
watch(
  () => globalVars.setting.appearance.isDark,
  () => nextTick(() => renderChart()),
);

onBeforeUnmount(() => {
  window.removeEventListener("resize", handleChartResize);
  window.removeEventListener("resize", handleMasonryResize);
  chartInstance?.dispose();
  chartInstance = null;
  stopProgressPolling(); // 清理生成进度轮询定时器
});

onDeactivated(() => {
  window.removeEventListener("resize", handleChartResize);
  window.removeEventListener("resize", handleMasonryResize);
  chartInstance?.dispose();
  chartInstance = null;
  stopProgressPolling(); // 清理生成进度轮询定时器
});

onActivated(() => {
  // 重新注册 resize 监听
  window.addEventListener("resize", handleChartResize);
  window.addEventListener("resize", handleMasonryResize);
  // 重新渲染图表
  nextTick(() => renderChart());
});

// 显示按钮
function showButton(val) {
  if (val == "文字内容") {
    data.fontButton = true;
  } else if (val == "账号安全") {
    data.securityButton = true;
  } else if (val == "系统设置") {
    data.systemButton = true;
  }
}

// 取消还原
async function handleCancel(val) {
  if (val == "系统设置" && !props.isAdmin) {
    // 游客：站点设置仅本地，取消从 localStorage 还原为已保存值
    const raw = localStorage.getItem("user-settings");
    const savedSite = raw ? (JSON.parse(raw).site || {}) : {};
    globalVars.setting.site = {
      language: savedSite.language || "zh-CN",
      urlPrefix: savedSite.urlPrefix || "",
      customCss: savedSite.customCss || "",
    };
    data.systemButton = false;
    return;
  }
  let setting = await api.readConfig("public/data/setting.json");
  if (val == "文字内容") {
    globalVars.setting.text = setting.text;
    data.fontButton = false;
  } else if (val == "账号安全") {
    try {
      const authConfig = await api.getAuthConfig();
      data.tourist = authConfig.tourist;
      if (authConfig.username) {
        data.username = authConfig.username;
      }
      data.password = "";
    } catch (err) {
      ElNotification({
      title: t("settings.errorAuthRead"),
      message: "",
      type: "error",
      duration: 2000,
    });
    }
    data.securityButton = false;
  } else if (val == "系统设置") {
    globalVars.setting.site = setting.site || { language: "zh-CN", urlPrefix: "", customCss: "" };
    data.systemButton = false;
  }
}

// 保存设置
async function saveFile(val) {
  let setting = await api.readConfig("public/data/setting.json");
  const changedFields = [];
  if (val == "文字内容") {
    const oldText = setting.text || {};
    const newText = globalVars.setting.text;
    for (const key of ["websiteName", "features", "desc1", "desc2"]) {
      if (oldText[key] !== newText[key]) changedFields.push(FIELD_NAMES[key]());
    }
    setting.text = newText;
    data.fontButton = false;
  } else if (val == "账号安全") {
    data.securityButton = false;
    // 保存游客模式配置
    try {
      const authConfig = await api.getAuthConfig();
      if (authConfig.tourist !== data.tourist) changedFields.push(FIELD_NAMES.tourist());
      if (authConfig.username !== data.username) changedFields.push(FIELD_NAMES.username());
      if (data.password) changedFields.push(FIELD_NAMES.password());
      await api.saveAuthConfig({
        tourist: data.tourist,
        username: data.username,
        ...(data.password ? { password: data.password } : {}),
      });
      // 保存成功后清空密码框，避免重复提交
      data.password = "";
    } catch (err) {
      ElNotification({
      title: t("settings.errorAuthSave"),
      message: "",
      type: "error",
      duration: 2000,
    });
    }
  } else if (val == "系统设置") {
    if (props.isAdmin) {
      const oldSite = setting.site || {};
      const newSite = globalVars.setting.site;
      for (const key of ["language", "urlPrefix", "customCss"]) {
        if (oldSite[key] !== newSite[key]) changedFields.push(FIELD_NAMES[key]());
      }
      setting.site = newSite;
      // 管理员也同步本地，保证刷新后本地值不覆盖服务端新值（不弹通知，saveFile 后面会统一提示）
      syncSiteToLocalStorage();
      data.systemButton = false;
    } else {
      // 游客：仅存本地浏览器，不写服务端
      saveLocalStorage("系统设置");
      data.systemButton = false;
      return;
    }
  }
  let path = "public/data/setting.json";
  try {
    await api.writeConfig(path, setting);
  } catch (err) {
    ElNotification({
      title: t("settings.errorConfigSave"),
      message: "",
      type: "error",
      duration: 2000,
    });
    return;
  }
  const names =
    changedFields.length > 0
      ? changedFields.join("、")
      : sectionNames[val]
        ? sectionNames[val]()
        : val;
  ElNotification({
    title: sectionNames[val] ? sectionNames[val]() : val,
    message: `「${names}」，${t("settings.saved")}`,
    type: "success",
    duration: 1500,
  });
}

// 页面挂载时读取数据；管理员额外读取认证配置与恢复后台任务
onMounted(async () => {
  if (props.isAdmin) {
    // 管理员：认证配置 + 数据统计 + 任务恢复并行
    const authPromise = api.getAuthConfig().then((authConfig) => {
      data.tourist = authConfig.tourist;
      if (authConfig.username) {
        data.username = authConfig.username;
      }
    }).catch((err) => {
      console.error("读取认证配置失败", err);
    });
    await Promise.all([authPromise, loadDataStats(), checkRunningTask()]);
  } else {
    // 游客：仅加载数据统计（只读展示）
    await loadDataStats();
  }
});

// 重置分区设置
function resetSection(val) {
  const name = sectionNames[val] ? sectionNames[val]() : val;
  const key = RESET_SECTION_KEY[val];
  // 仅即时保存（localStorage）分区支持重置
  if (!key) return;
  globalVars.setting[key] = JSON.parse(JSON.stringify(DEFAULT_SETTINGS[key]));
  // 「图标配色」字段在 icon 分区，重置外观设置时一并重置
  if (key === "appearance") {
    globalVars.setting.icon.iconCardTextColor = DEFAULT_SETTINGS.icon.iconCardTextColor;
    globalVars.setting.icon.iconCardBgColor = DEFAULT_SETTINGS.icon.iconCardBgColor;
  }
  saveLocalStorage(val, name, true);
}

// 将当前分区设置写入服务端 setting.json，作为全站默认（仅管理员手动触发）
async function publishSection(val) {
  const key = RESET_SECTION_KEY[val];
  if (!key) return;
  try {
    // 基于现有配置合并，避免覆盖 text/site 等服务端字段
    const merge = (await api.readConfig("public/data/setting.json")) || {};
    if (val == "外观设置") {
      merge.appearance = globalVars.setting.appearance;
      merge.icon = globalVars.setting.icon; // 外观里的图标配色一并发布
    } else {
      merge[key] = globalVars.setting[key];
    }
    await api.writeConfig("public/data/setting.json", merge);
    // 发布成功后清除脏标记，按钮隐藏
    dirtySections[key] = false;
    ElNotification({
      title: sectionNames[val] ? sectionNames[val]() : val,
      message: t("settings.publishSuccess"),
      type: "success",
      duration: 1500,
    });
  } catch (err) {
    ElNotification({
      title: t("settings.errorConfigSave"),
      message: "",
      type: "error",
      duration: 2000,
    });
  }
}

// 将站点设置同步到 localStorage（不弹通知、不标记脏；管理员保存服务端时调用，保证刷新后不覆盖）
function syncSiteToLocalStorage() {
  const raw = localStorage.getItem("user-settings");
  const setting = raw ? JSON.parse(raw) : {};
  setting.site = {
    language: globalVars.setting.site.language,
    urlPrefix: globalVars.setting.site.urlPrefix || "",
    customCss: globalVars.setting.site.customCss || "",
  };
  localStorage.setItem("user-settings", JSON.stringify(setting));
}

// 保存 localStorage（仅当前浏览器，不再自动同步服务端）
function saveLocalStorage(val, item, isReset) {
  const raw = localStorage.getItem("user-settings");
  // localStorage 无数据或解析失败时从空对象开始，只写当前分区，避免把服务端配置（text/site）带进 localStorage
  let setting = raw ? JSON.parse(raw) : {};
  if (val == "外观设置") {
    setting.appearance = globalVars.setting.appearance;
    // 图标配色字段存在 icon 分区，一并保存
    setting.icon = {
      ...(setting.icon || {}),
      iconCardTextColor: globalVars.setting.icon.iconCardTextColor,
      iconCardBgColor: globalVars.setting.icon.iconCardBgColor,
    };
  } else if (val == "壁纸设置") {
    setting.wallpaper = globalVars.setting.wallpaper;
  } else if (val == "图标设置") {
    setting.icon = globalVars.setting.icon;
  } else if (val == "搜索设置") {
    setting.search = globalVars.setting.search;
  } else if (val == "分页设置") {
    setting.pagination = globalVars.setting.pagination;
  } else if (val == "系统设置") {
    // 站点设置（本站点击保存后）：管理员写服务端经由 saveFile，这里统一持久化到本地
    // urlPrefix/customCss/language 游客也可本地修改，各看各的
    setting.site = {
      language: globalVars.setting.site.language,
      urlPrefix: globalVars.setting.site.urlPrefix || "",
      customCss: globalVars.setting.site.customCss || "",
    };
  }
  localStorage.setItem("user-settings", JSON.stringify(setting));
  // 修改则标记脏（显示发布按钮）；重置则清除标记
  const dirtyKey = RESET_SECTION_KEY[val];
  if (dirtyKey) {
    dirtySections[dirtyKey] = !isReset;
  }
  if (isReset) {
    ElNotification({
      title: sectionNames[val] ? sectionNames[val]() : val,
      message: t("settings.resetDone"),
      type: "warning",
      duration: 1500,
    });
    return;
  }
  ElNotification({
    title: sectionNames[val] ? sectionNames[val]() : val,
    message: `「${item || (sectionNames[val] ? sectionNames[val]() : val)}」，${t("settings.modified")}`,
    type: "success",
    duration: 1500,
  });
}

// 设置语言
function handleLang(val) {
  locale.value = val;
  // 同步持久化到 cookie，SSR 阶段即可读取正确语言，避免刷新时先显示中文再切英文
  const cookie = useCookie("myicon-locale", {
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  cookie.value = val;
  saveLocalStorage("系统设置", t("settings.language"));
}

// 退出登录
async function handleLogout() {
  api.clearToken();
  ElNotification({
    title: t("settings.logoutSuccess"),
    message: "",
    type: "success",
    duration: 1500,
  });
  // 跳转到登录页
  const router = useRouter();
  router.replace("/login");
}
</script>

<style scoped>
.setting-page {
  padding: 10px;
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

/* 瀑布流：每列独立，卡片高度不同 */
.masonry-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

/* 输入框/下拉框圆角调圆 */
:deep(.el-input__wrapper) {
  border-radius: 10px !important;
}

:deep(.el-input--small .el-input__wrapper) {
  border-radius: 10px !important;
}

/* el-input-number (is-controls-right 模式) 统一 10px 圆角 */
:deep(.el-input-number.is-controls-right .el-input__wrapper) {
  border-radius: 10px !important;
}

:deep(.el-input-number.is-controls-right .el-input-number__increase) {
  border-radius: 0 10px 0 0 !important;
}

:deep(.el-input-number.is-controls-right .el-input-number__decrease) {
  border-radius: 0 0 10px 0 !important;
}

/* 颜色选择器弹窗整体统一样式（外层 popper + 内层可见面板） */
:global(.el-color-picker__panel),
:global(.el-color-picker-panel) {
  border-radius: 10px !important;
}
:global(.el-color-picker__panel .el-input--small .el-input__wrapper) {
  border-radius: 10px !important;
}

:deep(.el-select__wrapper) {
  border-radius: 10px;
}

:deep(.el-textarea__inner) {
  border-radius: 10px;
}

/* 下拉面板圆角（teleport 到 body，需用 :global 穿透） */
:global(.setting-dropdown) {
  border-radius: 10px !important;
  overflow: hidden;
}

/* 下拉选项：左右留间距 + 圆角，选中/hover 圆角背景而非矩形 */
:global(.setting-dropdown .el-select-dropdown__list) {
  padding: 6px !important;
}

:global(.setting-dropdown .el-select-dropdown__item) {
  border-radius: 10px !important;
  margin-bottom: 2px !important;
  padding: 8px 12px !important;
  line-height: 1.4;
  transition: background-color 0.2s ease;
}

:global(.setting-dropdown .el-select-dropdown__item:hover),
:global(.setting-dropdown .el-select-dropdown__item.is-hovering),
:global(.setting-dropdown .el-select-dropdown__item.is-selected) {
  background-color: var(--el-fill-color-light) !important;
}

.card {
  background-color: var(--myicon-card);
  border-radius: 20px;
  padding: 15px;
}

.card-title {
  position: relative;
  display: flex;
  align-items: center;
  font-size: 16px;
  font-weight: bold;
  color: var(--myicon-card-title);
  margin-bottom: 10px;
}

.card-title img {
  width: 20px;
  height: 20px;
  margin-right: 5px;
}

.card-title-btns {
  position: absolute;
  top: 0;
  right: 0;
  display: flex;
  gap: 10px;
}

.card-title-btns .el-button {
  width: 20px;
  height: 20px;
  --el-button-size: 20px;
  margin-left: 0 !important;
}

/* 设置页卡片标题图标：彩色圆底（外层 span）+ 白色图标（img 局部 filter，避免把底色也洗白） */
.card-title .icon-bg {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  border-radius: 50%;
  box-sizing: content-box;
  margin-right: 8px;
}
.card-title .icon-bg img {
  width: 20px;
  height: 20px;
  margin-right: 0;
  filter: brightness(0) invert(1);
}
.card-title .icon-bg.bg-appearance { background: #ff6b35; }
.card-title .icon-bg.bg-wallpaper  { background: #9b59b6; }
.card-title .icon-bg.bg-icon       { background: #00897b; }
.card-title .icon-bg.bg-search     { background: #00acc1; }
.card-title .icon-bg.bg-pagination { background: #fb8c00; }
.card-title .icon-bg.bg-site       { background: #546e7a; }
.card-title .icon-bg.bg-font       { background: #d81b60; }
.card-title .icon-bg.bg-security   { background: #c62828; }
.card-title .icon-bg.bg-data       { background: #3949ab; }

/* 数据管理：统计卡片网格 */
.data-stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 12px;
}

/* 图表占位（SSR 直出）— 灰环 + 文字，位置对齐真实饼图 */
.chart-placeholder {
  position: relative;
}
.chart-placeholder-ring {
  position: absolute;
  left: 40%;
  top: 50%;
  width: 130px;
  height: 130px;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: rgba(128, 128, 128, 0.18);
  -webkit-mask: radial-gradient(closest-side, transparent 57%, #000 58%);
  mask: radial-gradient(closest-side, transparent 57%, #000 58%);
}
.chart-placeholder-text {
  position: absolute;
  left: 60%;
  top: 50%;
  transform: translateY(-50%);
  font-size: 13px;
  color: var(--myicon-card-desc);
}

.data-stat-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10px 8px;
  border-radius: 10px;
  background: rgba(128, 128, 128, 0.06);
  gap: 2px;
}

.data-stat-cell .data-stat-value {
  font-size: 16px;
  font-weight: 700;
  color: var(--myicon-card-title);
}

.data-stat-cell .data-stat-label {
  font-size: 12px;
  color: var(--myicon-card-desc);
}

/* 数据管理：操作按钮行 */
.card-title .cancel-btn {
  position: absolute;
  top: 0;
  right: 30px;
  width: 20px;
  height: 20px;
}

.card-title .save-btn {
  position: absolute;
  top: 0;
  right: 0;
  width: 20px;
  height: 20px;
}

.card-title .reset-btn {
  position: absolute;
  top: 0;
  right: 0;
  width: 20px;
  height: 20px;
  --el-button-bg-color: rgb(250, 236, 216);
  --el-button-border-color: rgb(250, 236, 216);
  --el-button-hover-bg-color: rgb(235, 220, 198);
  --el-button-hover-border-color: rgb(235, 220, 198);
  --el-button-active-bg-color: rgb(220, 205, 183);
  --el-button-active-border-color: rgb(220, 205, 183);
  --el-button-text-color: #fff;
  --el-button-hover-text-color: #fff;
  --el-button-active-text-color: #fff;
}

.card-title .publish-btn {
  position: absolute;
  top: 0;
  right: 30px;
  width: 20px;
  height: 20px;
}

.card-subtitle {
  font-size: 13px;
  font-weight: bold;
  color: var(--myicon-card-title);
  margin-top: 10px;
  margin-bottom: 5px;
}

.card-item {
  display: flex;
  gap: 10px;
}

.card-picker {
  display: flex;
  gap: 10px;
}

.card-item2 {
  display: flex;
  flex-direction: column;
  width: 50%;
}

.card-item2 .el-button {
  width: fit-content;
}

.wallpaper-select-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.card-item2 .el-slider {
  width: 80%;
}

.card-item2 .el-button:hover {
  background-color: var(--myicon-accent) !important;
  border-color: var(--myicon-accent) !important;
  color: #fff !important;
}

.pagination-size-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pagination-size-slider {
  flex: 1;
}

.pagination-size-input {
  width: 100px;
}

/* 上传按钮圆角统一 */
.card-item2 .el-button {
  border-radius: 10px;
}
</style>
