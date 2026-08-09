<template>
  <div class="index-page">
    <div class="page-bg1"></div>
    <div class="page-bg2" v-if="globalVars.setting.wallpaper.mirrorDisplay"></div>
    <div class="page-scroll-wrap" style="position: relative">
      <div class="page-header">
        <!-- 顶部导航栏 -->
        <div class="header-item">
          <div class="header-logo">
            <img src="/data/img/logo2.png" />
            <div>{{ globalVars.setting.text.websiteName }}</div>
          </div>
          <!-- 分段导航 -->
          <el-segmented
            v-model="data.menu_selected"
            :options="data.menu_options"
            @change="handleMenuChange"
            :class="{
              'with-login': userRole !== 'admin',
              'page-not-ready': !pageReady,
            }"
          >
            <template #default="{ item }">
              <span>{{ item.label }}</span>
            </template>
          </el-segmented>
          <div class="header-actions">
            <!-- 深浅模式 -->
            <el-switch
              v-model="globalVars.setting.appearance.isDark"
              @change="handleDarkChange"
              :active-action-icon="Moon"
              :inactive-action-icon="Sunny"
            />
          </div>
        </div>
        <!-- 文字介绍 -->
        <div class="header-item2">
          <div class="header-txt1">{{ globalVars.setting.text.features }}</div>
          <div class="header-txt2">{{ globalVars.setting.text.desc1 }}</div>
          <div class="header-txt3">{{ globalVars.setting.text.desc2 }}</div>
        </div>
        <!-- 搜索框 -->
        <div class="search-box" v-if="globalVars.setting.search.showSearch" :class="{ 'page-not-ready': !pageReady }">
          <el-input v-model="data.search_input" @input="handleSearchInput">
            <template #prepend>
              <el-select
                v-model="data.sort_selected"
                popper-class="search-box-popper"
                :placeholder="t('index.all')"
              >
                <!-- "全部"选项硬编码，不依赖数据加载；空值即表示"全部" -->
                <el-option key="全部" :value="''" :label="t('index.all')">
                  <div class="select-item">
                    <el-image fit="contain" class="search-icon" src="/data/img/all.png" />
                    <span>{{ t('index.all') }}</span>
                  </div>
                </el-option>
                <!-- 分类选项（依赖数据，异步加载后出现） -->
                <el-option
                  v-for="item in categoryOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                  <div class="select-item">
                    <el-image
                      fit="contain"
                      class="search-icon"
                      :src="'/api/thumb?path=' + encodeURIComponent('icon/' + item.value + '/Cover.png') + '&v=' + iconVersion"
                    >
                      <template #error>
                        <el-image fit="contain" src="/data/img/loss.svg" />
                      </template>
                    </el-image>
                    <span>{{ item.label }}</span>
                    <div class="select-num">{{ item.count }}</div>
                  </div>
                </el-option>
              </el-select>
            </template>
          </el-input>
          <el-button
            class="search-btn"
            @click="handleSearch"
          >
            <img class="search-icon" src="/data/img/search2.png" />
          </el-button>
        </div>
      </div>
      <!-- 主体部分 -->
      <div
        ref="pageContentEl"
        class="page-content"
        :style="{
          backdropFilter:
            'blur(' + globalVars.setting.appearance.bgBlur + 'px)',
        }"
      >
        <KeepAlive>
          <Home
            v-if="data.menu_selected === 'home'"
            v-model:sortSelected="data.sort_selected"
            :searchKeyword="data.search_keyword"
            :isAdmin="userRole === 'admin'"
            :iconVersion="iconVersion"
            @openDialogIcon="openDialogIcon"
            @openDialogFolder="openDialogFolder"
            @previewImage="previewImage"
          />
          <Setting
            v-else-if="data.menu_selected === 'settings'"
            :isAdmin="userRole === 'admin'"
          />
          <About
            v-else-if="data.menu_selected === 'about'"
          />
        </KeepAlive>
      </div>
    </div>

    <!-- 对话框 图标 -->
    <ClientOnly>
      <IconDialog
        v-model="data.dialogIcon"
        :dialog-data="data.dialogIconData"
        :folder-data="folderData"
        :icon-version="iconVersion"
        @saved="refreshData"
      />
    </ClientOnly>

    <!-- 对话框 文件夹 -->
    <ClientOnly>
      <FolderDialog
        v-model="data.dialogFolder"
        :dialog-data="data.dialogFolderData"
        :icon-version="iconVersion"
        @saved="refreshData"
      />
    </ClientOnly>

    <!-- 图片预览 -->
    <ClientOnly>
      <el-image-viewer
        v-if="data.previewVisible"
        :url-list="[data.previewUrl]"
        @close="data.previewVisible = false"
      />
    </ClientOnly>
  </div>
