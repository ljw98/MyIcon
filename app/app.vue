<template>
  <el-config-provider :locale="elLocale">
    <NuxtLayout>
      <NuxtPage class="nuxtpage" />
    </NuxtLayout>
  </el-config-provider>
</template>

<script setup>
import { onMounted, reactive, provide, computed, watch } from "vue";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import en from "element-plus/es/locale/lang/en";
import { adjustColorLightness } from "~/utils/color";

// Element Plus 语言切换
const { locale } = useI18n();
const elLocale = computed(() => (locale.value === "zh-CN" ? zhCn : en));

// 语言持久化到 cookie：SSR 阶段即可读取正确语言，避免刷新时先显示中文再切换英文
const localeCookie = useCookie("myicon-locale", {
  maxAge: 60 * 60 * 24 * 365,
  sameSite: "lax",
});
if (localeCookie.value === "en-US" || localeCookie.value === "zh-CN") {
  locale.value = localeCookie.value;
}

// 全局变量
const globalVars = reactive({
  setting: {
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
    site: {
      language: "zh-CN",
      urlPrefix: "",
      customCss: "",
    },
    text: {
      websiteName: "",
      features: "",
      desc1: "",
      desc2: "",
      ...useState("app-setting-text", () => ({
        websiteName: "",
        features: "",
        desc1: "",
        desc2: "",
      })).value,
    },
  },
  data: {
    wallpaper: useState("app-wallpaper", () => []).value,
    iconCategories: useState("app-icon-categories", () => []).value,
    iconFiles: useState("app-icon-files", () => []).value,
  },
});
provide("globalVars", globalVars);

// 动态设置页面标题和自定义 CSS
useHead({
  title: () => globalVars.setting.text.websiteName,
  style: [
    {
      innerHTML: () => globalVars.setting.site.customCss || "",
    },
  ],
  script: [
    {
      innerHTML: () => {
        // 服务端默认值快照：管理员在设置页保存到 setting.json 的站点默认（pre-paint 时使用）
        const defaults = {
          wallpaper: globalVars.setting.wallpaper,
          appearance: globalVars.setting.appearance,
          icon: globalVars.setting.icon,
        };
        // 转义 < 防止 JSON 中的 /script 提前闭合内联标签
        const safeDefaults = JSON.stringify(defaults).replace(/</g, "\\u003c");
        return `
        (function() {
          try {
            // 设默认值，确保首屏渲染前 --myicon-* 有值（html/body 已暗底，不闪白）
            var sdata = ${safeDefaults};
            // 方案二：从服务端 setting.json 获取默认值，pre-paint 就显示正确壁纸（不闪两次）
            // 1. 先应用服务端默认 CSS 变量（保证首次访问就能显示管理员设置的壁纸）
            function applyWallpaper(wp) {
              if (!wp) return;
              var bgColor = wp.bgColor || "#606266";
              document.documentElement.style.setProperty("--init-bg-color", bgColor);
              var bgSrc = "";
              if (wp.bgType === "local" && wp.localPath) {
                bgSrc = wp.localPath;
              } else if (wp.bgType === "custom" && wp.customPath) {
                bgSrc = wp.customPath;
              } else if (wp.bgType === "network") {
                bgSrc = wp.networkUrl || "https://wallpaper.ospyo.com/api/v2/anime";
              }
              if (bgSrc) {
                document.documentElement.style.setProperty("--init-bg-image", "url(" + JSON.stringify(bgSrc) + ")");
                document.documentElement.setAttribute("data-bg-src", bgSrc);
                if (bgSrc.charAt(0) === "/") {
                  var preloadLink = document.createElement("link");
                  preloadLink.rel = "preload";
                  preloadLink.as = "image";
                  preloadLink.href = bgSrc;
                  document.head.appendChild(preloadLink);
                }
              }
            }
            function applyTheme(tc) {
              if (!tc) return;
              document.documentElement.style.setProperty("--init-primary", tc.primary || "rgba(64,64,32,0.3)");
              document.documentElement.style.setProperty("--init-accent", tc.accent || "rgb(192,192,192)");
              document.documentElement.style.setProperty("--init-text", tc.text || "#333333");
              document.documentElement.style.setProperty("--init-card", tc.card || "#fafbf6");
              document.documentElement.style.setProperty("--myicon-primary", tc.primary || "rgba(64,64,32,0.3)");
              document.documentElement.style.setProperty("--myicon-accent", tc.accent || "rgb(192,192,192)");
              document.documentElement.style.setProperty("--el-color-primary", tc.accent || "rgb(192,192,192)");
              document.documentElement.style.setProperty("--myicon-text", tc.text || "#333333");
              document.documentElement.style.setProperty("--myicon-card", tc.card || "#fafbf6");
              document.documentElement.style.setProperty("--myicon-card-title", tc.cardTitle || "#333333");
              document.documentElement.style.setProperty("--myicon-card-desc", tc.cardDesc || "#666666");
            }
            function applyIconColors(ic) {
              if (!ic) return;
              document.documentElement.style.setProperty("--myicon-icon-text", ic.iconCardTextColor || "#333");
              document.documentElement.style.setProperty("--myicon-icon-bg", ic.iconCardBgColor || "#fafbf6");
            }
            // 先应用服务端默认值
            applyWallpaper(sdata.wallpaper);
            if (sdata.appearance) {
              applyTheme(sdata.appearance.themeColor);
              applyIconColors(sdata.icon);
              if (sdata.appearance.isDark) {
                document.documentElement.classList.add("dark");
              }
            }
            // 2. 如果 localStorage 有用户偏好，覆盖服务端默认
            var raw = localStorage.getItem("user-settings");
            if (raw) {
              var s = JSON.parse(raw);
              var w = s.wallpaper;
              if (w) {
                applyWallpaper(w);
                // 镜像显示 SSR 闪烁修复：用户关闭时 pre-paint 阶段就隐藏镜像背景（水合后 v-if 会移除元素，class 同步隐藏无闪烁）
                if (w.mirrorDisplay === false) {
                  document.documentElement.classList.add("mirror-off");
                }
              }
              var a = s.appearance;
              if (a) {
                if (a.themeColor) applyTheme(a.themeColor);
                if (a.isDark) {
                  document.documentElement.classList.add("dark");
                } else {
                  document.documentElement.classList.remove("dark");
                }
              }
              var ic = s.icon;
              if (ic) applyIconColors(ic);
            }
          } catch(e) {}
        })();
      `;
      },
      type: "text/javascript",
      tagPosition: "head",
    },
  ],
});

