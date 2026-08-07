<template>
  <div class="not-found-page">
    <!-- 背景光斑 -->
    <div class="not-found-glow"></div>

    <div class="not-found-content">
      <div class="error-code">{{ error.statusCode || "404" }}</div>
      <div class="error-title">
        {{ error.statusCode === 404 ? t("index.pageNotFound") : t("index.pageError") }}
      </div>
      <el-button
        class="btn-home"
        type="primary"
        size="large"
        @click="handleBack"
      >
        {{ t("index.backHome") }}
      </el-button>
    </div>
  </div>
</template>

<script setup>
const { t } = useI18n();
const props = defineProps({
  error: Object,
});

function handleBack() {
  clearError({ redirect: "/" });
}
</script>

<style scoped>
.not-found-page {
  min-height: 100vh;
  width: 100%;
  background: #0f0f0f;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  box-sizing: border-box;
  padding: 24px;
}

.not-found-glow {
  position: absolute;
  top: -20vh;
  right: -15vw;
  width: 70vw;
  height: 70vh;
  background: radial-gradient(
    ellipse at center,
    rgba(232, 121, 121, 0.3) 0%,
    rgba(180, 90, 120, 0.12) 40%,
    transparent 70%
  );
  filter: blur(60px);
  pointer-events: none;
  z-index: 0;
}

.not-found-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  max-width: 90vw;
}

.error-code {
  font-size: 120px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 4px;
  background: linear-gradient(135deg, #ffffff 0%, rgba(255, 255, 255, 0.45) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.error-title {
  margin-top: 16px;
  font-size: 24px;
  font-weight: 500;
  color: #ffffff;
}

.btn-home {
  margin-top: 32px;
  height: 48px;
  padding: 0 36px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 500;
  background: #ffffff !important;
  border: none !important;
  color: #0f0f0f !important;
}

.btn-home:hover {
  background: #f0f0f0 !important;
}

@media (max-width: 480px) {
  .error-code {
    font-size: 88px;
  }

  .error-title {
    font-size: 20px;
  }

  .error-desc {
    font-size: 14px;
  }
}
</style>