</template>

<script setup>
import { reactive, inject, computed, watch, onMounted, ref, defineAsyncComponent } from "vue";
import { Moon, Sunny } from "@element-plus/icons-vue";
import api from "~/utils/api.js";

// 懒加载所有页面组件
const Home = defineAsyncComponent(() => import("./home.vue"));
const Setting = defineAsyncComponent(() => import("./setting.vue"));
const About = defineAsyncComponent(() => import("./about.vue"));
const IconDialog = defineAsyncComponent(() => import("~/components/IconDialog.vue"));
const FolderDialog = defineAsyncComponent(() => import("~/components/FolderDialog.vue"));

const { t } = useI18n();
const globalVars = inject("globalVars");

// 使用 useCookie 持久化 auth token（SSR 可读，水合一致）
const authToken = useCookie("auth-token", { default: () => null });
const userRole = computed(() => (authToken.value ? "admin" : "tourist"));

// 水合状态：SSR 渲染后 JS 尚未加载完成前为 false，onMounted 后为 true
const pageReady = ref(false);

// 拼接点位置：page-content 顶部边界（相对 index-page），动态测量
const contentTop = ref(390);
const pageContentEl = ref(null);
let _bgObserver = null;

// 测量拼接点：page-bg1 高度 = page-content 顶部边界，拼接页眉与正文
// content 在 .page-scroll-wrap 内滚动，实际顶部位置 = offsetTop - scrollTop
function measureContentTop() {
  if (pageContentEl.value && typeof window !== "undefined") {
    const contentEl = pageContentEl.value;
    const scrollWrap = contentEl.closest(".page-scroll-wrap");
    let top = contentEl.offsetTop;
    if (scrollWrap) top -= scrollWrap.scrollTop;
    contentTop.value = Math.max(top, 0);
  }
}

// 挂载后测量，并监听尺寸/字体变化时重新测量
onMounted(() => {
  pageReady.value = true;
  measureContentTop();
  // 空闲时预取设置/关于页的 chunk（与 defineAsyncComponent 同一 chunk），切换 Tab 瞬间完成
  const idle = typeof requestIdleCallback === "function"
    ? requestIdleCallback
    : (cb) => setTimeout(cb, 2000);
  idle(() => {
    import("./setting.vue");
    import("./about.vue");
  });
  // 监听窗口尺寸 / 页面滚动 / header 高度变化（如语言切换导致文字换行）时重新测量
  window.addEventListener("resize", measureContentTop);
  window.addEventListener("load", measureContentTop);
  // 滚动容器滚动时 content 顶部位置变化，跟随更新
  const scrollWrap = pageContentEl.value?.closest(".page-scroll-wrap");
  if (scrollWrap) scrollWrap.addEventListener("scroll", measureContentTop, { passive: true });
  // header 高度变化（语言切换、搜索框显隐）触发重测
  const headerEl = document.querySelector(".page-header");
  if (headerEl) _bgObserver = new ResizeObserver(() => measureContentTop()).observe(headerEl);
});

const data = reactive({
  search_input: "",
  search_keyword: "",
  // 对话框
  dialogIcon: false,
  dialogIconData: {
    type: "",
    item: null,
    temp: {
      name: "",
      ext: "",
      category: "",
      url: "",
      file: null,
    },
  },
  dialogFolder: false,
  dialogFolderData: {
    type: "",
    item: null,
    temp: {
      name: "",
      url: "",
      file: null,
    },
  },
  previewVisible: false,
  previewUrl: "",
  // 分段导航栏（从 localStorage 恢复上次选择）
  menu_selected: "home",
  menu_options: computed(() => {
    const options = [
      { value: "home", label: t("index.home") },
      { value: "about", label: t("index.about") },
    ];
    // 管理员显示"设置"，游客也显示"设置"（仅本地卡片）+ 登录入口
    if (userRole.value === "admin") {
      options.splice(1, 0, { value: "settings", label: t("index.settings") });
    } else {
      // 游客显示"设置"（本地个性化）+ "登录"入口
      options.splice(1, 0, { value: "settings", label: t("index.settings") });
      options.push({ value: "login", label: t("index.login") });
    }
    return options;
  }),
  // 筛选分类（空字符串 = 全部，SSR 阶段下拉框显示 placeholder"全部"）
  sort_selected: "",
});

