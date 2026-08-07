<template>
  <div class="login-page">
    <!-- 顶部品牌区 -->
    <div class="login-brand">
      <div class="brand-main">
        <img class="brand-logo" src="/data/img/logo2.png" alt="logo" />
        <div class="brand-text">
          <div class="brand-title">{{ websiteName }}</div>
          <div class="brand-slogan">
  <span class="typewriter-slogan" ref="sloganRef"></span><span class="typewriter-cursor" ref="cursorRef"></span>
</div>
        </div>
      </div>
    </div>

    <!-- 登录表单 -->
    <div class="login-form">
      <div class="form-field">
        <label>{{ t("loginPage.username") }}</label>
        <el-input
          v-model="form.username"
          :placeholder="t('loginPage.usernamePlaceholder')"
          size="large"
          @keyup.enter="handleLogin"
        />
      </div>

      <div class="form-field">
        <label>{{ t("loginPage.password") }}</label>
        <el-input
          v-model="form.password"
          type="password"
          :placeholder="t('loginPage.passwordPlaceholder')"
          size="large"
          show-password
          @keyup.enter="handleLogin"
        />
      </div>

      <div class="form-options">
        <el-checkbox v-model="form.remember">{{ t("loginPage.remember") }}</el-checkbox>
      </div>

      <div class="form-actions">
        <el-button
          class="btn-tourist"
          size="large"
          @click="enterAsTourist"
          v-if="touristEnabled"
        >
          {{ t("loginPage.tourist") }}
        </el-button>
        <el-button
          class="btn-login"
          type="primary"
          size="large"
          @click="handleLogin"
          :loading="loading"
          :class="{ 'btn-login-full': !touristEnabled }"
        >
          {{ t("loginPage.login") }}
        </el-button>
      </div>
    </div>

    <!-- 页脚 -->
    <div class="login-footer">{{ t("loginPage.subtitle") }}</div>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted, computed } from "vue";
import { ElNotification } from "element-plus";
import api from "~/utils/api.js";

definePageMeta({
  layout: "blank",
});

const router = useRouter();
const { t } = useI18n();

// 服务端读取站点名称，避免客户端闪烁
const { data: setting } = await useAsyncData("login-setting", () =>
  $fetch("/api/config", {
    method: "POST",
    body: {
      action: "read",
      path: "public/data/setting.json",
    },
  }),
);
const websiteName = computed(() => setting.value?.text?.websiteName || t("index.defaultSiteName"));

// SSR 阶段读取游客模式状态，避免客户端异步导致按钮布局闪烁
const { data: authStatus } = await useAsyncData("login-auth-status", () =>
  $fetch("/api/auth-status"),
);
const touristEnabled = computed(() => authStatus.value?.tourist === true);

const loading = ref(false);
const sloganRef = ref(null);
const cursorRef = ref(null);

// 使用 useCookie 记住用户名，SSR 安全，首次渲染即有值，无闪烁
const rememberedCookie = useCookie("login-username", { default: () => "" });
const form = reactive({
  username: rememberedCookie.value || "",
  password: "",
  remember: !!rememberedCookie.value,
});

onMounted(() => {
  // 标语打字机效果：逐字追加 + 独立光标闪烁
  if (sloganRef.value) {
    const fullText = t("loginPage.slogan");
    sloganRef.value.textContent = "";
    let charIndex = 0;

    function typeWriter() {
      if (charIndex < fullText.length) {
        sloganRef.value.textContent += fullText.charAt(charIndex);
        charIndex++;
        const speed = Math.floor(Math.random() * (300 - 50 + 1)) + 50;
        setTimeout(typeWriter, speed);
      }
    }

    // 延迟 1.5s 后开始打字
    setTimeout(typeWriter, 1500);
  }

  // 已登录（持管理员 token）直接进首页
  if (api.isLoggedIn()) {
    router.replace("/");
  }
});

