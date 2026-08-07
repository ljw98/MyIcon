<template>
  <div class="about-page">
    <div
      v-for="(col, colIndex) in columns"
      :key="colIndex"
      class="masonry-col"
    >
      <div
        v-for="(card, cardIndex) in col"
        :key="card.key"
        class="card"
      >
      <!-- 关于项目 -->
      <template v-if="card.key === 'project'">
        <div class="card-title">
          <span class="icon-bg bg-project"><img :src="'/data/img/project.png'" /></span>
          <div>{{ $t("about.project") }}</div>
        </div>
        <div class="card-content" style="margin-bottom: 15px">
          {{ $t("about.projectIntentDesc") }}
        </div>
        <div class="card-subtitle">{{ $t("about.projectAddress") }}</div>
        <a
          class="card-url"
          href="https://gitee.com/heizicao/my-icon"
          target="_blank"
          rel="noopener"
        >
          https://gitee.com/heizicao/my-icon
        </a>
        <div class="card-subtitle">{{ $t("about.contactEmail") }}</div>
        <div class="card-desc">909404721@qq.com</div>
        <div class="card-subtitle">{{ $t("about.updateDate") }}</div>
        <div class="card-desc">2026-08-02</div>
      </template>
      <!-- Docker 部署 -->
      <template v-else-if="card.key === 'docker'">
        <div class="card-title">
          <span class="icon-bg bg-docker"><img :src="'/data/img/docker.png'" /></span>
          <div>{{ $t("about.docker") }}</div>
        </div>
        <div class="card-content" style="margin-bottom: 15px">
          {{ $t("about.dockerDesc") }}
        </div>
        <pre class="card-code"><code v-html="highlightedDocker"></code></pre>
      </template>
      <!-- 开源协议 -->
      <template v-else-if="card.key === 'license'">
        <div class="card-title">
          <span class="icon-bg bg-license"><img :src="'/data/img/license.png'" /></span>
          <div>{{ $t("about.license") }}</div>
        </div>
        <div class="card-content" style="margin-bottom: 15px">
          {{ $t("about.licenseDesc") }}
        </div>
        <div class="card-subtitle">
          {{ $t("about.allow") }}<span class="card-content">{{ $t("about.allowContent") }}</span>
        </div>
        <div class="card-subtitle">
          {{ $t("about.require") }}<span class="card-content">{{ $t("about.requireContent") }}</span>
        </div>
        <div class="card-subtitle">
          {{ $t("about.limit") }}<span class="card-content">{{ $t("about.limitContent") }}</span>
        </div>
      </template>
      <!-- 致谢鸣谢 -->
      <template v-else-if="card.key === 'thanks'">
        <div class="card-title">
          <span class="icon-bg bg-thanks"><img :src="'/data/img/acknowledgments.png'" /></span>
          <div>{{ $t("about.thanksTitle") }}</div>
        </div>
        <div class="card-content" style="margin-bottom: 15px">
          {{ $t("about.thanksDesc") }}
        </div>
        <div v-for="item in data.thanks" :key="item.key">
          <div class="card-subtitle">{{ $t("about.thanksItems." + item.key) }}</div>
          <a class="card-url" :href="item.url" target="_blank" rel="noopener">
            {{ item.url }}
          </a>
        </div>
      </template>
      <!-- 技术栈 -->
      <template v-else-if="card.key === 'techStack'">
        <div class="card-title">
          <span class="icon-bg bg-tech"><img :src="'/data/img/techStack.png'" /></span>
          <div>{{ $t("about.techStack") }}</div>
        </div>
        <div class="card-content" style="margin-bottom: 15px">
          {{ $t("about.techStackDesc") }}
        </div>
        <div
          v-for="(item, index) in data.techStack"
          :key="index"
          class="card-subtitle"
        >
          ✦ {{ item.name }}<span class="card-content"> - {{ $t("about.tech." + item.key) }}</span>
        </div>
      </template>
      <!-- 更新日志 -->
      <template v-else-if="card.key === 'changelog'">
        <div class="card-title">
          <span class="icon-bg bg-changelog"><img :src="'/data/img/changelog.png'" /></span>
          <div>{{ $t("about.changelog") }}</div>
        </div>
        <el-timeline style="margin-top: 13px">
          <el-timeline-item
            v-for="(item, index) in data.changelog"
            :key="index"
            :timestamp="item.timestamp"
          >
            {{ $t("about.log." + item.key) }}
          </el-timeline-item>
        </el-timeline>
      </template>
      <!-- 打赏咖啡 -->
      <template v-else-if="card.key === 'coffee'">
        <div class="card-title">
          <span class="icon-bg bg-coffee"><img :src="'/data/img/coffee.png'" /></span>
          <div>{{ $t("about.coffee") }}</div>
        </div>
        <div class="card-content">
          {{ $t("about.coffeeDesc1") }}
        </div>
        <div class="card-content">{{ $t("about.coffeeDesc2") }}</div>
        <div class="card-content">
          {{ $t("about.coffeeDesc3") }}
        </div>
        <div class="card-qrcode">
          <el-button @click="handleDialog(5)"> ¥5 </el-button>
          <el-button @click="handleDialog(10)"> ¥10 </el-button>
          <el-button @click="handleDialog(20)"> ¥20 </el-button>
          <el-button @click="handleDialog(50)"> ¥50 </el-button>
          <el-button @click="handleDialog(0)"> {{ $t("about.custom") }} </el-button>
        </div>
      </template>
      <!-- 微信公众号 -->
      <template v-else-if="card.key === 'wechat'">
        <div class="card-title">
          <span class="icon-bg bg-wechat"><img :src="'/data/img/wechat.png'" /></span>
          <div>{{ $t("about.wechat") }}</div>
        </div>
        <div class="card-content">
          {{ $t("about.wechatDesc1") }}
        </div>
        <div class="card-content">
          {{ $t("about.wechatDesc2") }}
        </div>
        <div class="wechat_qrcode">
          <img :src="'/data/qrcode/wechat.jpg'" />
        </div>
      </template>
    </div>
    </div>
  </div>

  <!-- 对话框 二维码 -->
  <ClientOnly>
    <el-dialog
      v-model="dialogQrcode"
      width="95%"
      append-to-body
      class="qrcode-dialog"
    >
    <div class="dialog-content2">
      <el-image
        fit="contain"
        :src="'/data/qrcode/pay' + dialogQrcodeData.item + '.jpg'"
      />
      <div>
        {{ $t("index.qrcodeTip1") }}<br />{{ $t("index.qrcodeTip2") }}
      </div>
    </div>
  </el-dialog>
  </ClientOnly>
