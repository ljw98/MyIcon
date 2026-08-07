// 客户端插件：将 localStorage 中的 auth-token 同步到 cookie
// 确保 SSR 也能读到 token，避免水合不一致
export default defineNuxtPlugin(() => {
  const TOKEN_KEY = 'auth-token'
  const token = localStorage.getItem(TOKEN_KEY)
  if (token && !document.cookie.includes(TOKEN_KEY + '=')) {
    document.cookie = TOKEN_KEY + '=' + encodeURIComponent(token) + '; path=/; max-age=2592000; SameSite=Lax'
  }
})