<template>
  <div class="home-page">
    <!-- 分类选择 -->
    <div class="classify-btn">
      <div v-for="item in folderData" :key="item">
        <el-button
          round
          :class="{ 'is-active-filter': !props.isAdmin && props.sortSelected === item }"
          @click="handleDialogFolder('edit', item)"
        >
          <el-image
            fit="contain"
            class="classify-icon"
            :src="'/api/thumb?path=' + encodeURIComponent('icon/' + item + '/Cover.png') + '&v=' + props.iconVersion"
            lazy
          >
            <template #error>
              <el-image fit="contain" src="/data/img/loss.svg" />
            </template>
          </el-image>
          <div class="classify-name">{{ item }}</div>
        </el-button>
      </div>
      <el-button round @click="handleDialogFolder('add', null)" v-if="props.isAdmin">
        <el-image
          fit="contain"
          class="classify-icon"
          :src="'/data/img/folder.png'"
          lazy
        />
        <div class="classify-name">{{ t("index.addFolder") }}</div>
      </el-button>
    </div>
    <!-- 卡片列表（ClientOnly：卡片 DOM 依赖异步数据，SSR 骨架屏与客户端真实卡片结构不同，跳过水合避免 mismatch） -->
    <ClientOnly>
      <div class="card-container">
        <!-- 添加图标 -->
        <div class="card-add" @click="handleDialogIcon('add', null)" v-if="props.isAdmin">
          <svg
            viewBox="0 0 1024 1024"
            xmlns="http://www.w3.org/2000/svg"
            :style="{
              padding: globalVars.setting.icon.showIconName ? '29px' : '20px',
            }"
          >
            <path
              d="M512 0C230.4 0 0 230.4 0 512c0 281.6 230.4 512 512 512 281.6 0 512-230.4 512-512C1024 230.4 793.6 0 512 0zM716.8 563.2l-153.6 0 0 153.6c0 30.72-20.48 51.2-51.2 51.2s-51.2-20.48-51.2-51.2l0-153.6L307.2 563.2c-30.72 0-51.2-20.48-51.2-51.2 0-30.72 20.48-51.2 51.2-51.2l153.6 0L460.8 307.2c0-30.72 20.48-51.2 51.2-51.2s51.2 20.48 51.2 51.2l0 153.6 153.6 0c30.72 0 51.2 20.48 51.2 51.2C768 542.72 747.52 563.2 716.8 563.2z"
              fill="currentColor"
            />
          </svg>
        </div>
        <!-- 数据加载中：骨架屏占位 -->
        <template v-if="loading && pageData.length === 0">
          <div
            v-for="n in skeletonCount"
            :key="'sk-' + n"
            class="card card-skeleton"
          >
            <div class="skeleton-icon"></div>
            <div class="skeleton-name" v-if="globalVars.setting.icon.showIconName"></div>
          </div>
        </template>
        <!-- 卡片样式 -->
        <div
          class="card"
          v-for="item in pageData"
          :key="item.category + '/' + item.name"
        >
          <!-- 悬浮按钮 -->
          <div class="hover-card">
            <el-button class="hover-btn" type="primary" plain :title="t('index.preview')" @click="previewImage(item)">
              <el-icon><View /></el-icon>
            </el-button>
            <el-button class="hover-btn" type="success" plain :title="t('index.copy')" @click="copyUrl(item)">
              <el-icon><CopyDocument /></el-icon>
            </el-button>
            <el-button class="hover-btn" type="info" plain :title="t('index.download')" @click="downloadIcon(item)">
              <el-icon><Download /></el-icon>
            </el-button>
            <el-button
              class="hover-btn"
              type="warning"
              plain
              :title="t('index.edit')"
              @click="handleDialogIcon('edit', item)"
              v-if="props.isAdmin"
            >
              <el-icon><EditPen /></el-icon>
            </el-button>
          </div>
          <!-- 正常显示 -->
          <img
            class="card-icon"
            loading="lazy"
            decoding="async"
            :src="'/api/thumb?path=' + encodeURIComponent('icon/' + item.category + '/' + item.name + item.ext) + '&v=' + props.iconVersion"
            @error="(e) => (e.target.src = '/data/img/loss.svg')"
          />
          <div class="card-title" v-if="globalVars.setting.icon.showIconName">
            {{ item.name }}
          </div>
        </div>
      </div>
    </ClientOnly>
    <!-- 分页（ClientOnly：分页按钮数量依赖异步数据，SSR 无法预知，跳过水合） -->
    <ClientOnly>
      <div class="pagination" v-if="globalVars.setting.pagination.showPagination">
        <el-pagination
          v-model:current-page="currentPage"
          background
          layout="prev, pager, next"
          :total="filterData.length"
          :page-size="pageSize"
          :pager-count="5"
        />
      </div>
    </ClientOnly>
  </div>