// 水合完成标记：JS 加载后立即激活导航
onMounted(() => {
  pageReady.value = true;
  // 空闲时预取设置/关于页的 chunk（与 defineAsyncComponent 同一 chunk），切换 Tab 瞬间完成
  const idle = typeof requestIdleCallback === "function"
    ? requestIdleCallback
    : (cb) => setTimeout(cb, 2000);
  idle(() => {
    import("./setting.vue");
    import("./about.vue");
  });
});

// 使用 useCookie 持久化菜单选中项（SSR 可读，刷新后保持选中状态）
const menuCookie = useCookie("myicon_menu_selected", { default: () => "home" });

// 根据用户角色和 cookie 校正当前选中的菜单项（确保值在 options 中存在）
function correctMenuSelected() {
  const allowed = ["home", "about", "settings", "login"];
  const saved = menuCookie.value;
  data.menu_selected = allowed.includes(saved) ? saved : "home";
}

// 角色变化时重新校正菜单选中
watch(userRole, correctMenuSelected);

// 初始化校正（SSR 阶段即可执行，cookie 包含持久化值）
correctMenuSelected();

// 壁纸路径
const bg_path = computed(() => {
  const wallpaper = globalVars.setting.wallpaper;
  if (wallpaper.bgType === "local") {
    return wallpaper.localPath;
  } else if (wallpaper.bgType === "custom" && wallpaper.customPath) {
    return wallpaper.customPath;
  } else if (wallpaper.bgType === "network") {
    return wallpaper.networkUrl || "https://wallpaper.ospyo.com/api/v2/anime";
  }
  return "";
});

// 壁纸变化时同步到 CSS 变量（用于运行时切换）
watch(bg_path, (path) => {
  if (typeof document !== "undefined") {
    if (path) {
      document.documentElement.style.setProperty("--init-bg-image", "url(" + JSON.stringify(path) + ")");
    } else {
      document.documentElement.style.removeProperty("--init-bg-image");
    }
  }
});

// 镜像显示开关：运行时同步 html.mirror-off class（页面加载时由内联脚本预置，这里负责切换后动态增删）
watch(
  () => globalVars.setting.wallpaper.mirrorDisplay,
  (val) => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("mirror-off", val === false);
    }
  }
);

// 搜索分类选项（仅分类，不包含"全部"——全部已硬编码在模板中）
const categoryOptions = computed(() => {
  return globalVars.data.iconCategories.map((item) => ({
    value: item.name,
    label: item.name,
    count: item.count,
  }));
});

// 文件夹数据（用 SSR 轻量数据，不依赖 iconFiles）
const folderData = computed(() => {
  return globalVars.data.iconCategories.map((item) => item.name);
});

// 导航切换：点击"登录"直接跳转
function handleMenuChange(val) {
  if (val === "login") {
    router.push("/login");
  } else {
    data.menu_selected = val;
    menuCookie.value = val;
  }
}

// 右上角深浅模式切换：保存 appearance 到 localStorage（与设置页格式一致）
function handleDarkChange() {
  if (!process.client) return;
  const raw = localStorage.getItem("user-settings");
  let setting = raw ? JSON.parse(raw) : {};
  setting.appearance = globalVars.setting.appearance;
  localStorage.setItem("user-settings", JSON.stringify(setting));
}

// 首次进入 Home 时加载图标文件列表（懒加载，避免首页加载时做大量 API 请求）
let _iconLoaded = false;
watch(() => data.menu_selected, async (val) => {
  if (val === 'home' && !_iconLoaded && globalVars.data.iconFiles.length === 0) {
    _iconLoaded = true;
    try {
      globalVars.data.iconFiles = await api.readIconFiles();
    } catch (err) {
      console.error("Failed to load icon files:", err);
      _iconLoaded = false; // 请求失败重置标记，允许下次重试
    }
  }
}, { immediate: true });

// 触发搜索
function handleSearch() {
  data.search_keyword = data.search_input;
}

// 搜索(实时)：debounce 200ms，避免每次按键都触发 933 项的全量排序
let _searchDebounceTimer = null;
function handleSearchInput() {
  if (globalVars.setting.search.realSearch) {
    if (_searchDebounceTimer) clearTimeout(_searchDebounceTimer);
    _searchDebounceTimer = setTimeout(() => {
      data.search_keyword = data.search_input;
    }, 200);
  }
}

const router = useRouter();

// 打开对话框 图标
function openDialogIcon({ type, item }) {
  if (type === "add") {
    // 新增图标时，自动继承当前搜索框选择的分类（空 = 全部）
    const selected = data.sort_selected;
    data.dialogIconData = { type, item, initialCategory: selected };
  } else {
    data.dialogIconData = { type, item };
  }
  data.dialogIcon = true;
}

