# 面试提交说明

## 一句话介绍产品

「慢病用药小管家」帮助慢病患者把线上复诊后的用药计划、库存、处方和复诊提醒串成一个连续管理闭环。

## 面试官打开链接后建议看的 5 个点

- 首页今日用药任务
- 点击“已服用”后的库存扣减和记录生成
- 用药提醒中心
- 药量与复诊页
- 处方录入和留存

## 推荐演示路径

```text
/login
→ 输入手机号或邮箱进入演示账户
→ /dashboard 查看今日任务
→ 点击一个任务的“已服用”
→ 查看今日完成率变化和提醒中心更新
→ /logs 查看新增服药记录
→ /medications/new 添加一个新药品
→ /medications 查看新药品
→ /refill 给低库存药品补充库存
→ /prescriptions/new 录入一条处方
→ /refill 查看新增处方记录
→ /profile 重置演示数据
```

## 当前版本边界

- 不提供诊断
- 不推荐药品
- 不调整剂量
- 不审核处方
- 不接真实数据库
- 不接真实上传
- 数据仅保存在本地浏览器

## 后续可扩展方向

- Supabase Auth
- PostgreSQL 数据持久化
- Storage 处方图片上传
- 家属协助提醒
- 浏览器通知
- 复诊前提醒
- 数据隐私和权限隔离

## Vercel 部署步骤

### 方式 A：GitHub + Vercel

1. 将项目推送到 GitHub。
2. 在 Vercel 导入该 GitHub 仓库。
3. Framework Preset 选择 Next.js。
4. 不需要配置环境变量。
5. 点击 Deploy。
6. 部署完成后复制 Production URL。

### 方式 B：Vercel CLI

如果本机已经登录 Vercel，可以执行：

```bash
npm install -g vercel
vercel
vercel --prod
```

不要假设本机已经登录；如果 CLI 提示登录，按提示完成授权后再部署。
