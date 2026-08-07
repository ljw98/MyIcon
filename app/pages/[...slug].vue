<template>
  <div />
</template>

<script setup>
// 全局 catch-all 路由（安全兜底）
// 用途：消除 SSR 端 Vue Router 对非页面路径的 VUE_ROUTER_R0004 警告
// 这些路径（/api/*, /data/*, /server/*）由 Nuxt 的 API 路由或静态文件服务处理，
// 不需要 Vue Router 匹配。catch-all 确保路由匹配成功，不再报"no match found"。
// validate 返回 false 触发 error.vue 404 页面，返回正确状态码
definePageMeta({
  layout: false,
  validate: () => false,
})
</script>