// 打开对话框 文件夹
function openDialogFolder({ type, item }) {
  data.dialogFolderData = { type, item };
  data.dialogFolder = true;
}

// 图标缓存版本号，保存后递增，强制刷新图片缓存
const iconVersion = ref(0);

// 刷新图标文件夹数据（异步，不阻塞调用方）
async function refreshData() {
  iconVersion.value++;
  try {
    const iconFiles = await api.readIconFiles();
    globalVars.data.iconFiles = iconFiles;
    globalVars.data.iconCategories = iconFiles.map((d) => ({
      name: d.name,
      count: d.files.length,
    }));
  } catch (err) {
    console.error("Refresh icon data failed:", err);
  }
}

// 预览图片
function previewImage({ item }) {
  data.previewUrl =
    window.location.origin +
    "/data/icon/" +
    item.category +
    "/" +
    item.name +
    item.ext;
  data.previewVisible = true;
}
</script>

<style scoped>
.index-page {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  background-color: var(--init-bg-color, v-bind("globalVars.setting.wallpaper.bgColor"));
}

/* 滚动容器：flex 子项，自动撑满剩余高度，overflow-y 滚动 */
.page-scroll-wrap {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: none;
}
.page-scroll-wrap::-webkit-scrollbar {
  display: none;
}

/* 背景图片  */
.page-bg1 {
  position: absolute;
  background-size: cover;
  background-position: bottom;
  background-image: var(--init-bg-image, none);
  z-index: 0;
  top: 0;
  left: 0;
  width: 100%;
  height: v-bind(contentTop + "px");
  transition: opacity 0.6s ease-in-out;
}

.page-bg2 {
  position: absolute;
  background-size: cover;
  background-position: bottom;
  background-image: var(--init-bg-image, none);
  z-index: 0;
  top: v-bind(contentTop + "px");
  left: 0;
  width: 100%;
  height: calc(100% - v-bind(contentTop + "px"));
  transform: scaleY(-1);
  transition: opacity 0.6s ease-in-out;
}

/* 镜像显示关闭：内联脚本 pre-paint 阶段添加该 class，首屏即隐藏镜像背景，避免 SSR 闪现 */
html.mirror-off .page-bg2 {
  display: none;
}

/* 镜像关闭时 page-bg1 铺满整个页面（正常显示，不镜像），避免底部留白 */
html.mirror-off .page-bg1 {
  height: 100%;
}

/* 顶部 */
.page-header {
  z-index: 10;
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 380px;
  padding: 30px;
  box-sizing: border-box;
}

.header-item {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: fit-content;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-left: auto;
}

@font-face {
  font-family: "阿里妈妈东方大楷";
  src: url("/fonts/FTSkRy0F5DUL.woff2") format("woff2");
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}

.header-logo {
  height: 45px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 40px;
  font-family: "阿里妈妈东方大楷";
  color: #fff;
}

.header-logo img {
  height: 45px;
  width: 45px;
}

@media screen and (max-width: 550px) {
  .header-logo {
    display: none;
  }
}

.header-item .el-segmented {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  font-size: 12px;
  letter-spacing: 2px;
  color: #ffffff;
  --el-segmented-item-selected-bg-color: #fafbf6;
  --el-segmented-item-selected-color: #606266;
  --el-border-radius-base: 20px;
  --el-segmented-bg-color: transparent;
}

/* JS 水合完成前禁止导航点击，避免 SSR 阶段点击无反应 */
.header-item .el-segmented.page-not-ready {
  pointer-events: none;
  opacity: 0.7;
}

.header-item :deep(.el-segmented__item) {
  padding: 8px 15px;
  margin: 0 2px;
}

/* ===== 所有角色通用：选择器悬浮玻璃效果 ===== */
/* 默认：透明边框占位，防止 hover 时晃动 + 平滑过渡 */
.header-item :deep(.el-segmented__item) {
  border: 1px solid transparent !important;
  color: #fff !important;
  transition: background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease !important;
}

/* 悬浮：毛玻璃效果 */
.header-item :deep(.el-segmented__item:hover) {
  background: rgba(255, 255, 255, 0.08) !important;
  backdrop-filter: blur(4px) !important;
  -webkit-backdrop-filter: blur(4px) !important;
  border-color: rgba(255, 255, 255, 0.15) !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12) !important;
  color: #fff !important;
}

/* 选中态：白底 + 深色文字 */
.header-item :deep(.el-segmented__item.is-selected) {
  background: rgba(255, 255, 255, 0.9) !important;
  color: #1f2937 !important;
  border-color: rgba(255, 255, 255, 0.5) !important;
}