</template>

<script setup>
import { inject, computed, ref, watch } from "vue";
import { ElNotification } from "element-plus";
import { View, CopyDocument, EditPen, Download } from "@element-plus/icons-vue";

const { t } = useI18n();

  const emit = defineEmits([
    "openDialogIcon",
    "openDialogFolder",
    "previewImage",
    "update:sortSelected",
  ]);
const globalVars = inject("globalVars");

const currentPage = ref(1);
const pageSize = computed(() => globalVars.setting.pagination.paginationSize);
const props = defineProps({
  sortSelected: { type: String, default: "" },
  searchKeyword: { type: String, default: "" },
  isAdmin: { type: Boolean, default: false },
  iconVersion: { type: Number, default: 0 },
});

// 加载状态：iconFiles 为空时显示骨架屏
const loading = computed(() => globalVars.data.iconFiles.length === 0);
const skeletonCount = computed(() => Math.min(pageSize.value, 50));

// 监听分类选择和搜索关键字变化，重置当前页
watch(
  () => props.sortSelected,
  () => {
    currentPage.value = 1;
  },
);
watch(
  () => props.searchKeyword,
  () => {
    currentPage.value = 1;
  },
);

// 文件夹数据（使用 SSR 轻量数据 iconCategories，不依赖 iconFiles）
const folderData = computed(() => {
  if (globalVars.data.iconCategories.length > 0) {
    return globalVars.data.iconCategories.map((item) => item.name);
  }
  return globalVars.data.iconFiles.map((item) => item.name);
});

// 筛选数据
const filterData = computed(() => {
  const files = globalVars.data.iconFiles.flatMap((category) =>
    category.files.map((file) => ({ ...file, category: category.name })),
  );
  // 按分类筛选（空字符串 = 全部）
  let result = props.sortSelected
    ? files.filter((f) => f.category === props.sortSelected)
    : files;
  // 按搜索关键字筛选
  if (props.searchKeyword) {
    const keyword = props.searchKeyword.toLowerCase();
    result = result.filter((f) => f.name.toLowerCase().includes(keyword));
  }
  // 排序
  const { sortBy, sortOrder } = globalVars.setting.search;
  result.sort((a, b) => {
    let comparison = 0;
    if (sortBy === "name") {
      comparison = a.name.localeCompare(b.name);
    } else if (sortBy === "size") {
      comparison = (a.size || 0) - (b.size || 0);
    } else if (sortBy === "time") {
      comparison =
        new Date(a.createTime || 0).getTime() -
        new Date(b.createTime || 0).getTime();
    }
    return sortOrder === "asc" ? comparison : -comparison;
  });
  return result;
});

// 当前页数据
const pageData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filterData.value.slice(start, end);
});

// 点击图标
function handleDialogIcon(type, item) {
  emit("openDialogIcon", { type, item });
}

// 点击文件夹：管理员打开编辑弹窗；游客作为分类筛选（再点取消）
function handleDialogFolder(type, item) {
  if (!props.isAdmin && type === "edit") {
    emit("update:sortSelected", props.sortSelected === item ? "" : item);
    return;
  }
  emit("openDialogFolder", { type, item });
}

