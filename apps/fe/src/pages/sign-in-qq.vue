<!--
sign-in-qq QQ 登录回调页：
- 验证 QQ OAuth 回调；未绑定时由用户选择登录绑定或一键注册。
- 待处理的 QQ 身份保存在后端签发的 HttpOnly Cookie 中，刷新页面仍可恢复。
- 个人页发起的绑定授权自动绑定原账号，完成后回到个人页。
-->
<script lang="ts" setup>
import { bindQq, callbackQq, signIn, signUpQq } from '@/api'

definePage({ meta: { title: 'QQ 登录' } })

const route = useRoute()
/** 授权回调或自动绑定失败时在页面展示的提示 */
const error = ref('')
/** 未绑定时是否展开已有账号的登录表单 */
const showSignIn = ref(false)
/** 正在使用 QQ 资料创建账号 */
const registering = ref(false)
/** 个人页发起绑定时的回跳地址，绑定失败后用于返回原页面 */
const bindingRedirect = ref('')
/** 仅未绑定账号的 QQ 需要保留回调资料，供用户选择登录或注册 */
const qq = shallowRef<Awaited<ReturnType<typeof callbackQq>>>()
/** 回调页离开后不再强制跳转；已发出的请求可自然结束。 */
let shouldRedirect = true

/** 完成 QQ 登录流程；离开回调页后不再强制跳转 */
const completeQqSignIn = (redirect: string) => {
  if (!shouldRedirect) return
  location.replace(redirect)
}

/** 从本地 Error 或后端异常契约中读取适合页面展示的消息 */
const getErrorMessage = (cause: unknown) => {
  const message = (cause as { message?: string | string[] }).message
  return Array.isArray(message)
    ? message.join('；')
    : (message ?? 'QQ 登录失败，请返回重试')
}

/** 放弃当前 QQ 登录并返回本站登录页；个人页发起的绑定返回原页面 */
const redirectToSignIn = () => {
  location.replace(bindingRedirect.value || '/sign-in')
}

/** 使用 QQ 昵称和头像创建本站账号并登录 */
const signUp = async () => {
  registering.value = true
  try {
    await signUpQq()
    completeQqSignIn(qq.value!.redirect)
  } catch {
    /* 错误提示由 api middleware 兜底 */
  } finally {
    registering.value = false
  }
}

/** 登录已有本站账号后，绑定当前 QQ 并跳回原页面 */
const signInAndBind = async (payload: Parameters<typeof signIn>[0]) => {
  await signIn(payload)
  await bindQq()
  completeQqSignIn(qq.value!.redirect)
}

/** 校验回调后按发起入口完成绑定、登录或展示账号选择 */
onMounted(async () => {
  try {
    const result = await callbackQq({
      code: typeof route.query.code === 'string' ? route.query.code : undefined,
      state:
        typeof route.query.state === 'string' ? route.query.state : undefined,
    })
    if (result.binding) {
      bindingRedirect.value = result.redirect
      await bindQq()
      completeQqSignIn(result.redirect)
    } else if (!result.profile) {
      completeQqSignIn(result.redirect)
    } else {
      qq.value = result
    }
  } catch (cause) {
    error.value = getErrorMessage(cause)
  }
})

/** 离开回调页后不再强制跳转；短期 QQ 身份由服务端自动过期 */
onBeforeRouteLeave(() => {
  shouldRedirect = false
})
</script>

<template>
  <div class="sign-in-qq">
    <!-- 校验中与失败状态 -->
    <div v-if="!qq && !error" class="state">正在通过 QQ 登录…</div>
    <div v-else-if="error" class="state">
      <p>{{ error }}</p>
      <ElButton type="primary" @click="redirectToSignIn">
        {{ bindingRedirect ? '返回个人页' : '返回登录' }}
      </ElButton>
    </div>
    <!-- 未绑定的 QQ 可以关联已有账号或直接注册 -->
    <div v-else-if="qq?.profile" class="content">
      <div class="qq">
        <ElAvatar :src="qq.profile.avatar ?? undefined" :size="56" />
        <div class="info">
          <strong>{{ qq.profile.nickname }}</strong>
          <span>该 QQ 还没有对应的本站账号</span>
        </div>
      </div>
      <template v-if="showSignIn">
        <p class="tip">登录后会自动绑定当前 QQ</p>
        <AuthSignInUp :submit-sign-in="signInAndBind" />
        <ElButton plain @click="showSignIn = false">返回选择</ElButton>
      </template>
      <template v-else>
        <p class="tip">你有本站账号吗？</p>
        <ElButton type="primary" @click="showSignIn = true">
          有，登录并绑定
        </ElButton>
        <ElButton :loading="registering" @click="signUp">
          没有，注册并登录
        </ElButton>
      </template>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.sign-in-qq {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 16px;

  > .state,
  > .content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    width: min(360px, 100%);
  }

  > .content {
    align-items: stretch;

    > .qq {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      border: 1px solid var(--el-border-color-light);
      border-radius: 8px;
      background: var(--el-bg-color);

      > .info {
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: 4px;

        > span {
          color: var(--el-text-color-secondary);
          font-size: 13px;
        }
      }
    }

    > .tip {
      margin: 0;
      color: var(--el-text-color-secondary);
      text-align: center;
    }

    // 覆盖 Element Plus 横向相邻按钮的默认间距，保持纵向按钮等宽
    > .el-button + .el-button {
      margin-left: 0;
    }
  }
}
</style>
