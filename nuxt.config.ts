// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ["@element-plus/nuxt", "@nuxtjs/i18n"],
  app: {
    head: {
      link: [
        {
          rel: "preload",
          href: "/fonts/FTSkRy0F5DUL.woff2",
          as: "font",
          type: "font/woff2",
          crossorigin: "anonymous",
        },
        {
          rel: "icon",
          type: "image/x-icon",
          href: "/favicon.ico",
        },
      ],
    },
  },
  elementPlus: {
    components: [
      "ElButton",
      "ElCheckbox",
      "ElColorPicker",
      "ElConfigProvider",
      "ElDialog",
      "ElIcon",
      "ElImage",
      "ElImageViewer",
      "ElInput",
      "ElInputNumber",
      "ElOption",
      "ElPagination",
      "ElPopconfirm",
      "ElRadio",
      "ElRadioGroup",
      "ElSegmented",
      "ElSelect",
      "ElSkeleton",
      "ElSkeletonItem",
      "ElSlider",
      "ElSwitch",
      "ElTimeline",
      "ElTimelineItem",
      "ElTooltip",
      "ElUpload",
    ],
  },
  compatibilityDate: "2025-07-15",
  devtools: { enabled: false }, // 开发工具
  telemetry: false,
  i18n: {
    strategy: "no_prefix",
    defaultLocale: "zh-CN",
    locales: [
      { code: "zh-CN", name: "中文", file: "zh-CN.json" },
      { code: "en-US", name: "English", file: "en-US.json" },
    ],
    langDir: "locales/",
    detectBrowserLanguage: false,
    vueI18n: "./i18n.config.ts",
  },
});