// 复制文本（兼容非 https / 非 localhost 环境，navigator.clipboard 可能不存在）
async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) {
    // 权限被拒等，继续走 fallback
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch (e) {
    return false;
  }
}

// 复制链接
async function copyUrl(item) {
  const configured = (globalVars.setting.site.urlPrefix || "").trim().replace(/\/+$/, "");
  const urlPrefix = configured || window.location.origin;
  const url =
    urlPrefix + "/data/icon/" + item.category + "/" + item.name + item.ext;
  const ok = await copyText(url);
  if (ok) {
    ElNotification({
      title: t("index.copySuccess"),
      message: "",
      type: "success",
      duration: 1500,
    });
  } else {
    ElNotification({
      title: t("index.copyFailed"),
      message: url,
      type: "error",
      duration: 3000,
    });
  }
}

// 下载原图（静态资源，同源 <a download> 触发浏览器下载）
function downloadIcon(item) {
  const url =
    window.location.origin +
    "/data/icon/" +
    item.category +
    "/" +
    item.name +
    item.ext;
  const a = document.createElement("a");
  a.href = url;
  a.download = item.name + item.ext;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// 预览图片
function previewImage(item) {
  emit("previewImage", { item });
}
</script>
<style scoped>
.home-page {
  display: flex;
  flex-direction: column;
  padding: 10px;
  min-height: calc(100vh - 420px);
}

/* 分类选择 */
.classify-btn {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.classify-btn .el-button {
  font-size: 11px;
  height: 25px;
  padding: 4px 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 游客分类筛选选中态 */
.classify-btn .el-button.is-active-filter {
  color: #fff;
  background-color: var(--myicon-accent);
  border-color: var(--myicon-accent);
}

.classify-name {
  line-height: 14px;
}

.classify-icon {
  height: 14px;
  width: 14px;
  margin-right: 5px;
}

/* 卡片列表 */
.card-container {
  margin-top: 10px;
  display: grid;
  grid-template-columns: repeat(
    auto-fill,
    minmax(v-bind("globalVars.setting.icon.iconSize+12 + 'px'"), 1fr)
  );
  align-content: flex-start;
  gap: v-bind("globalVars.setting.icon.iconSpacing + 'px'");
}

.card-add {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 5px;
  border-radius: v-bind("globalVars.setting.icon.borderRadius + 'px'");
  border: 1px dashed #e6e6e8;
  color: #e6e6e8;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: rgba(255, 255, 255, 0.15);
  }

  svg {
    height: 24px;
    width: 24px;
    box-sizing: content-box;
  }
}

:root.dark .card-add {
  border-color: #6b6f76;
  color: #6b6f76;

  &:hover {
    background-color: rgba(255, 255, 255, 0.08);
  }
}

.card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 7px;
  border-radius: v-bind("globalVars.setting.icon.borderRadius + 'px'");
  border: v-bind(
    "globalVars.setting.icon.showBorder ? '1px dashed #c8c9ccc7' : 'none'"
  );
  cursor: pointer;
  background-color: v-bind("globalVars.setting.icon.iconCardBgColor");

  /* 悬浮显示 */
  .hover-card {
    display: none;
  }
}

.card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

  /* 悬浮显示 */
  .hover-card {
    position: absolute;
    z-index: 1;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    border-radius: v-bind("globalVars.setting.icon.borderRadius + 'px'");
    background-color: rgba(0, 0, 0, 0.25);
    backdrop-filter: blur(3px);
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-template-rows: 1fr 1fr;
    gap: 4px;
    padding: 4px;
    box-sizing: border-box;
  }

  .hover-card .hover-btn {
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 0;
    padding: 0;
    margin: 0;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;

    .el-icon {
      font-size: 16px;
    }
  }

  /* 游客模式（3 按钮）：下载按钮占满第二行；管理员 4 按钮自然 2×2 */
  .hover-card .hover-btn:nth-child(3):last-child {
    grid-column: span 2;
  }

  /* 预览按钮固定 Element 蓝色，不随主题 accent 变色 */
  .hover-card .hover-btn.el-button--primary.is-plain {
    --el-button-text-color: #409eff;
    --el-button-bg-color: #ecf5ff;
    --el-button-border-color: #a0cfff;
    --el-button-hover-text-color: #ffffff;
    --el-button-hover-bg-color: #409eff;
    --el-button-hover-border-color: #409eff;
    --el-button-active-text-color: #ffffff;
    --el-button-active-bg-color: #3a8ee6;
    --el-button-active-border-color: #3a8ee6;
  }

  /* 下载按钮改紫色：灰色 plain 容易被误认为禁用态 */
  .hover-card .hover-btn.el-button--info.is-plain {
    --el-button-text-color: #7c3aed;
    --el-button-bg-color: #f3edff;
    --el-button-border-color: #cdb4f6;
    --el-button-hover-text-color: #ffffff;
    --el-button-hover-bg-color: #7c3aed;
    --el-button-hover-border-color: #7c3aed;
    --el-button-active-text-color: #ffffff;
    --el-button-active-bg-color: #6a2fd0;
    --el-button-active-border-color: #6a2fd0;
  }
}