// 服务端数据加载（SSR 阶段执行，只返回轻量数据：setting + wallpaper + 分类名/计数，不含完整文件列表）
const { data: appData } = await useAsyncData("app-init", async () => {
  const [setting, wallpaperFolder, iconFolder] = await Promise.all([
    api.readConfig("public/data/setting.json"),
    api.readDir("public/data/wallpaper"),
    api.readDir("public/data/icon"),
  ]);
  const directories = iconFolder.filter((item) => item.isDirectory);
  const iconCategories = directories.map((d) => ({
    name: d.name,
    count: d.size,
  }));
  return { setting, wallpaperFolder, iconCategories };
});

// 从 useAsyncData 结果填充 globalVars（SSR 和客户端水合时均可用）
if (appData.value) {
  const { setting, wallpaperFolder, iconCategories } = appData.value;
  globalVars.setting.text = setting.text;
  globalVars.setting.site =
    setting.site || { language: "zh-CN", urlPrefix: "", customCss: "" };
  // 方案二：个人偏好分区以服务端 setting.json 为全局默认值（管理员可改，访客 local 可覆盖）
  globalVars.setting.appearance = setting.appearance || globalVars.setting.appearance;
  globalVars.setting.wallpaper = setting.wallpaper || globalVars.setting.wallpaper;
  globalVars.setting.icon = setting.icon || globalVars.setting.icon;
  globalVars.setting.search = setting.search || globalVars.setting.search;
  globalVars.setting.pagination = setting.pagination || globalVars.setting.pagination;
  globalVars.data.wallpaper = wallpaperFolder;
  globalVars.data.iconCategories = iconCategories;
  // iconFiles 初始为空数组，客户端 onMounted 后异步加载
  globalVars.data.iconFiles = [];
}

