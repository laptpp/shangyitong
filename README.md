# 尚医通 · 预约挂号前端

一个医院预约挂号网站的前端项目，附带一个零框架的本地 Node 后端，克隆下来装好依赖就能跑，不需要数据库和外部服务。

## 运行

需要 Node.js 20 以上版本。

```bash
npm install
npm run dev
```

打开 http://localhost:5173 即可。`npm run dev` 会通过 vite 插件自动拉起本地后端（端口 3333），前端的 `/api` 请求经 vite 代理转发过去，不用单独启动。

其他命令：

```bash
npm run build    # 类型检查 + 打包，产物在 dist/
npm run server   # 只启动后端（一般用不到）
```

## 使用说明

- 登录：点右上角登录，输入手机号获取验证码，验证码会自动回填（本地没有接真实短信）；微信扫码登录也是本地模拟的，扫码页点确认即可。
- 挂号流程：首页选医院 → 科室 → 选日期和号源 → 选就诊人 → 提交订单 → 扫码支付（同样是本地模拟，扫码页点确认付款）。
- 就诊人管理、实名认证、订单查询/取消在登录后的用户中心里。
- 后端数据存在内存里，重启后订单、号源扣减会重置；登录态和上传的证件图片保存在 `server/users.json` 和 `server/uploads/`。

## 技术栈

Vue 3（script setup）+ TypeScript + Vite，路由 vue-router，状态管理 pinia，UI 组件 element-plus，请求 axios（二次封装在 `src/utils/request.ts`，自动带 token），样式 SCSS，路由切换进度条 nprogress，省市区级联数据 element-china-area-data。后端是原生 `node:http` 写的单文件服务，二维码用 qrcode 生成。

## 代码结构

```
src/
  api/          按模块划分的接口请求和返回类型（home/hospital/order/user）
  components/   公共组件：顶部导航、登录弹窗、倒计时
  pages/
    home/       首页：医院列表、搜索、等级/地区筛选
    hospital/   医院详情、科室、预约挂号三步（排班→就诊人→确认）、查询
    user/       用户中心：订单、就诊人、实名认证、帐号信息
  router/       路由表 + 登录鉴权守卫 + nprogress
  store/        pinia：医院详情缓存、用户信息
  utils/        axios 封装、表单校验规则
  types/        第三方库的类型补充
server/
  index.mjs     后端入口：所有接口的路由分发、登录、上传、微信扫码
  data.mjs      医院/科室/字典静态数据
  booking.mjs   排班号源、就诊人、订单、支付的业务逻辑
vite.config.ts  别名、/api 代理、自动启动后端的插件
```

## 备注

微信登录和微信支付没有对接真实开放平台，由本地后端扮演微信完成整个流程，方便离线演示。如果以后有真实后端，把 `vite.config.ts` 里代理的 target 换掉即可，接口 URL 和数据结构都是按真实服务的格式写的。