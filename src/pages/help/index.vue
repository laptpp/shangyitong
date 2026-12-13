<script setup lang="ts">
const questions = [
  {
    q: '如何预约挂号？',
    a: '在首页按等级、地区或搜索找到医院，进入"预约挂号"，选择科室和就诊日期，点击有号源的时段，选择就诊人后提交订单即可。订单生成后请在挂号订单页完成支付。'
  },
  {
    q: '如何取消预约（退号）？',
    a: '进入会员中心 → 挂号订单，或在医院页面点击"查询/取消挂号"，找到对应订单点击"取消预约"，确认后号源会退回。已支付订单在退号截止时间前取消可退费，逾期不可办理。'
  },
  {
    q: '为什么挂号前需要实名认证和添加就诊人？',
    a: '预约挂号实行实名制。请先在会员中心 → 实名认证完成本人认证，再在就诊人管理中添加实际就诊人的真实姓名和证件号码，信息填写错误将无法取号就诊。'
  },
  {
    q: '收不到登录验证码怎么办？',
    a: '本平台为学习项目，验证码由本地服务直接返回并自动填入输入框，不会发送真实短信。直接点击登录即可。'
  },
  {
    q: '就诊当天如何取号？',
    a: '就诊当天请在订单详情标注的取号截止时间前，携带预约时使用的有效身份证件到医院窗口或自助机取号，未按时取号视为爽约，该号不退不换。'
  },
  {
    q: '支付二维码扫不了怎么办？',
    a: '本平台的微信支付为本地模拟，二维码下方提供"模拟扫码支付"链接，点击即可完成支付，无需真实扫码。'
  },
  {
    q: '还有其他问题？',
    a: '登录后可在会员中心 → 意见反馈中提交问题描述和联系方式，我们会在工作日 8:30 - 17:30 处理。也可拨打服务热线 114。'
  }
]
</script>

<template>
  <div class="help">
    <div class="header">
      <h2>帮助中心</h2>
    </div>
    <div class="body">
      <div v-for="(item, index) in questions" :key="index" class="item">
        <p class="q">{{ index + 1 }}. {{ item.q }}</p>
        <p class="a">{{ item.a }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
// 老式网站风格：直角边框面板
.help {
  width: 1200px;
  margin: 25px auto;
  border: 1px solid #ddd;

  .header {
    padding: 12px 15px;
    border-bottom: 1px solid #ddd;
    background-color: #f5f5f5;

    h2 {
      font-size: 18px;
      font-weight: bold;
    }
  }

  .body {
    padding: 5px 20px;

    .item {
      padding: 15px 0;
      border-bottom: 1px dashed #ddd;

      &:last-child {
        border-bottom: none;
      }

      .q {
        font-size: 14px;
        font-weight: bold;
        color: #333;
        margin-bottom: 8px;
      }

      .a {
        font-size: 13px;
        color: #666;
        line-height: 1.8;
        padding-left: 18px;
      }
    }
  }
}
</style>