// ===== 客户端挂载：一次性完成设置合并 + 权限守卫 + 图标文件懒加载 =====
onMounted(async () => {
  // 1. 合并 localStorage 用户偏好
  const userSettings = localStorage.getItem("user-settings");
  if (userSettings) {
    const saved = JSON.parse(userSettings);
    if (saved.wallpaper) {
      const merged = { ...globalVars.setting.wallpaper, ...saved.wallpaper };
      if (!merged.networkUrl) merged.networkUrl = "https://wallpaper.ospyo.com/api/v2/anime";
      Object.assign(globalVars.setting.wallpaper, merged);
    }
    if (saved.appearance) Object.assign(globalVars.setting.appearance, saved.appearance);
    if (saved.icon) Object.assign(globalVars.setting.icon, saved.icon);
    if (saved.search) Object.assign(globalVars.setting.search, saved.search);
    if (saved.pagination) Object.assign(globalVars.setting.pagination, saved.pagination);
    if (saved.site) {
      // 语言 + urlPrefix/customCss 都恢复（游客可本地自定义站点前缀与自定义 CSS）
      if (saved.site.language) {
        globalVars.setting.site.language = saved.site.language;
        locale.value = saved.site.language;
        localeCookie.value = saved.site.language;
      }
      if (saved.site.urlPrefix) globalVars.setting.site.urlPrefix = saved.site.urlPrefix;
      if (saved.site.customCss) globalVars.setting.site.customCss = saved.site.customCss;
    }
    if (saved.text) {
      delete saved.text;
      localStorage.setItem("user-settings", JSON.stringify(saved));
    }
  } else {
    const { appearance, wallpaper, icon, search, pagination } = globalVars.setting;
    localStorage.setItem("user-settings", JSON.stringify({ appearance, wallpaper, icon, search, pagination }));
  }
  if (globalVars.setting.site.language) {
    locale.value = globalVars.setting.site.language;
    localeCookie.value = globalVars.setting.site.language;
  }

  // 2. 主题色（必须在 auth-status 网络请求之前应用，否则刷新时主题色会短暂显示为错误值）
  function applyAccentAsPrimary() {
    const accent = globalVars.setting.appearance.themeColor.accent;
    if (accent) document.documentElement.style.setProperty("--el-color-primary", accent);
  }
  applyAccentAsPrimary();
  watch(() => globalVars.setting.appearance.themeColor.accent, applyAccentAsPrimary);

  function applyThemeColors() {
    const { isDark, themeColor } = globalVars.setting.appearance;
    const root = document.documentElement;
    const primary = themeColor.primary || "rgba(64, 64, 32, 0.3)";
    const accent = themeColor.accent || "rgb(192, 192, 192)";
    const text = themeColor.text || themeColor.textPrimary || "#333333";
    const card = themeColor.card || themeColor.backgroundColor || "#fafbf6";
    const cardTitle = themeColor.cardTitle || "#333333";
    const cardDesc = themeColor.cardDesc || "#666666";
    root.classList.add("dark-transition");
    clearTimeout(root._darkTransitionTimer);
    root._darkTransitionTimer = setTimeout(() => root.classList.remove("dark-transition"), 300);
    if (isDark) {
      root.classList.add("dark");
      root.style.setProperty("--myicon-primary", adjustColorLightness(primary, -0.45));
      root.style.setProperty("--myicon-accent", adjustColorLightness(accent, -0.1));
      root.style.setProperty("--myicon-text", adjustColorLightness(text, 0.55));
      root.style.setProperty("--myicon-card", adjustColorLightness(card, -0.55));
      root.style.setProperty("--myicon-card-title", adjustColorLightness(cardTitle, 0.55));
      root.style.setProperty("--myicon-card-desc", adjustColorLightness(cardDesc, 0.55));
    } else {
      root.classList.remove("dark");
      root.style.setProperty("--myicon-primary", primary);
      root.style.setProperty("--myicon-accent", accent);
      root.style.setProperty("--myicon-text", text);
      root.style.setProperty("--myicon-card", card);
      root.style.setProperty("--myicon-card-title", cardTitle);
      root.style.setProperty("--myicon-card-desc", cardDesc);
    }
    root.style.setProperty("--myicon-icon-text", globalVars.setting.icon.iconCardTextColor || globalVars.setting.icon.iconNameColor || "#333");
    root.style.setProperty("--myicon-icon-bg", globalVars.setting.icon.iconCardBgColor || globalVars.setting.icon.backgroundColor || "#fafbf6");
  }
  applyThemeColors();
  watch(() => [globalVars.setting.appearance.isDark, globalVars.setting.appearance.themeColor], applyThemeColors, { deep: true });
  watch(() => [globalVars.setting.icon.iconCardTextColor, globalVars.setting.icon.iconCardBgColor], () => {
    const root = document.documentElement;
    root.style.setProperty("--myicon-icon-text", globalVars.setting.icon.iconCardTextColor || "#333");
    root.style.setProperty("--myicon-icon-bg", globalVars.setting.icon.iconCardBgColor || "#fafbf6");
  }, { deep: true });

  // 3. 权限守卫（不加载图标文件，由 index.vue 按需触发）
  try {
    const status = await $fetch("/api/auth-status");
    if (!status.tourist && !api.isAdmin()) {
      const router = useRouter();
      if (router.currentRoute.value.path !== "/login") {
        router.replace("/login");
        return;
      }
    }
  } catch (err) {
    if (!api.isAdmin()) {
      const router = useRouter();
      if (router.currentRoute.value.path !== "/login") {
        router.replace("/login");
        return;
      }
    }
  }
});

