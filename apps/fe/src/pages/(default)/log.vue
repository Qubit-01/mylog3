<!--
log 日志详情页：
- 在默认布局内按 query.id 沉浸式展示单条记录
-->
<script lang="ts" setup>
import { Close, Delete, Edit, Hide, View } from '@element-plus/icons-vue'
import { deleteLog, getLog, type Log, updateLog } from '@/api'
import { collectCosKeys, deleteCosFiles } from '@/composables/cos'
import { useLogStore } from '@/stores/log'
import { useUserStore } from '@/stores/user'

definePage({ meta: { title: '详情' } })

const route = useRoute()
const router = useRouter()
const logStore = useLogStore()
const userStore = useUserStore()

/** 正在根据地址中的日志编号加载详情 */
const pending = ref(false)
/** 删除确认或清理附件期间禁止重复删除 */
const deleting = ref(false)
/** 当前 Log 的公开状态是否正在更新 */
const scopeLoading = ref(false)
/** 是否处于编辑态；编辑器在 article 下方展开，保存成功或点关闭回到只读 */
const editing = ref(false)
/** 当前 query 中的正整数 Log id；格式无效时返回 undefined */
const id = computed(() => {
  const value = Array.isArray(route.query.id)
    ? route.query.id[0]
    : route.query.id
  return value && /^[1-9]\d*$/.test(value) ? Number(value) : undefined
})

/** 当前详情实体；ref 可写以便保存后本地即时刷新，无需重新拉取 */
const log = ref<Log>()

/** 编辑器保存成功：本地刷新展示、退出编辑态 */
const onSaved = (saved: Log) => {
  log.value = saved
  editing.value = false
}

/** 切换公开状态；请求成功后同步当前详情与已加载的列表缓存 */
const onScopeChange = async () => {
  const target = log.value
  if (!target) return
  scopeLoading.value = true
  try {
    const saved = await updateLog({
      id: target.id,
      scope: target.scope === 'PUBLIC' ? 'PRIVATE' : 'PUBLIC',
    })
    log.value = saved
    logStore.upsert(saved)
  } finally {
    scopeLoading.value = false
  }
}

/** 确认后先删除记录，再尽力清理 COS 附件、列表缓存并返回我的 Log */
const onDelete = async () => {
  const target = log.value
  if (!target || deleting.value) return
  deleting.value = true
  try {
    await ElMessageBox.confirm('删除后不可恢复', '确定删除这条记录吗？', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      confirmButtonClass: 'el-button--danger',
    })
    await deleteLog({ id: target.id })
    logStore.remove(target.id)
    try {
      await deleteCosFiles(
        collectCosKeys(target.medias, target.audios, target.files),
      )
      ElMessage.success('已删除')
    } catch {
      ElMessage.warning('Log 已删除，但附件清理失败')
    }
    await router.replace('/mine')
  } catch (e) {
    if (e !== 'cancel' && e !== 'close') throw e
  } finally {
    deleting.value = false
  }
}

/** 随 query.id 自动加载详情；无效参数或请求失败统一走空状态 */
watch(
  id,
  async (newId) => {
    log.value = undefined
    if (!newId) return
    pending.value = true
    log.value = await getLog({ id: newId }).catch(() => undefined)
    pending.value = false
  },
  { immediate: true },
)
</script>

<template>
  <ElScrollbar
    class="log default-scrollbar"
    wrap-class="wrap"
    view-class="view"
  >
    <!-- 加载期间显示占位，无权查看或记录不存在时展示空状态 -->
    <ElSkeleton v-if="pending" class="state m-panel" :rows="6" animated />
    <ElEmpty
      v-else-if="!log"
      class="state m-panel"
      description="Log 不存在或无权查看"
    />

    <template v-else>
      <!-- 记录正文和媒体预览 -->
      <article class="content m-panel">
        <header class="meta">
          <span>#{{ log.userId }}</span>
          <time :datetime="log.logAt">
            {{ dayjs(log.logAt).format('YYYY-MM-DD HH:mm') }}
          </time>
        </header>
        <p class="text">{{ log.text }}</p>
        <MediaSwiper
          v-if="log.medias.length"
          class="medias"
          :medias="log.medias"
        />
      </article>

      <!-- 仅作者可更改公开状态、编辑或删除 -->
      <div v-if="userStore.user?.id === log.userId" class="actions">
        <ElButton
          v-if="!editing"
          :icon="log.scope === 'PUBLIC' ? View : Hide"
          :loading="scopeLoading"
          :type="log.scope === 'PUBLIC' ? 'primary' : 'default'"
          title="公开"
          circle
          @click="onScopeChange"
        />
        <ElButton
          :icon="editing ? Close : Edit"
          type="primary"
          plain
          circle
          @click="editing = !editing"
        />
        <ElButton
          :icon="Delete"
          :loading="deleting"
          type="danger"
          plain
          circle
          @click="onDelete"
        />
      </div>

      <LogEditor v-if="editing" :log @done="onSaved" />
    </template>
  </ElScrollbar>
</template>

<style lang="scss" scoped>
.log {
  .state {
    padding: 24px;
  }

  .content {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: 20px 0;

    > .meta {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 0 20px;
      font-size: 13px;
      color: var(--el-text-color-secondary);
    }

    > .text {
      padding: 0 20px;
      font-size: clamp(17px, 2.6vw, 20px);
      line-height: 1.8;
      white-space: pre-wrap;
      word-break: break-word;
    }

    > .medias {
      height: 500px;
      min-width: 0;
      background: var(--el-fill-color-light);
    }
  }

  .actions {
    display: flex;
    justify-content: flex-end;
    padding: 12px;
  }
}
</style>
