<!--
LogFilter 日志筛选面板：
- 编辑“我的 Log”筛选条件，并与后端接收的 Prisma where 双向转换。
- 时间上下界可独立筛选；正文、人员、标签各自及彼此可选择“和 / 或”。
- 支持按 Log ID 排除结果，排除条件不参与条件组的“和 / 或”组合。
-->
<script lang="ts" setup>
import { RefreshRight } from '@element-plus/icons-vue'
import { isEqual } from 'lodash-unified'
import type { Where } from '@/api'
import { toFilter, toWhere } from './filter'

const { loading } = defineProps<{
  /** 当前筛选结果是否正在加载 */
  loading?: boolean
}>()

/** 输出的 Prisma where；undefined 表示没有有效筛选条件 */
const where = defineModel<Where>({ required: true })

/** where 的表单投影；仅供模板组件编辑 */
const filter = ref(toFilter(where.value))

/** 将数字 Log ID 适配为 ElInputTag 使用的字符串，并在写回时校验 */
const exclude = computed<string[]>({
  get: () => filter.value.exclude.map(String),
  set: (value) => {
    if (value.some((id) => !/^[1-9]\d*$/.test(id))) {
      ElMessage('Log ID 必须为正整数')
      return
    }
    filter.value.exclude = value.map(Number)
  },
})

/**
 * 双向同步主状态 where 与表单投影
 * - filter 的深层编辑转换为完整 where。
 * - 无效日期在写入前清理；结构相同的 where 保持引用，避免重复查询。
 * - 初始化已由 toFilter 完成，避免挂载时反向改写 where。
 */
syncRef(where, filter, {
  deep: true,
  immediate: false,
  transform: {
    ltr: toFilter,
    rtl: (value) => {
      const { gte, lte } = value.logAt
      if (gte && lte && dayjs(gte).isAfter(lte, 'day')) {
        value.logAt.lte = undefined
        ElMessage('结束时间必须在开始时间之后哦！')
      }
      const next = toWhere(value)
      return isEqual(where.value, next) ? where.value : next
    },
  },
})
</script>

<template>
  <section class="LogFilter m-panel">
    <!-- 可见范围和日期独立于条件组生效 -->
    <div class="item">
      <span class="label">范围</span>
      <ElSegmented
        v-model="filter.scope"
        :options="[
          { label: '全部', value: '' },
          { label: '隐私', value: 'PRIVATE' },
          { label: '公开', value: 'PUBLIC' },
        ]"
        size="small"
      />
    </div>

    <div class="item">
      <span class="label">时间</span>
      <ElDatePicker
        v-model="filter.logAt.gte"
        value-format="YYYY-MM-DD"
        placeholder="开始日期"
        :editable="false"
      />
      <span>至</span>
      <ElDatePicker
        v-model="filter.logAt.lte"
        value-format="YYYY-MM-DD"
        placeholder="结束日期"
        :editable="false"
      />
    </div>

    <!-- 每组关键词可以单独选择全部满足或任意满足 -->
    <div
      v-for="{ label, placeholder, group } in [
        { label: '正文', placeholder: '输入关键词后回车', group: filter.text },
        { label: '人员', placeholder: '输入姓名后回车', group: filter.people },
        { label: '标签', placeholder: '输入标签后回车', group: filter.tags },
      ]"
      :key="label"
      class="item"
    >
      <span class="label">{{ label }}</span>
      <ElInputTag
        v-model="group.contains"
        :placeholder
        enterkeyhint="enter"
        clearable
      />
      <ElSwitch
        v-model="group.mode"
        active-value="OR"
        inactive-value="AND"
        active-text="或"
        inactive-text="和"
        inline-prompt
      />
    </div>

    <!-- 组合正文、人员和标签三组条件 -->
    <div class="item">
      <span class="label">条件组</span>
      <ElSwitch
        v-model="filter.mode"
        active-value="OR"
        inactive-value="AND"
        active-text="或"
        inactive-text="和"
        inline-prompt
      />
    </div>

    <!-- 排除指定日志，不参与条件组组合 -->
    <div class="item">
      <span class="label">排除</span>
      <ElInputTag
        v-model="exclude"
        placeholder="输入 LogID 后回车"
        enterkeyhint="enter"
        clearable
      />
    </div>

    <!-- 清空自定义条件，但保持筛选面板展开 -->
    <ElButton
      class="reset"
      :icon="RefreshRight"
      :loading
      :loading-icon="RefreshRight"
      size="small"
      circle
      @click="filter = toFilter(undefined)"
    />
  </section>
</template>

<style lang="scss" scoped>
.LogFilter {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;

  > .item {
    display: flex;
    align-items: center;
    gap: 8px;

    > .label {
      flex: 0 0 64px;
      color: var(--el-text-color-secondary);
      font-size: 13px;
    }

    > :deep(.el-input-tag),
    > :deep(.el-date-editor) {
      flex: 1;
      min-width: 0;
    }
  }

  > .reset {
    position: absolute;
    top: 12px;
    right: 12px;
  }
}
</style>