async function handleLogin() {
  if (!form.username || !form.password) {
    ElNotification({
      title: t("loginPage.loginFailed"),
      message: t("loginPage.emptyRequired"),
      type: "error",
      duration: 2000,
    });
    return;
  }
  loading.value = true;
  try {
    const res = await api.login(form.username, form.password);
    if (res.success) {
      if (form.remember) {
        rememberedCookie.value = form.username;
      } else {
        rememberedCookie.value = null;
      }
      ElNotification({
        title: t("loginPage.loginSuccess"),
        message: "",
        type: "success",
        duration: 1500,
      });
      router.replace("/");
    } else {
      ElNotification({
        title: t("loginPage.loginFailed"),
        message: res.message || t("loginPage.loginFailed"),
        type: "error",
        duration: 2000,
      });
    }
  } catch (err) {
    const errKey = err?.data?.message || err?.response?._data?.message || err?.message;
    // 服务端错误消息 → i18n key 映射
    const errorMap = {
      "Incorrect username or password": "incorrect-password",
      "Username and password are required": "username-password-required",
      "Failed to read auth file": "auth-read-failed",
    };
    const mappedKey = errorMap[errKey] || "";
    const errMsg = mappedKey ? t(`loginPage.errors.${mappedKey}`) : t("loginPage.retryLater");
    ElNotification({
      title: t("loginPage.loginFailed"),
      message: errMsg,
      type: "error",
      duration: 2000,
    });
  } finally {
    loading.value = false;
  }
}

// 游客模式：直接跳过登录，进入首页（只读）
function enterAsTourist() {
  ElNotification({
    title: t("loginPage.enterTouristSuccess"),
    message: "",
    type: "success",
    duration: 1500,
  });
  router.replace("/");
}
</script>

<style scoped>
@font-face {
  font-family: "阿里妈妈东方大楷";
  src: url("/fonts/FTSkRy0F5DUL.woff2") format("woff2");
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}

.login-page {
  min-height: 100vh;
  width: 100%;
  background: #0f0f0f;
  background-image: var(--init-bg-image, none);
  background-size: cover;
  background-position: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  position: relative;
  overflow: hidden;
  padding-top: 18vh;
  box-sizing: border-box;
  animation: loginFadeIn 0.6s ease;
}

@keyframes loginFadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.login-brand {
  position: relative;
  z-index: 1;
  width: 520px;
  max-width: 90vw;
  margin-bottom: 56px;
  animation: loginSlideUp 0.5s ease;
}

.login-form {
  position: relative;
  z-index: 1;
  width: 520px;
  max-width: 90vw;
  display: flex;
  flex-direction: column;
  gap: 22px;
  animation: loginSlideUp 0.5s ease 0.15s both;
}