/* ===== 游客专属：尾部登录按钮（透明玻璃效果） ===== */
.with-login :deep(.el-segmented__item:last-child) {
  background: rgba(255, 255, 255, 0.08) !important;
  backdrop-filter: blur(4px) !important;
  -webkit-backdrop-filter: blur(4px) !important;
  border: 1px solid rgba(255, 255, 255, 0.15) !important;
  color: #fff !important;
  border-radius: 999px !important;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12) !important;
}

.with-login :deep(.el-segmented__item:last-child:hover) {
  background: rgba(255, 255, 255, 0.15) !important;
  border-color: rgba(255, 255, 255, 0.25) !important;
  color: #fff !important;
}

.el-switch {
  margin-right: 6px;
  --el-switch-on-color: #181c18;
  --el-switch-border-color: #dcdfe6;
}

/* 文字显示 */
.header-item2 {
  z-index: 2;
  display: flex;
  flex-direction: column;
  color: #fff;
  margin-top: 80px;
}

.header-txt1 {
  height: 16px;
  font-size: 12px;
  font-weight: lighter;
  margin-bottom: 8px;
}

.header-txt2 {
  height: 52px;
  font-size: 40px;
  font-weight: bold;
}

.header-txt3 {
  height: 26px;
  font-size: 20px;
  font-weight: bold;
}

/* 搜索框 */
.search-box {
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 50px;
}

/* JS 水合完成前禁止搜索框交互 */
.search-box.page-not-ready {
  pointer-events: none;
  opacity: 0.7;
}

.search-box .el-input {
  height: 50px;
  width: 380px;
}

.search-box :deep(.el-input-group__prepend) {
  z-index: 10;
  margin-right: -15px;
  border-radius: 15px 15px 15px 15px !important;
}

.search-box :deep(.el-input__wrapper) {
  border-radius: 0 15px 15px 0 !important;
  padding: 1px 11px 1px 25px;
}

.search-box :deep(.el-input__wrapper.is-focus) {
  box-shadow: none !important;
}

.search-box .el-select {
  width: 110px;
}

.search-box :deep(.el-select__wrapper) {
  z-index: 10;
  height: 50px;
  border-radius: 15px 15px 15px 15px !important;
}

.search-box :deep(.el-input-group__prepend) {
  box-shadow: 0 0 0 1px var(--el-border-color) inset;
}

.search-box .el-button {
  width: 50px;
  height: 50px;
  border-radius: 15px;
  color: #fff;
}

/* 下拉面板（挂载到 body，需用 :global 穿透） */
:global(.search-box-popper) {
  border-radius: 18px !important;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.12) !important;
  border: none !important;
  overflow: hidden;
}

:global(.search-box-popper .el-select-dropdown__list) {
  padding: 4px !important;
}

:global(.search-box-popper .el-select-dropdown__item) {
  border-radius: 14px !important;
  margin-bottom: 2px !important;
  padding: 10px 16px !important;
  line-height: 1.4;
  display: flex;
  align-items: center;
  transition: background-color 0.2s ease;
}

:global(.search-box-popper .el-select-dropdown__item:hover),
:global(.search-box-popper .el-select-dropdown__item.is-hovering) {
  background-color: #f5f7fa !important;
}

.select-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.search-icon {
  height: 20px;
  width: 20px;
  flex-shrink: 0;
}

.select-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.04);
  height: 18px;
  color: color-mix(in srgb, var(--myicon-text) 40%, transparent);
  font-size: 10px;
  font-weight: 500;
  border-radius: 9px;
  padding: 0 7px;
  flex-shrink: 0;
}

/* 页面切换挂载动画（v-if 切换时新组件自动播放；关于页动画由 about.vue 内 aboutReady 触发） */
.page-content :deep(.home-page),
.page-content :deep(.setting-page) {
  animation: pageIn 0.4s ease;
}
@keyframes pageIn {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 主体 */
.page-content {
  margin: 10px;
  position: relative;
  z-index: 3;
  width: calc(100% - 20px);
  border-radius: 23px;
  box-sizing: border-box;
  overflow: clip;
  border: 1px solid rgba(255, 255, 255, 0.07);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

/* 图片预览缩小：限制最大尺寸 */
:global(.el-image-viewer__img) {
  max-width: 45vw !important;
  max-height: 65vh !important;
  width: auto !important;
  height: auto !important;
}

/* 主题色变量 */
.page-content {
  background-color: var(--myicon-primary);
}

.search-btn {
  background-color: var(--myicon-accent);
  border-color: var(--myicon-accent);
}
</style>