/* 正常显示 */
.card-icon {
  height: v-bind("globalVars.setting.icon.iconSize + 'px'");
  width: v-bind("globalVars.setting.icon.iconSize + 'px'");
  object-fit: cover;
  border-radius: 10px;
}

.card-title {
  height: 14px;
  text-align: center;
  margin-top: 3px;
  margin-bottom: 1px;
  font-size: 10px;
  color: v-bind("globalVars.setting.icon.iconCardTextColor");
  width: 100%;
  overflow: hidden;
  /* 隐藏超出容器的文本 */
  text-overflow: ellipsis;
  /* 使用省略号表示超出部分 */
  white-space: nowrap;
  /* 文本不换行 */
}

/* 分页 */
.pagination {
  padding-top: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: auto;
  margin-bottom: 0px;
  gap: 8px;
}

.pagination :deep(.el-pagination button) {
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.10) !important;
  backdrop-filter: blur(4px);
  border: 1px solid rgba(255, 255, 255, 0.15) !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  color: rgba(255, 255, 255, 0.75) !important;
  transition: all 0.2s ease;
}

.pagination :deep(.el-pagination button:hover) {
  background: rgba(255, 255, 255, 0.18) !important;
  border-color: rgba(255, 255, 255, 0.2) !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  color: rgba(255, 255, 255, 0.95) !important;
}

.pagination :deep(.el-pagination button:disabled) {
  opacity: 0.3;
  background: rgba(255, 255, 255, 0.08) !important;
}

.pagination :deep(.el-pager li) {
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.10) !important;
  backdrop-filter: blur(4px);
  border: 1px solid rgba(255, 255, 255, 0.15) !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  color: rgba(255, 255, 255, 0.75) !important;
  transition: all 0.2s ease;
}

.pagination :deep(.el-pager li:hover) {
  background: rgba(255, 255, 255, 0.18) !important;
  border-color: rgba(255, 255, 255, 0.2) !important;
  color: rgba(255, 255, 255, 0.95) !important;
}

.pagination :deep(.el-pagination.is-background .el-pager li.is-active) {
  background: var(--myicon-accent) !important;
  border-color: var(--myicon-accent) !important;
  color: #fff;
  font-weight: 600;
}

.pagination :deep(.el-pager li) {
  border-radius: 10px;
  transition: all 0.2s ease;
}

.pagination :deep(.el-pagination.is-background .el-pager li.is-active) {
  background-color: var(--myicon-accent);
}

/* 骨架屏加载动画 */
.card-skeleton {
  pointer-events: none;
  border: none !important;
  background-color: rgba(255, 255, 255, 0.06) !important;
}

.skeleton-icon {
  height: v-bind("globalVars.setting.icon.iconSize + 'px'");
  width: v-bind("globalVars.setting.icon.iconSize + 'px'");
  border-radius: 10px;
  background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0.04) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

.skeleton-name {
  height: 14px;
  width: 60%;
  margin-top: 6px;
  border-radius: 4px;
  background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0.04) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}
</style>
