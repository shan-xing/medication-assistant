# 慢病用药小管家

「慢病用药小管家」是一个面向 AI 产品经理面试场景的高保真网页 Demo，聚焦慢性病患者在线复诊开药后的连续用药管理。

## 项目背景

慢病患者在线复诊开药后，常见问题包括忘记按时服药、药量不足才发现、重复购药、处方分散留存，以及“问诊、购药、用药、复诊续方”之间缺少连续管理工具。

## 产品定位

本产品面向慢病患者，提供用药计划、服药提醒、库存记录、处方留存和复诊提醒能力，帮助用户把每日服药、药量变化和复诊续方串成一个清楚的管理闭环。

## 核心功能

- Demo 登录
- 新用户引导
- 今日服药任务
- 服药打卡
- 库存扣减
- 服药记录
- 药量不足提醒
- 复诊提醒
- 处方留存
- 药量与复诊管理
- 家属协助轻量模块
- 演示数据重置

## 技术栈

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- lucide-react
- Recharts
- localStorage mock data

## 演示版说明

当前版本为 AI 产品经理面试演示版，使用 localStorage 模拟数据存储，不接入真实医疗系统、数据库或文件上传服务。

处方图片仅做本地预览和模拟保存，不上传到服务器。演示数据可以在个人中心重置。

## 合规说明

本产品仅用于用药计划管理、服药提醒、库存记录、处方留存和复诊提醒，不提供医疗诊断、处方审核或用药建议。

任何药物使用、剂量调整、停药或换药决策，均应遵循医生或药师的专业意见。

## 本地运行方式

```bash
npm install
npm run dev
npm run build
```

开发环境默认访问：

```text
http://localhost:3000/login
```

## 推荐演示路径

```text
/login
→ /dashboard
→ 点击“已服用”
→ /logs 查看记录
→ /medications/new 添加药品
→ /refill 补充库存
→ /prescriptions/new 录入处方
→ /profile 重置演示数据
```

## Vercel 部署说明

### 方式 A：GitHub + Vercel

1. 将项目推送到 GitHub。
2. 在 Vercel 导入该 GitHub 仓库。
3. Framework Preset 选择 Next.js。
4. 不需要配置环境变量。
5. 点击 Deploy。
6. 部署完成后复制 Production URL。

### 方式 B：Vercel CLI

如果本机已经安装并登录 Vercel CLI，可以执行：

```bash
npm install -g vercel
vercel
vercel --prod
```

如果尚未登录，需要先根据 CLI 提示完成 Vercel 登录。