</template>

<script setup>
const { t } = useI18n();

const dialogQrcode = ref(false);
const dialogQrcodeData = reactive({
  item: null,
});

// 卡片定义（保持原始顺序）
const cardKeys = [
  "project",
  "docker",
  "license",
  "thanks",
  "techStack",
  "changelog",
  "coffee",
  "wechat",
];

const data = reactive({
  techStack: [
    { name: "Vue 3", key: "vue" },
    { name: "Nuxt 4", key: "nuxt" },
    { name: "Vue Router", key: "router" },
    { name: "Element Plus", key: "element" },
  ],
  thanks: [
    { key: "iconLibraryXushier", url: "https://github.com/xushier/HD-Icons" },
    { key: "iconLibraryIconfont", url: "https://www.iconfont.cn" },
    { key: "wallpaperUnsplash", url: "https://unsplash.com" },
    { key: "wallpaperPixabay", url: "https://pixabay.com" },
  ],
  changelog: [
    { key: "aiCoding", timestamp: "2026-08-02" },
    { key: "newNuxt", timestamp: "2026-06-13" },
    { key: "fixCors", timestamp: "2025-03-12" },
    { key: "fixUploadSize", timestamp: "2025-03-11" },
    { key: "addConfig", timestamp: "2025-03-05" },
    { key: "addFileManager", timestamp: "2025-01-09" },
    { key: "dockerVersion", timestamp: "2024-12-30" },
    { key: "fetchCorsIssue", timestamp: "2024-01-07" },
    { key: "localJson", timestamp: "2023-04-22" },
    { key: "autoLocalData", timestamp: "2023-04-19" },
    { key: "readExcel", timestamp: "2023-04-16" },
    { key: "newProject", timestamp: "2023-04-16" },
  ],
});

// ===== 固定轮询分配（无高度计算、无重排） =====

// 使用 useCookie 持久化列数（SSR 可读，刷新后 SSR 直接渲染正确列数，不重排）
const colCountCookie = useCookie("myicon_about_cols", { default: () => 3 });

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
  cardKeys.forEach((key, i) => {
    cols[i % count].push({ key });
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
  window.addEventListener("resize", handleResize);
});

function handleResize() {
  const count = getColumnCount();
  if (count !== colCountCookie.value) {
    columns.value = distributeCards(count);
    colCountCookie.value = count;
  }
}

onBeforeUnmount(() => {
  window.removeEventListener("resize", handleResize);
});

onDeactivated(() => {
  window.removeEventListener("resize", handleResize);
});

onActivated(() => {
  window.addEventListener("resize", handleResize);
});

// 打开二维码对话框
function handleDialog(num) {
  dialogQrcodeData.item = num;
  dialogQrcode.value = true;
}

