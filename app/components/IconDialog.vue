<template>
  <el-dialog v-model="dialogVisible" width="95%">
    <div class="dialog-content">
      <div class="dialog-upload">
        <el-upload
          :auto-upload="false"
          :show-file-list="false"
          :on-change="(file) => handleUpload(file)"
        >
          <div class="upload-wrapper">
            <el-icon class="upload-icon" :size="30">
              <UploadFilled />
            </el-icon>
            <el-image :src="temp.url" v-if="temp.url" />
            <el-image
              :src="'/data/icon/' + dialogData.item.category + '/' + dialogData.item.name + dialogData.item.ext + '?v=' + props.iconVersion"
              v-else-if="dialogData.item"
            />
            <el-icon class="add-icon" v-else>
              <Plus />
            </el-icon>
          </div>
        </el-upload>
      </div>
      <div class="dialog-item">
        <div>{{ t("index.iconName") }}</div>
        <el-input
          size="large"
          v-model="temp.name"
          :placeholder="t('index.iconNamePlaceholder')"
        />
        <div style="margin-top: 10px">{{ t("index.iconCategory") }}</div>
        <el-select v-model="temp.category" size="large" popper-class="setting-dropdown">
          <el-option v-for="item in folderData" :key="item" :value="item" />
        </el-select>
      </div>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button
          v-if="dialogData.type == 'edit'"
          @click="handleDelete"
          type="danger"
          plain
        >
          {{ t("common.delete") }}
        </el-button>
        <el-button @click="handleConfirm" type="primary">
          {{ t("common.confirmModify") }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { reactive, watch, computed } from "vue";
import { ElNotification } from "element-plus";
import { Plus, UploadFilled } from "@element-plus/icons-vue";
import api from "~/utils/api.js";

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  folderData: { type: Array, default: () => [] },
  dialogData: { type: Object, default: () => ({ type: "add", item: null }) },
  iconVersion: { type: Number, default: 0 },
});
const emit = defineEmits(["update:modelValue", "saved"]);

const { t } = useI18n();

// 双向绑定弹窗可见性
const dialogVisible = computed({
  get: () => props.modelValue,
  set: (val) => emit("update:modelValue", val),
});

// 本地临时状态（由 dialogData 初始化）
const temp = reactive({
  name: "",
  ext: "",
  category: "",
  url: "",
  file: null,
});

// dialogData 变化（打开/切换）时重新初始化 temp
watch(
  () => props.dialogData,
  (val) => {
    if (val.type === "add") {
      temp.name = "";
      temp.ext = "";
      temp.category = val.initialCategory || "";
      temp.url = "";
      temp.file = null;
    } else if (val.type === "edit" && val.item) {
      temp.name = val.item.name;
      temp.ext = val.item.ext;
      temp.category = val.item.category;
      temp.url = "";
      temp.file = null;
    }
  },
  { immediate: true, deep: true },
);

// 允许上传的文件扩展名（与后端 server/api/config.js 白名单一致）
const ALLOWED_UPLOAD_EXTS = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"];
const MAX_UPLOAD_SIZE = 10 * 1024 * 1024; // 10MB

// 校验上传文件：类型 + 大小
function validateUploadFile(file) {
  const ext = (file.name.match(/\.[^.]+$/) || [""])[0].toLowerCase();
  if (!ALLOWED_UPLOAD_EXTS.includes(ext)) {
    ElNotification({
      title: t("index.errorImageFormat"),
      message: t("index.errorImageFormat", { exts: ALLOWED_UPLOAD_EXTS.join(" / ") }),
      type: "error",
      duration: 2000,
    });
    return false;
  }
  if (file.size > MAX_UPLOAD_SIZE) {
    ElNotification({
      title: t("index.errorFileSizeTitle"),
      message: t("index.errorFileSizeMsg", { size: (file.size / 1024 / 1024).toFixed(1) }),
      type: "error",
      duration: 2000,
    });
    return false;
  }
  return true;
}

function handleUpload(file) {
  if (!validateUploadFile(file.raw)) return;
  const dotIndex = file.name.lastIndexOf(".");
  // 名称栏为空才用上传文件名填充，已有内容不修改
  if (!temp.name) {
    temp.name = dotIndex > 0 ? file.name.slice(0, dotIndex) : file.name;
  }
  temp.ext = dotIndex > 0 ? file.name.slice(dotIndex) : "";
  temp.url = URL.createObjectURL(file.raw);
  temp.file = file.raw;
}

