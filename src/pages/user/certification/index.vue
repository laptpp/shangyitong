<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules, UploadProps } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { reqUserInfo, reqCertTypeList, reqUserAuth } from '@/api/user'
import type { AuthUserInfo, CertType } from '@/api/user/type'

const userInfo = ref<AuthUserInfo | null>(null)
const certTypes = ref<CertType[]>([])
const formRef = ref<FormInstance>()

const form = reactive({
  name: '',
  certificatesType: '',
  certificatesNo: '',
  certificatesUrl: ''
})

// 自定义校验：姓名须为中文
const checkName = (_rule: unknown, value: string, callback: (e?: Error) => void) => {
  if (!value) return callback(new Error('请输入姓名'))
  if (!/^[\u4e00-\u9fa5]{2,6}$/.test(value)) {
    return callback(new Error('姓名须为2-6位中文'))
  }
  callback()
}

// 证件号码按证件类型校验：身份证走18位规则
const checkNo = (_rule: unknown, value: string, callback: (e?: Error) => void) => {
  if (!value) return callback(new Error('请输入证件号码'))
  if (form.certificatesType === '10' && !/^\d{17}[\dXx]$/.test(value)) {
    return callback(new Error('身份证号码须为18位'))
  }
  callback()
}

const checkUrl = (_rule: unknown, value: string, callback: (e?: Error) => void) => {
  if (!value) return callback(new Error('请上传证件图片'))
  callback()
}

const rules = reactive<FormRules>({
  name: [{ validator: checkName, trigger: 'blur' }],
  certificatesType: [{ required: true, message: '请选择证件类型', trigger: 'change' }],
  certificatesNo: [{ validator: checkNo, trigger: 'blur' }],
  certificatesUrl: [{ validator: checkUrl, trigger: 'change' }]
})

const getUserInfo = async () => {
  const result = await reqUserInfo()
  if (result.code === 200) userInfo.value = result.data
}

// 上传成功：把服务器返回的图片地址存进表单
const onSuccess: UploadProps['onSuccess'] = (response) => {
  form.certificatesUrl = response.data
  formRef.value?.validateField('certificatesUrl')
}

const onRemove = () => {
  form.certificatesUrl = ''
}

// 提交认证
const submit = () => {
  formRef.value?.validate(async (valid) => {
    if (!valid) return
    const result = await reqUserAuth({ ...form })
    if (result.code === 200) {
      ElMessage.success('认证成功')
      await getUserInfo()
    } else {
      ElMessage.error(result.message)
    }
  })
}

onMounted(async () => {
  await getUserInfo()
  const result = await reqCertTypeList()
  if (result.code === 200) certTypes.value = result.data
})
</script>

<template>
  <div class="cert">
    <div class="header">
      <h2>实名信息</h2>
      <el-tag v-if="userInfo?.authStatus === 1" type="success">已认证</el-tag>
    </div>

    <!-- 已认证：只读展示 -->
    <table v-if="userInfo?.authStatus === 1" class="info">
      <tr><td class="label">姓名</td><td>{{ userInfo.name }}</td></tr>
      <tr>
        <td class="label">证件类型</td>
        <td>{{ certTypes.find((t) => t.value === userInfo!.certificatesType)?.name }}</td>
      </tr>
      <tr><td class="label">证件号码</td><td>{{ userInfo.certificatesNo }}</td></tr>
    </table>

    <!-- 未认证：填写表单 -->
    <el-form
      v-else
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="100px"
      class="form"
    >
      <el-form-item label="姓名" prop="name">
        <el-input v-model="form.name" placeholder="请输入真实姓名" />
      </el-form-item>
      <el-form-item label="证件类型" prop="certificatesType">
        <el-select v-model="form.certificatesType" placeholder="请选择">
          <el-option
            v-for="item in certTypes"
            :key="item.value"
            :label="item.name"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="证件号码" prop="certificatesNo">
        <el-input v-model="form.certificatesNo" placeholder="请输入证件号码" />
      </el-form-item>
      <el-form-item label="证件图片" prop="certificatesUrl">
        <el-upload
          action="/api/oss/file/fileUpload"
          name="file"
          list-type="picture-card"
          :limit="1"
          :on-success="onSuccess"
          :on-remove="onRemove"
          accept="image/*"
        >
          <el-icon><Plus /></el-icon>
        </el-upload>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="submit">提交认证</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<style scoped lang="scss">
// 老式网站风格：直角边框表格
.cert {
  border: 1px solid #ddd;

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 15px;
    background-color: #f5f5f5;
    border-bottom: 1px solid #ddd;

    h2 {
      font-size: 16px;
      font-weight: bold;
    }
  }

  .info {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;

    td {
      padding: 10px;
      border: 1px solid #ddd;

      &.label {
        width: 100px;
        background-color: #fafafa;
        color: #909399;
        text-align: right;
      }
    }
  }

  .form {
    max-width: 450px;
    padding: 20px 15px;
  }
}
</style>