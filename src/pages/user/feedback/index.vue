<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { reqSaveFeedback } from '@/api/user'

const formRef = ref<FormInstance>()
const submitting = ref(false)

const form = reactive({
  content: '',
  contact: ''
})

const rules: FormRules = {
  content: [
    { required: true, message: '请输入反馈内容', trigger: 'blur' },
    { min: 5, max: 200, message: '长度在 5 到 200 个字符', trigger: 'blur' }
  ]
}

const submit = async () => {
  if (!formRef.value) return
  await formRef.value.validate()
  submitting.value = true
  const result = await reqSaveFeedback({
    content: form.content,
    contact: form.contact
  })
  submitting.value = false
  if (result.code === 200) {
    ElMessage.success('提交成功，感谢您的反馈')
    formRef.value.resetFields()
  } else {
    ElMessage.error(result.message)
  }
}
</script>

<template>
  <div class="page">
    <h2>意见反馈</h2>

    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="90px"
      class="feedback-form"
    >
      <el-form-item label="反馈内容" prop="content">
        <el-input
          v-model="form.content"
          type="textarea"
          :rows="6"
          maxlength="200"
          show-word-limit
          placeholder="请描述您在使用过程中遇到的问题或建议（至少5个字）"
        />
      </el-form-item>
      <el-form-item label="联系方式">
        <el-input
          v-model="form.contact"
          maxlength="50"
          placeholder="选填，手机号或邮箱，方便我们回复您"
          class="contact-input"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :loading="submitting" @click="submit">
          提交反馈
        </el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<style scoped lang="scss">
.page {
  h2 {
    font-size: 16px;
    font-weight: bold;
    padding-bottom: 10px;
    border-bottom: 1px solid #ddd;
    margin-bottom: 15px;
  }

  .feedback-form {
    border: 1px solid #ddd;
    padding: 20px 20px 5px;

    .contact-input {
      width: 300px;
    }
  }
}

// 老式网站风格：直角输入框和按钮
:deep(.el-input__wrapper),
:deep(.el-textarea__inner),
:deep(.el-button) {
  border-radius: 0;
}
</style>