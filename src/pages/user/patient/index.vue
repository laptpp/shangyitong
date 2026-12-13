<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { User } from '@element-plus/icons-vue'
import { regionData, CodeToText, TextToCode } from 'element-china-area-data'
import {
  reqPatientList,
  reqCertTypeList,
  reqSavePatient,
  reqUpdatePatient,
  reqRemovePatient
} from '@/api/user'
import type { PatientInfo, CertType } from '@/api/user/type'

interface PatientForm {
  id: string
  name: string
  certificatesType: string
  certificatesNo: string
  sex: number
  birthdate: string
  phone: string
  isMarry: number
  isInsure: number
  address: string[]
  fullAddress: string
}

const patientList = ref<PatientInfo[]>([])
const certTypes = ref<CertType[]>([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const formRef = ref<FormInstance>()

const emptyForm = (): PatientForm => ({
  id: '',
  name: '',
  certificatesType: '10',
  certificatesNo: '',
  sex: 1,
  birthdate: '',
  phone: '',
  isMarry: 0,
  isInsure: 1,
  address: [],
  fullAddress: ''
})
const form = reactive<PatientForm>(emptyForm())

// 自定义校验：姓名汉字、证件号按证件类型、手机号格式
const checkName = (_rule: unknown, value: string, callback: (e?: Error) => void) => {
  if (!/^[\u4e00-\u9fa5]{2,6}$/.test(value)) {
    callback(new Error('姓名须为2-6个汉字'))
  } else callback()
}
const checkNo = (_rule: unknown, value: string, callback: (e?: Error) => void) => {
  if (!value) return callback(new Error('请输入证件号码'))
  if (form.certificatesType === '10' && !/^\d{17}[\dXx]$/.test(value)) {
    return callback(new Error('身份证号码格式不正确'))
  }
  callback()
}
const checkPhone = (_rule: unknown, value: string, callback: (e?: Error) => void) => {
  if (!/^1\d{10}$/.test(value)) {
    callback(new Error('手机号格式不正确'))
  } else callback()
}

const rules: FormRules = {
  name: [{ validator: checkName, trigger: 'blur' }],
  certificatesNo: [{ validator: checkNo, trigger: 'blur' }],
  phone: [{ validator: checkPhone, trigger: 'blur' }],
  birthdate: [{ required: true, message: '请选择出生日期', trigger: 'change' }],
  address: [
    { required: true, type: 'array', message: '请选择省市区', trigger: 'change' }
  ],
  fullAddress: [{ required: true, message: '请输入详细地址', trigger: 'blur' }]
}

const getPatients = async () => {
  const result = await reqPatientList()
  if (result.code === 200) patientList.value = result.data
}

const getCertTypes = async () => {
  const result = await reqCertTypeList()
  if (result.code === 200) certTypes.value = result.data
}

// 打开添加对话框
const openAdd = () => {
  isEdit.value = false
  Object.assign(form, emptyForm())
  dialogVisible.value = true
  nextTick(() => formRef.value?.clearValidate())
}

// 打开修改对话框：把已有就诊人回填进表单，地址汉字转回区域码
const openEdit = (item: PatientInfo) => {
  isEdit.value = true
  Object.assign(form, emptyForm(), {
    id: item.id,
    name: item.name,
    certificatesType: item.certificatesType,
    certificatesNo: item.certificatesNo,
    sex: item.sex,
    birthdate: item.birthdate,
    phone: item.phone,
    isMarry: item.isMarry,
    isInsure: item.isInsure,
    fullAddress: item.param.fullAddress
  })
  const province = TextToCode[item.param.provinceString]
  const city = province?.[item.param.cityString]
  const district = city?.[item.param.districtString]
  form.address = district ? [province.code, city.code, district.code] : []
  dialogVisible.value = true
  nextTick(() => formRef.value?.clearValidate())
}

// 提交：地址区域码转汉字，拼成服务器要的 param 结构
const submit = () => {
  formRef.value?.validate(async (valid) => {
    if (!valid) return
    const [p, c, d] = form.address
    const data: PatientInfo = {
      id: form.id,
      name: form.name,
      certificatesType: form.certificatesType,
      certificatesNo: form.certificatesNo,
      sex: form.sex,
      birthdate: form.birthdate,
      phone: form.phone,
      isMarry: form.isMarry,
      isInsure: form.isInsure,
      param: {
        certificatesTypeString:
          certTypes.value.find((t) => t.value === form.certificatesType)?.name ?? '',
        provinceString: CodeToText[p],
        cityString: CodeToText[c],
        districtString: CodeToText[d],
        fullAddress: form.fullAddress
      }
    }
    const result = isEdit.value
      ? await reqUpdatePatient(data)
      : await reqSavePatient(data)
    if (result.code === 200) {
      ElMessage.success(isEdit.value ? '修改成功' : '添加成功')
      dialogVisible.value = false
      getPatients()
    } else {
      ElMessage.error(result.message)
    }
  })
}

const remove = async (item: PatientInfo) => {
  const result = await reqRemovePatient(item.id)
  if (result.code === 200) {
    ElMessage.success('删除成功')
    getPatients()
  } else {
    ElMessage.error(result.message)
  }
}

onMounted(() => {
  getPatients()
  getCertTypes()
})
</script>

<template>
  <div class="patient">
    <div class="header">
      <h2>就诊人管理</h2>
      <el-button type="success" :icon="User" @click="openAdd">添加就诊人</el-button>
    </div>

    <div class="cards">
      <div v-for="item in patientList" :key="item.id" class="card">
        <div class="card-header">
          <span class="insure">{{ item.isInsure === 1 ? '医保' : '自费' }}</span>
          <span class="name">{{ item.name }}</span>
          <span class="ops">
            <el-button link type="primary" size="small" @click="openEdit(item)">
              修改
            </el-button>
            <el-popconfirm
              title="确认删除该就诊人？"
              confirm-button-text="确定"
              cancel-button-text="取消"
              @confirm="remove(item)"
            >
              <template #reference>
                <el-button link type="danger" size="small">删除</el-button>
              </template>
            </el-popconfirm>
          </span>
        </div>
        <table class="info">
          <tr><td>证件类型：</td><td>{{ item.param.certificatesTypeString }}</td></tr>
          <tr><td>证件号码：</td><td>{{ item.certificatesNo }}</td></tr>
          <tr><td>用户性别：</td><td>{{ item.sex === 1 ? '男' : '女' }}</td></tr>
          <tr><td>出生日期：</td><td>{{ item.birthdate }}</td></tr>
          <tr><td>手机号码：</td><td>{{ item.phone }}</td></tr>
          <tr><td>婚姻状况：</td><td>{{ item.isMarry === 1 ? '已婚' : '未婚' }}</td></tr>
          <tr>
            <td>当前住址：</td>
            <td>{{ item.param.provinceString }}/{{ item.param.cityString }}/{{ item.param.districtString }}</td>
          </tr>
          <tr><td>详细地址：</td><td>{{ item.param.fullAddress }}</td></tr>
        </table>
      </div>
      <p v-if="!patientList.length" class="empty">当前账号下暂无就诊人</p>
    </div>

    <!-- 添加 / 修改就诊人对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '修改就诊人' : '添加就诊人'"
      width="520px"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="证件类型" prop="certificatesType">
          <el-select v-model="form.certificatesType">
            <el-option
              v-for="t in certTypes"
              :key="t.value"
              :label="t.name"
              :value="t.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="证件号码" prop="certificatesNo">
          <el-input v-model="form.certificatesNo" placeholder="请输入证件号码" />
        </el-form-item>
        <el-form-item label="性别" prop="sex">
          <el-radio-group v-model="form.sex">
            <el-radio :value="1">男</el-radio>
            <el-radio :value="0">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="出生日期" prop="birthdate">
          <el-date-picker
            v-model="form.birthdate"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择出生日期"
          />
        </el-form-item>
        <el-form-item label="手机号码" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入手机号码" />
        </el-form-item>
        <el-form-item label="婚姻状况" prop="isMarry">
          <el-radio-group v-model="form.isMarry">
            <el-radio :value="1">已婚</el-radio>
            <el-radio :value="0">未婚</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="医保类型" prop="isInsure">
          <el-radio-group v-model="form.isInsure">
            <el-radio :value="1">医保</el-radio>
            <el-radio :value="0">自费</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-cascader
            v-model="form.address"
            :options="regionData"
            placeholder="请选择省/市/区"
          />
        </el-form-item>
        <el-form-item label="详细地址" prop="fullAddress">
          <el-input v-model="form.fullAddress" placeholder="请输入详细地址" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submit">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
// 老式网站风格：直角表格卡片、实线边框
.patient {
  border: 1px solid #ddd;

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 15px;
    background-color: #f5f5f5;
    border-bottom: 1px solid #ddd;

    h2 {
      font-size: 16px;
      font-weight: bold;
    }
  }

  .cards {
    display: flex;
    flex-wrap: wrap;
    gap: 15px;
    padding: 15px;
  }

  .card {
    width: calc(33.33% - 10px);
    border: 1px solid #ccc;

    .card-header {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      background-color: #e5e5e5;
      border-bottom: 1px solid #ccc;

      .insure {
        padding: 0 5px;
        background-color: #fff;
        font-size: 12px;
      }

      .name {
        font-size: 15px;
        font-weight: bold;
      }

      .ops {
        margin-left: auto;
        display: flex;
        gap: 4px;
      }
    }

    .info {
      width: 100%;
      font-size: 12px;
      color: #666;

      td {
        padding: 5px 10px;
        border-bottom: 1px solid #eee;
        vertical-align: top;

        &:first-child {
          width: 70px;
          color: #999;
          white-space: nowrap;
        }
      }
    }
  }

  .empty {
    padding: 20px;
    color: #999;
  }

  // 对话框与表单控件统一老式直角
  :deep(.el-dialog) {
    border-radius: 0;
  }

  :deep(.el-input__wrapper),
  :deep(.el-select__wrapper) {
    border-radius: 0;
  }

  :deep(.el-button) {
    border-radius: 0;
  }
}
</style>