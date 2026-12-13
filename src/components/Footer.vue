<template>
  <div class="footer">
    <div class="content">
      <div class="left">
        <p class="name">尚医通 · 预约挂号统一平台</p>
        <p>为患者提供便捷的医疗服务</p>
      </div>
      <div class="right">
        <p>服务热线：114</p>
        <p>服务时间：工作日 8:30 - 17:30</p>
      </div>
    </div>
    <div class="bottom">版权所有 © 尚医通（学习项目，数据为本地模拟数据）</div>
  </div>
</template>

<style scoped lang="scss">
.footer {
  margin-top: 40px;
  background-color: #f5f5f5;
  padding: 25px 0;
  color: #666;
  font-size: 13px;

  .content {
    width: 1200px;
    margin: 0 auto;
    display: flex;
    justify-content: space-between;

    .name {
      font-size: 15px;
      font-weight: bold;
      color: #333;
      margin-bottom: 6px;
    }
  }

  .bottom {
    text-align: center;
    margin-top: 18px;
    color: #999;
  }
}
</style>