@keyframes loginSlideUp {
  from {
    opacity: 0;
    transform: translateY(24px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 壁纸暗色遮罩，保证文字可读性 */
.login-page::before {
  content: "";
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  z-index: 0;
}

.brand-main {
  display: flex;
  align-items: center;
  gap: 28px;
}

.brand-logo {
  width: 85px;
  height: 85px;
  margin-top: 8px;
  border-radius: 22px;
  object-fit: cover;
  background: rgba(255, 255, 255, 0.1);
}

.brand-text {
  display: flex;
  flex-direction: column;
  gap: 0px;
  overflow: visible;
}

.brand-title {
  font-size: 60px;
  font-family: "阿里妈妈东方大楷";
  color: #ffffff;
  line-height: 1.2;
  user-select: none;
}

/* 页脚 */
.login-footer {
  position: absolute;
  bottom: 32px;
  left: 0;
  right: 0;
  text-align: center;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.3);
  z-index: 1;
  pointer-events: none;
  user-select: none;
  animation: loginFadeIn 0.8s ease 0.4s both;
}

/* 标语打字机动画 */
.brand-slogan {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.45);
  margin-top: 2px;
  user-select: none;
  min-height: 1.2em;
}

.typewriter-slogan {
  font-size: 13px;
  line-height: 1.5;
  display: inline;
}

.typewriter-cursor {
  display: inline-block;
  width: 6px;
  height: 3px;
  background-color: rgba(255, 255, 255, 0.3);
  margin-left: 2px;
  animation: blink-cursor 0.7s infinite;
  vertical-align: bottom;
  border-radius: 1px;
}

@keyframes blink-cursor {
  0% { opacity: 0; }
  50% { opacity: 1; }
  100% { opacity: 0; }
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.form-field label {
  font-size: 15px;
  color: rgba(255, 255, 255, 0.88);
  font-weight: 500;
}

:deep(.el-input__wrapper) {
  background: rgba(255, 255, 255, 0.05) !important;
  backdrop-filter: blur(10px) !important;
  box-shadow: none !important;
  border: 1px solid rgba(255, 255, 255, 0.12) !important;
  border-radius: 14px !important;
  padding: 5px 18px !important;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

:deep(.el-input__wrapper:hover) {
  background: rgba(255, 255, 255, 0.09) !important;
  border-color: rgba(255, 255, 255, 0.18) !important;
}

:deep(.el-input__wrapper.is-focus) {
  background: rgba(255, 255, 255, 0.1) !important;
  border-color: rgba(255, 255, 255, 0.28) !important;
}

:deep(.el-input__inner) {
  color: #ffffff !important;
  height: 52px !important;
  font-size: 16px !important;
}

:deep(.el-input__inner::placeholder) {
  color: rgba(255, 255, 255, 0.35) !important;
}

:deep(.el-input__suffix-inner .el-icon) {
  color: rgba(255, 255, 255, 0.45) !important;
}

.form-options {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  margin-top: 2px;
}

:deep(.el-checkbox__label) {
  color: rgba(255, 255, 255, 0.7) !important;
  font-size: 14px !important;
}

:deep(.el-checkbox__inner) {
  background-color: transparent !important;
  border-color: rgba(255, 255, 255, 0.35) !important;
}

:deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
  background-color: #ffffff !important;
  border-color: #ffffff !important;
}

:deep(.el-checkbox__input.is-checked .el-checkbox__inner::after) {
  border-color: #0f0f0f !important;
}

.form-actions {
  display: flex;
  gap: 14px;
  margin-top: 18px;
}

.btn-login {
  flex: 1;
  height: 50px;
  border-radius: 14px;
  font-size: 15px;
  font-weight: 600;
  background: #ffffff !important;
  border: none !important;
  color: #0f0f0f !important;
  transition: background-color 0.2s ease, transform 0.1s ease;
}

.btn-login:hover {
  background: #f0f0f0 !important;
}

.btn-login:active {
  transform: scale(0.98);
}

.btn-login-full {
  flex: 1;
}

.btn-tourist {
  flex: 1;
  height: 50px;
  border-radius: 14px;
  font-size: 15px;
  font-weight: 600;
  background: rgba(255, 255, 255, 0.08) !important;
  backdrop-filter: blur(10px) !important;
  border: 1px solid rgba(255, 255, 255, 0.12) !important;
  color: rgba(255, 255, 255, 0.9) !important;
  transition: background-color 0.2s ease, border-color 0.2s ease, transform 0.1s ease;
}

.btn-tourist:hover {
  background: rgba(255, 255, 255, 0.15) !important;
  border-color: rgba(255, 255, 255, 0.2) !important;
}

.btn-tourist:active {
  transform: scale(0.98);
}

@media (max-width: 580px) {
  .login-page {
    justify-content: center;
    padding: 0 24px 10vh;
  }

  .login-brand {
    margin-bottom: 40px;
  }

  .brand-slogan {
    font-size: 12px;
  }

  .brand-main {
    gap: 20px;
  }

  .brand-title {
    font-size: 48px;
  }

  .brand-logo {
    width: 64px;
    height: 64px;
    border-radius: 18px;
  }

  .form-actions {
    gap: 12px;
  }
}
</style>

<!-- 非 scoped 样式：穿透到 Element Plus 内部元素 -->
<style>
.login-page .el-input__inner {
  font-size: 16px !important;
}
</style>