// Docker 部署代码高亮（轻量 YAML 高亮，Monokai 配色）
const dockerCode = `services:
  myicon:
    build: .
    container_name: myicon
    volumes:
      - myicon-data:/app/public/data
    ports:
      - "3000:3000"
    restart: unless-stopped

volumes:
  myicon-data:`;

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function highlightDockerYaml(code) {
  return code
    .split("\n")
    .map((line) => {
      const commentIdx = line.indexOf("#");
      let body = line;
      let comment = "";
      if (commentIdx !== -1) {
        body = line.slice(0, commentIdx);
        comment = line.slice(commentIdx);
      }
      const keyMatch = body.match(/^(\s*)([\w.-]+)(:)(\s*)(.*)$/);
      let html = "";
      if (keyMatch) {
        const [, indent, key, colon, space, value] = keyMatch;
        const valueHtml = escapeHtml(value)
          .replace(/(['"]).*?\1/g, '<span class="tok-string">$&</span>')
          .replace(/\b(\d+)\b/g, '<span class="tok-number">$1</span>');
        html = `${indent}<span class="tok-key">${key}</span>${colon}${space}${valueHtml}`;
      } else {
        html = escapeHtml(body)
          .replace(/(['"]).*?\1/g, '<span class="tok-string">$&</span>')
          .replace(/\b(\d+)\b/g, '<span class="tok-number">$1</span>');
      }
      if (comment) {
        html += `<span class="tok-comment">${escapeHtml(comment)}</span>`;
      }
      return html;
    })
    .join("\n");
}

const highlightedDocker = computed(() => highlightDockerYaml(dockerCode));
</script>

<style scoped>
.about-page {
  display: flex;
  gap: 10px;
  padding: 10px;
  animation: pageIn 0.45s ease;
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

.masonry-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.card {
  background-color: var(--myicon-card);
  border-radius: 20px;
  padding: 15px;
}

.card-title {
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

/* 卡片标题图标：彩色圆底（外层 span）+ 白色图标 */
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
.card-title .icon-bg.bg-project   { background: #ff6b35; }
.card-title .icon-bg.bg-docker    { background: #409eff; }
.card-title .icon-bg.bg-license   { background: #43a047; }
.card-title .icon-bg.bg-thanks    { background: #d81b60; }
.card-title .icon-bg.bg-tech      { background: #5c6bc0; }
.card-title .icon-bg.bg-changelog { background: #8d6e63; }
.card-title .icon-bg.bg-coffee    { background: #fb8c00; }
.card-title .icon-bg.bg-wechat    { background: #07c160; }

.card-subtitle {
  font-size: 13px;
  font-weight: bold;
  color: var(--myicon-card-title);
  margin-top: 10px;
  margin-bottom: 5px;
}

.card-desc {
  font-size: 12px;
  color: var(--myicon-card-desc);
  margin-bottom: 15px;
}

.card-content {
  font-size: 12px;
  color: var(--myicon-card-desc);
  margin-bottom: 8px;
  font-weight: normal;
}

.card-qrcode {
  display: flex;
  flex-wrap: wrap;
  margin-top: 20px;
  gap: 15px;
}

.card-qrcode .el-button {
  font-weight: bold;
  border-radius: 10px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
  background: var(--myicon-accent);
  border: var(--myicon-accent);
  color: #fff;
  margin-left: 0px;
  transition: all 0.2s ease;
}

.card-qrcode .el-button:hover {
  background: var(--myicon-accent);
  border-color: var(--myicon-accent);
  color: #fff;
  opacity: 0.85;
}

.card-url {
  display: inline-block;
  font-size: 12px;
  color: #409eff;
  margin-bottom: 5px;
  cursor: pointer;
  text-decoration: none;
}

.card-url:hover {
  color: #206090;
}

.card-code {
  background-color: #2d2d2d;
  color: #f8f8f2;
  padding: 12px;
  border-radius: 10px;
  font-size: 12px;
  line-height: 1.6;
  overflow-x: auto;
  white-space: pre;
  margin: 0;
}

.card-code code {
  background: none;
  color: inherit;
  padding: 0;
  font-size: inherit;
}

/* Docker 代码高亮 token */
.card-code :deep(.tok-key) {
  color: #66d9ef;
}

.card-code :deep(.tok-number) {
  color: #ae81ff;
}

.card-code :deep(.tok-string) {
  color: #a6e22e;
}

.card-code :deep(.tok-comment) {
  color: #75715e;
}

/* 更新日志 */
.el-timeline.is-start {
  padding-left: 0;
}

.el-timeline-item {
  font-size: 13px;
  padding-bottom: 15px;
}

.el-timeline :deep(.el-timeline-item__timestamp.is-bottom) {
  margin-top: 5px;
  font-size: 12px;
}

/* 二维码 */
.wechat_qrcode {
  display: flex;
  justify-content: center;
  margin-top: 20px;
  margin-bottom: 10px;
}

.wechat_qrcode img {
  height: 110px;
  width: 110px;
  object-fit: contain;
}

.dialog-content2 {
  display: flex;
  flex-direction: column;
  gap: 25px;
  padding: 20px;
  align-items: center;
  justify-content: center;
  margin-top: 16px;
  font-size: 14px;
  font-weight: normal;
}

.dialog-content2 .el-image {
  height: 130px;
  width: 130px;
}
</style>

<style>
/* 二维码弹窗（append-to-body 挂到 body 下，需全局样式） */
.qrcode-dialog {
  border-radius: 15px;
  max-width: 550px;
}
</style>