// 已经没有需要 init 的 loadIconFiles — 改由 index.vue 按需触发
</script>

<style>
html,
body,
#__nuxt,
#__layout {
  height: 100%;
  width: 100%;
  margin: 0px;
  padding: 0px;
  background-color: #0f0f0f;
}

/* 深浅模式全局样式 */
:root.dark {
  background-color: var(--myicon-primary);
  color: var(--myicon-text);
}

:root.dark body,
:root.dark #__nuxt {
  background-color: var(--myicon-primary);
  color: var(--myicon-text);
}

:root.dark .setting-page,
:root.dark .about-page {
  color: var(--myicon-text);
}

:root.dark .card {
  background-color: var(--myicon-card);
  color: var(--myicon-text);
}

:root.dark .icon {
  background-color: var(--myicon-card);
}

:root.dark .el-dialog {
  background-color: var(--myicon-card);
}

.el-dialog {
  --el-dialog-border-radius: 16px !important;
  overflow: hidden;
  width: 95%;
  max-width: 550px;
}

/* ElMessageBox 确认弹窗统一圆角 */
.el-message-box {
  --el-messagebox-border-radius: 16px !important;
  border-radius: 16px;
}

/* el-popconfirm 气泡确认框统一圆角（删除文件夹等） */
.el-popover {
  --el-popover-border-radius: 10px !important;
  border-radius: 10px;
}

.el-popover .el-popconfirm .el-button {
  border-radius: 10px;
}

/* popconfirm 确认按钮 hover 跟随主题色（EP hover 用编译期 light-3 变量，不跟运行时覆盖） */
.el-popover .el-popconfirm .el-button--primary:hover,
.el-popover .el-popconfirm .el-button--primary:focus {
  background-color: var(--el-color-primary) !important;
  border-color: var(--el-color-primary) !important;
  filter: brightness(0.92);
}

.el-popover .el-popper__arrow::before {
  border-radius: 2px;
}

.el-dialog .el-dialog__body {
  padding: 0;
}

:root.dark .el-dialog__title {
  color: var(--myicon-text);
}

:root.dark .el-card {
  background-color: var(--myicon-card);
  color: var(--myicon-text);
}

/* 深色模式壁纸遮罩：变暗提升文字对比度 */
:root.dark .page-bg1::after,
:root.dark .page-bg2::after {
  content: "";
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
}

/* 深浅模式切换过渡 */
.dark-transition,
.dark-transition * {
  transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease !important;
}
</style>
