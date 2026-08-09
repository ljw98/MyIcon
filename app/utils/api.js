// Token 存储键名
const TOKEN_KEY = 'auth-token'
const USER_KEY = 'auth-username'

function hasLocalStorage() {
  // Node.js 25 内置了 localStorage 在 globalThis 上，但 getItem 是 undefined
  // 先检查 typeof window，避免在 SSR 环境下触发 Node.js 内置 localStorage getter 产生警告
  return typeof window !== 'undefined' && typeof localStorage.getItem === 'function'
}

function getCookie(name) {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]*)'))
  return match ? decodeURIComponent(match[1]) : null
}

function setCookie(name, value) {
  if (typeof document === 'undefined') return
  // 7 days expiry（与服务端 token 过期时间对齐）, root path, same-site lax for SSR compatibility
  document.cookie = name + '=' + encodeURIComponent(value) + '; path=/; max-age=604800; SameSite=Lax'
}

function removeCookie(name) {
  if (typeof document === 'undefined') return
  document.cookie = name + '=; path=/; max-age=0'
}

export default {
  /**
   * 获取存储的 token
   */
  getToken() {
    // 优先读 cookie（SSR 兼容），fallback localStorage
    const cookie = getCookie(TOKEN_KEY)
    if (cookie) return cookie
    if (hasLocalStorage()) {
      return localStorage.getItem(TOKEN_KEY)
    }
    return null
  },

  /**
   * 保存 token
   */
  setToken(token, username) {
    setCookie(TOKEN_KEY, token)
    if (hasLocalStorage()) {
      localStorage.setItem(TOKEN_KEY, token)
      if (username) localStorage.setItem(USER_KEY, username)
    }
  },

  /**
   * 获取存储的用户名
   */
  getUsername() {
    if (hasLocalStorage()) {
      return localStorage.getItem(USER_KEY)
    }
    return null
  },

  /**
   * 清除 token
   */
  clearToken() {
    removeCookie(TOKEN_KEY)
    removeCookie(USER_KEY)
    if (hasLocalStorage()) {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
    }
  },

  /**
   * 登录验证
   */
  async login(username, password) {
    const res = await $fetch("/api/login", {
      method: "POST",
      body: { username, password },
    });
    // 登录成功后保存 token
    if (res.token) {
      this.setToken(res.token, res.username || username)
    }
    return res
  },

  /**
   * 是否已登录（持有管理员 token）
   */
  isLoggedIn() {
    return !!this.getToken()
  },

  /**
   * 是否为管理员（持有 token 即为管理员）
   */
  isAdmin() {
    return !!this.getToken()
  },

  /**
   * 读取认证配置
   */
  async getAuthConfig() {
    return await $fetch("/api/authConfig", {
      method: "GET",
      headers: this.getHeaders(),
    });
  },

  /**
   * 保存认证配置
   */
  async saveAuthConfig(config) {
    return await $fetch("/api/authSave", {
      method: "POST",
      headers: this.getHeaders(),
      body: config,
    });
  },

  /**
   * 带 token 的请求头
   */
  getHeaders() {
    const token = this.getToken()
    return token ? { Authorization: `Bearer ${token}` } : {}
  },

  /**
   * 读取配置文件
   */
  async readConfig(path) {
    return await $fetch("/api/config", {
      method: "POST",
      headers: this.getHeaders(),
      body: {
        action: "read",
        path: path,
      },
    });
  },

  /**
   * 写入配置文件
   */
  async writeConfig(path, config) {
    return await $fetch("/api/config", {
      method: "POST",
      headers: this.getHeaders(),
      body: {
        action: "write",
        path: path,
        config: config,
      },
    });
  },

  /**
   * 批量读取图标目录（一次返回所有分类及文件列表）
   */
  async readIconFiles() {
    return await $fetch("/api/icon-files", {
      method: "GET",
      headers: this.getHeaders(),
    });
  },

  /**
   * 读取文件夹内容
   */
  async readDir(path) {
    return await $fetch("/api/config", {
      method: "POST",
      headers: this.getHeaders(),
      body: {
        action: "readDir",
        path: path,
      },
    });
  },

  /**
   * 删除文件或文件夹
   */
  async deleteFile(path) {
    return await $fetch("/api/config", {
      method: "POST",
      headers: this.getHeaders(),
      body: {
        action: "delete",
        path: path,
      },
    });
  },

  /**
   * 创建文件夹
   */
  async mkdir(path) {
    return await $fetch("/api/config", {
      method: "POST",
      headers: this.getHeaders(),
      body: {
        action: "mkdir",
        path: path,
      },
    });
  },

  /**
   * 重命名文件或文件夹
   */
  async rename(oldPath, newPath) {
    return await $fetch("/api/config", {
      method: "POST",
      headers: this.getHeaders(),
      body: {
        action: "rename",
        oldPath: oldPath,
        newPath: newPath,
      },
    });
  },

  /**
   * 上传文件
   */
  async uploadFile(path, file) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("action", "upload");
    formData.append("path", path);
    const headers = this.getHeaders()
    return await $fetch("/api/config", {
      method: "POST",
      headers: headers,
      body: formData,
    });
  },
};