// 确认修改
async function handleConfirm() {
  const { type, item } = props.dialogData;
  if (!temp.name) {
    ElNotification({
      title: t("index.errorNameRequired"),
      message: "",
      type: "error",
      duration: 2000,
    });
    return;
  }
  try {
    if (type === "add") {
      if (!temp.file) {
        ElNotification({
          title: t("index.errorUploadRequired"),
          message: "",
          type: "error",
          duration: 2000,
        });
        return;
      }
      if (!temp.category) {
        ElNotification({
          title: t("index.errorSelectFolder"),
          message: "",
          type: "error",
          duration: 2000,
        });
        return;
      }
      await api.uploadFile(
        "public/data/icon/" + temp.category + "/" + temp.name + temp.ext,
        temp.file,
      );
      ElNotification({
      title: t("index.iconUploadSuccess"),
      message: "",
      type: "success",
      duration: 1500,
    });
    } else if (type === "edit") {
      const oldPath =
        "public/data/icon/" + item.category + "/" + item.name + item.ext;
      const newPath =
        "public/data/icon/" + temp.category + "/" + temp.name + temp.ext;
      await api.rename(oldPath, newPath);
      if (temp.file) {
        await api.uploadFile(newPath, temp.file);
      }
      ElNotification({
        title: t("index.modifySuccess"),
        message: "",
        type: "success",
        duration: 1500,
      });
    }
  } catch (e) {
    ElNotification({
        title: t("index.iconOpFailed"),
        message: "",
        type: "error",
        duration: 2000,
      });
    return;
  }
  dialogVisible.value = false;
  emit("saved");
}

// 删除
async function handleDelete() {
  const { item } = props.dialogData;
  if (!item) return;
  try {
    await api.deleteFile(
      "public/data/icon/" + item.category + "/" + item.name + item.ext,
    );
  } catch (e) {
    ElNotification({
        title: t("index.iconDeleteFailed"),
        message: "",
        type: "error",
        duration: 2000,
      });
    return;
  }
  ElNotification({
    title: t("index.iconDeleteSuccess"),
    message: "",
    type: "success",
    duration: 1500,
  });
  dialogVisible.value = false;
  emit("saved");
}
</script>

<style scoped>
.dialog-content {
  display: flex;
  padding: 20px;
  align-items: center;
  margin-top: 16px;
}

@media screen and (max-width: 550px) {
  .dialog-content {
    flex-direction: column;
    padding: 20px;
  }

  .dialog-upload {
    margin-bottom: 30px;
  }

  .dialog-item {
    width: 80% !important;
  }
}

.dialog-upload {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 50%;
  height: 100px;
}

.dialog-upload :deep(.el-upload) {
  position: relative;
  width: 100px;
  height: 100px;
  border: 1px dashed #dcdfe6;
  border-radius: 10px;
  transition:
    border-color 0.3s ease,
    transform 0.3s ease;

  .upload-icon {
    display: none;
    position: absolute;
    top: 50%;
    left: 50%;
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.8);
    transition:
      opacity 0.3s ease,
      transform 0.3s ease;
  }

  .el-image {
    height: 80px;
    width: 80px;
    transition: opacity 0.3s ease;
  }
}

.dialog-upload :deep(.el-upload):hover {
  border-color: #606266;
  transform: scale(1.05);

  .upload-icon {
    display: flex;
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }

  .add-icon {
    opacity: 0;
  }

  .el-image {
    opacity: 0.3;
  }
}

.dialog-content .dialog-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
  width: 50%;
  font-size: 14px;
}

.dialog-footer :deep(.el-button) {
  font-size: 12px;
  font-weight: normal;
  border-radius: 10px;
}

.dialog-footer :deep(.el-button--primary:hover) {
  background-color: var(--el-color-primary) !important;
  border-color: var(--el-color-primary) !important;
  filter: brightness(0.92);
}

.dialog-content :deep(.el-input__wrapper),
.dialog-content :deep(.el-select__wrapper) {
  border-radius: 10px !important;
}

.dialog-content :deep(.el-select-dropdown__item) {
  border-radius: 10px;
}
</style>
