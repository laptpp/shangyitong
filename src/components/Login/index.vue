<script setup lang="ts">
import { ref, reactive, computed, watch, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { User, Lock, Iphone } from '@element-plus/icons-vue'
import { useUserStore } from '@/store/modules/user'
import { reqCode, reqWxLoginParam } from '@/api/user'
import { mobile, code } from '@/utils/validate'
import Countdown from '@/components/Countdown/index.vue'

const userStore = useUserStore()

// 登录场景：0 手机验证码，1 微信扫码
const scene = ref(0)

const userFormRef = ref<FormInstance>()
const userForm = reactive({
  phone: '',
  code: ''
})

// 是否正在倒计时
const flag = ref(false)

// 微信扫码二维码页面的地址（iframe 嵌入）
const wxQrSrc = ref('')

const isPhone = computed(() => mobile(userForm.phone))
const isAllowLogin = computed(() => mobile(userForm.phone) && code(userForm.code))

// 自定义校验规则
const checkPhone = (_rule: unknown, value: string, callback: (e?: Error) => void) => {
  if (!value || value.trim().length === 0) {
    callback(new Error('请输入手机号码'))
  } else if (mobile(value)) {
    callback()
  } else {
    callback(new Error('请输入正确的手机号码'))
  }
}
const checkCode = (_rule: unknown, value: string, callback: (e?: Error) => void) => {
  if (!value || value.trim().length === 0) {
    callback(new Error('请输入验证码'))
  } else if (code(value)) {
    callback()
  } else {
    callback(new Error('请输入6位数字验证码'))
  }
}
const rules = reactive<FormRules>({
  phone: [{ validator: checkPhone, trigger: 'change' }],
  code: [{ validator: checkCode, trigger: 'change' }]
})

// 获取验证码：本地后端直接返回验证码，自动回填
const getCode = async () => {
  flag.value = true
  const result = await reqCode(userForm.phone)
  if (result.code === 200) {
    userForm.code = result.data
  } else {
    flag.value = false
    ElMessage.error(result.message)
  }
}

// 用户登录
const loginHandler = async () => {
  const ok = await userStore.login(userForm.phone, userForm.code)
  if (ok) ElMessage.success('登录成功')
}

const submitForm = (formEl: FormInstance | undefined) => {
  if (!formEl) return
  formEl.validate((valid) => {
    if (valid) loginHandler()
  })
}

// 微信扫码登录

const wechatLogin = async () => {
  const wxRedirectUri = encodeURIComponent(
    `${window.location.origin}/api/user/wxLogin/callback`
  )
  const result = await reqWxLoginParam(wxRedirectUri)
  if (result.code === 200) {
    wxQrSrc.value = `/api/user/wxLogin/qrPage?state=${result.data.state}`
  }
}

// 切换场景
const toggleScene = () => {
  scene.value = scene.value === 0 ? 1 : 0
}

watch(scene, (val) => {
  if (val === 1) {
    wechatLogin()
    userStore.queryLoginStatus()
  } else {
    wxQrSrc.value = ''
    userStore.clearTimer()
  }
})

// 关闭对话框：重置场景、清空表单数据与校验结果
const closeDialog = () => {
  scene.value = 0
  wxQrSrc.value = ''
  flag.value = false
  // 微信场景下表单被 v-if 卸载，resetFields 拿不到实例，先直接清空数据
  userForm.phone = ''
  userForm.code = ''
  nextTick(() => {
    userFormRef.value?.resetFields()
    userFormRef.value?.clearValidate()
  })
  userStore.clearTimer()
}
</script>

<template>
  <el-dialog
    v-model="userStore.visiable"
    title="用户登录"
    width="750px"
    @close="closeDialog"
  >
    <div class="login_main">
      <!-- 左侧：登录表单 / 微信扫码 -->
      <div class="left">
        <div v-if="scene === 0">
          <el-form ref="userFormRef" :model="userForm" :rules="rules" status-icon>
            <el-form-item prop="phone">
              <el-input
                v-model="userForm.phone"
                :prefix-icon="User"
                placeholder="请输入手机号码"
                maxlength="11"
              />
            </el-form-item>
            <el-form-item prop="code">
              <el-input
                v-model="userForm.code"
                :prefix-icon="Lock"
                :disabled="!isPhone"
                placeholder="请输入手机验证码"
                maxlength="6"
              />
            </el-form-item>
            <el-form-item>
              <el-button
                class="code-btn"
                :disabled="!isPhone || flag"
                @click="getCode"
              >
                <span v-if="!flag">获取验证码</span>
                <Countdown v-else :countdown="5" @finish="flag = false" />
              </el-button>
            </el-form-item>
          </el-form>
          <el-button
            type="primary"
            class="login-btn"
            :disabled="!isAllowLogin"
            @click="submitForm(userFormRef)"
          >
            用户登录
          </el-button>
        </div>

        <div v-else class="wx-box">
          <iframe
            v-if="wxQrSrc"
            :src="wxQrSrc"
            frameborder="0"
            scrolling="no"
          ></iframe>
        </div>

        <!-- 场景切换 -->
        <div class="toggle" @click="toggleScene">
          <span>{{ scene === 0 ? '微信扫码登录' : '手机短信验证码登录' }}</span>
          <el-icon v-if="scene === 1"><Iphone /></el-icon>
          <svg
            v-else
            class="wx-icon"
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="#00b050"
          >
            <path
              d="M9.5 4C5.4 4 2 6.8 2 10.2c0 1.9 1 3.6 2.7 4.7l-.7 2.1 2.4-1.2c.7.2 1.4.3 2.1.3h.4c-.1-.5-.2-1-.2-1.5 0-3.3 3.2-6 7.1-6h.4C15.5 6 12.8 4 9.5 4zM7 8.9c-.5 0-.9-.4-.9-.9s.4-.9.9-.9.9.4.9.9-.4.9-.9.9zm5 0c-.5 0-.9-.4-.9-.9s.4-.9.9-.9.9.4.9.9-.4.9-.9.9zM22 14.6c0-2.8-2.8-5.1-6.2-5.1s-6.2 2.3-6.2 5.1 2.8 5.1 6.2 5.1c.6 0 1.2-.1 1.8-.2l2 1-.6-1.8c1.8-.9 3-2.4 3-4.1zm-8.3-.8c-.4 0-.8-.3-.8-.8s.3-.8.8-.8.8.3.8.8-.4.8-.8.8zm4.2 0c-.4 0-.8-.3-.8-.8s.3-.8.8-.8.8.3.8.8-.4.8-.8.8z"
            />
          </svg>
        </div>
      </div>

      <!-- 右侧：公众号 / APP 二维码与宣传语 -->
      <div class="right">
        <div class="codes">
          <div class="item">
            <img src="@/assets/images/code_wechat.svg" alt="微信公众号" />
            <p>微信扫一扫关注<br />“快速预约挂号”</p>
          </div>
          <div class="item">
            <img src="@/assets/images/code_app.svg" alt="预约挂号APP" />
            <p>扫一扫下载<br />“预约挂号”APP</p>
          </div>
        </div>
        <div class="slogan">
          <p>尚医通官方指定平台</p>
          <p>快速挂号 安全放心</p>
        </div>
      </div>
    </div>

    <template #footer>
      <el-button @click="userStore.hideLogin()">关闭窗口</el-button>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
// 老式网站风格：直角、实线边框、无阴影
.login_main {
  display: flex;
  border-top: 1px solid #ddd;
  border-bottom: 1px solid #ddd;
  padding: 20px 0;

  .left {
    width: 50%;
    padding: 10px 30px;
    border-right: 1px solid #ddd;

    .code-btn {
      width: 100%;
    }

    .login-btn {
      width: 100%;
    }

    .wx-box {
      height: 260px;
      text-align: center;

      iframe {
        width: 300px;
        height: 260px;
        border: 0;
      }
    }

    .toggle {
      margin-top: 15px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      color: #666;
      font-size: 13px;
      cursor: pointer;

      &:hover {
        color: #409eff;
      }
    }
  }

  .right {
    width: 50%;
    padding: 10px 20px;

    .codes {
      display: flex;

      .item {
        width: 50%;
        text-align: center;

        img {
          width: 120px;
          height: 120px;
          border: 1px solid #ddd;
        }

        p {
          margin-top: 8px;
          font-size: 12px;
          color: #666;
          line-height: 1.6;
        }
      }
    }

    .slogan {
      margin-top: 30px;
      text-align: center;

      p {
        font-size: 16px;
        font-style: italic;
        color: #999;
        line-height: 1.8;
      }
    }
  }
}

:deep(.el-dialog) {
  border-radius: 0;
}

:deep(.el-input__wrapper),
:deep(.el-button) {
  border-radius: 0;
}
</style>