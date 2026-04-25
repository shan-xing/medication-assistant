# CODEX HANDOFF：慢病用药小管家

## 1. 项目基本信息

- 项目名称：慢病用药小管家
- 项目路径：`D:\ai_web_app`
- 技术栈：
  - Next.js App Router
  - TypeScript
  - Tailwind CSS
  - shadcn/ui
  - lucide-react
  - Recharts
- 当前运行方式：
  - 开发：`npm run dev`
  - 生产构建：`npm run build`
  - lint：`npm run lint`
- 当前后端状态：
  - 未接入 Supabase Auth
  - 未创建数据库
  - 未写 SQL migration
  - 未配置 RLS
  - 未接入真实 Storage
  - 未接入真实邮箱/手机号登录
- 当前数据来源：
  - `src/lib/mockData.ts` 提供初始样例数据
  - `src/lib/dataStore.ts` 统一封装 localStorage 读写
  - localStorage key 当前为 `chronic-med-manager-demo-state-v2`
  - 页面不应直接散写复杂 localStorage 逻辑
- 当前定位：
  - 48 小时 AI 产品经理面试可提交网页 Demo
  - 目标是本地可运行、可部署到 Vercel、可完整演示产品闭环

## 2. 当前已经完成的页面和路由

### `/`

- 文件：`src/app/page.tsx`
- 状态：已存在。
- 当前逻辑：根路径跳转到 `/login`。

### `/login`

- 文件：`src/app/login/page.tsx`
- 状态：已完成基础体验。
- 当前能力：
  - 输入手机号或邮箱。
  - “登录并进入”写入 `demoUser`，进入 `/dashboard`。
  - “跳过登录，先体验”写入 guest 模式，进入 `/dashboard`。
- 注意：
  - 这是前端模拟登录，不接真实 Auth。

### `/onboarding`

- 文件：`src/app/onboarding/page.tsx`
- 状态：已完成基础引导。
- 当前能力：
  - 三步引导：基础信息、慢病类型、添加第一个药品。
  - 每一步可跳过。
  - 完成后写入 onboarding 状态并进入首页。
  - 如果填写第一个药品，会保存到 localStorage。

### `/dashboard`

- 文件：`src/app/dashboard/page.tsx`
- 状态：核心演示页，已完成主要闭环。
- 当前能力：
  - 生成并展示今日服药任务。
  - 点击“已服用”后更新任务状态、完成率、库存、服药记录和提醒中心。
  - 支持“漏服/跳过”并填写原因。
  - 展示 Hero 总览、四个核心问题卡片、药量/复诊概览、今日任务、提醒中心、快捷操作。
- 注意：
  - 这是面试最重要页面，后续改动要谨慎。

### `/medications`

- 文件：`src/app/medications/page.tsx`
- 状态：已完成基础列表和停用能力。
- 当前能力：
  - 展示所有药品。
  - 展示库存、每日消耗、预计剩余天数、状态。
  - 支持停用药品。
  - 停用后不会继续生成待完成任务。

### `/medications/new`

- 文件：`src/app/medications/new/page.tsx`
- 状态：已完成可用表单。
- 当前能力：
  - 添加药品名称、规格、库存、单位、剂量、服药时间、说明、低库存阈值、备注。
  - 保存后写入 localStorage 并返回用药计划页。
  - 新药品可参与今日任务生成。

### `/logs`

- 文件：`src/app/logs/page.tsx`
- 状态：已完成基础记录页。
- 当前能力：
  - 展示历史服药记录。
  - 支持日期筛选。
  - 展示近 7 天 / 30 天完成率。
  - 用 Recharts 展示近 7 天趋势。
  - 支持显示已服用、漏服、跳过和原因。

### `/refill`

- 文件：`src/app/refill/page.tsx`
- 状态：已完成药量与复诊主闭环。
- 当前能力：
  - A. 药量概览：展示库存、每日消耗、预计剩余天数、补充库存。
  - B. 复诊续方：展示最近复诊、下次复诊、距离复诊天数，支持修改下次复诊和完成复诊后设置下一次。
  - C. 处方记录：展示处方留存信息，并跳转录入新处方。

### `/prescriptions/new`

- 文件：`src/app/prescriptions/new/page.tsx`
- 状态：已完成本地预览式处方录入。
- 当前能力：
  - 自定义上传卡片。
  - 选择图片后预览。
  - 支持更换图片、删除图片。
  - 支持慢病类型、线上/线下复诊方式、医院/平台、医生、复诊日期、备注。
  - 保存后写入 localStorage 并跳转 `/refill`。
  - 保存处方时，慢病类型会同步进入个人中心慢病类型列表。
- 注意：
  - 不做真实上传。
  - 图片使用 `URL.createObjectURL`，刷新后预览 URL 可能失效，这是当前无 Storage 的预期限制。

### `/profile`

- 文件：`src/app/profile/page.tsx`
- 状态：已完成基础个人中心。
- 当前能力：
  - 基本资料编辑。
  - 未登录模式提示，可在此输入手机号/邮箱登录/注册。
  - 慢病类型展示。
  - 提醒偏好可编辑并保存到 localStorage。
  - 家属协助可填写姓名、手机号、关系并保存。
  - 隐私与免责声明。
  - 重置演示数据。

## 3. 当前核心组件

### `AppShell`

- 文件：`src/components/layout/AppShell.tsx`
- 使用位置：除 `/login`、`/onboarding` 外的主要业务页面。
- 作用：统一桌面 Sidebar、移动端底部导航、页面主内容区域和标题说明。

### `Sidebar`

- 文件：`src/components/layout/Sidebar.tsx`
- 使用位置：`AppShell`
- 作用：桌面端主导航。
- 当前导航：首页、用药计划、服药记录、药量与复诊、录入处方、个人中心。

### `MobileBottomNav`

- 文件：`src/components/layout/MobileBottomNav.tsx`
- 使用位置：`AppShell`
- 作用：移动端底部导航。
- 当前入口：首页、用药、记录、复诊、我的。

### `TodayTaskCard`

- 文件：`src/components/dashboard/TodayTaskCard.tsx`
- 使用位置：`/dashboard`
- 作用：展示单条今日服药任务。
- 当前能力：
  - 已服用。
  - 漏服/跳过 Dialog。
  - 原因填写。
  - 状态展示。

### `ReminderCenter`

- 文件：`src/components/dashboard/ReminderCenter.tsx`
- 使用位置：`/dashboard`
- 作用：统一展示今日待服药、药量不足、复诊提醒、近期漏服提醒。

### `ReminderItem`

- 文件：`src/components/dashboard/ReminderItem.tsx`
- 使用位置：`ReminderCenter`
- 作用：单条提醒项，包含优先级、说明和操作按钮。

### `CompletionRateCard`

- 文件：`src/components/dashboard/CompletionRateCard.tsx`
- 使用位置：`/dashboard`
- 作用：展示今日完成率、已完成、待完成、漏服/跳过数量。

### `MedicationCard`

- 文件：`src/components/medications/MedicationCard.tsx`
- 使用位置：`/medications`
- 作用：展示药品名称、规格、库存、每日消耗、剩余天数、低库存状态、停用按钮。

### `RefillMedicationCard`

- 文件：`src/components/refill/RefillMedicationCard.tsx`
- 使用位置：`/refill`
- 作用：展示药量概览并提供补充库存输入。

### `PrescriptionCard`

- 文件：`src/components/refill/PrescriptionCard.tsx`
- 使用位置：`/refill`
- 作用：展示处方留存记录，包括图片缩略图或占位、医院/平台/医生/日期/备注。

### `EmptyState`

- 文件：`src/components/shared/EmptyState.tsx`
- 使用位置：用药计划等空状态场景。
- 作用：统一空状态展示和行动入口。

### `StatCard`

- 文件：`src/components/shared/StatCard.tsx`
- 使用位置：`/dashboard`
- 作用：通用统计卡片。

## 4. 已修改或新增文件清单

说明：当前目录不是 git 仓库，无法使用 `git diff` / `git status` 获得真实变更记录。以下基于当前文件结构和开发过程整理。

### 新增/文档文件

- `README.md`
- `SUBMISSION.md`
- `DEPLOY_CHECKLIST.md`
- `CODEX_HANDOFF.md`
- `.env.local.example`

### 关键逻辑文件

- `src/lib/types.ts`
- `src/lib/mockData.ts`
- `src/lib/dataStore.ts`
- `src/lib/utils.ts`

### 页面文件

- `src/app/page.tsx`
- `src/app/layout.tsx`
- `src/app/globals.css`
- `src/app/login/page.tsx`
- `src/app/onboarding/page.tsx`
- `src/app/dashboard/page.tsx`
- `src/app/medications/page.tsx`
- `src/app/medications/new/page.tsx`
- `src/app/logs/page.tsx`
- `src/app/refill/page.tsx`
- `src/app/prescriptions/new/page.tsx`
- `src/app/profile/page.tsx`

### 布局组件

- `src/components/layout/AppShell.tsx`
- `src/components/layout/Sidebar.tsx`
- `src/components/layout/MobileBottomNav.tsx`

### 业务组件

- `src/components/dashboard/TodayTaskCard.tsx`
- `src/components/dashboard/ReminderCenter.tsx`
- `src/components/dashboard/ReminderItem.tsx`
- `src/components/dashboard/CompletionRateCard.tsx`
- `src/components/medications/MedicationCard.tsx`
- `src/components/refill/RefillMedicationCard.tsx`
- `src/components/refill/PrescriptionCard.tsx`
- `src/components/shared/EmptyState.tsx`
- `src/components/shared/StatCard.tsx`

### shadcn/ui 组件

- `src/components/ui/alert.tsx`
- `src/components/ui/badge.tsx`
- `src/components/ui/button.tsx`
- `src/components/ui/card.tsx`
- `src/components/ui/dialog.tsx`
- `src/components/ui/input.tsx`
- `src/components/ui/label.tsx`
- `src/components/ui/progress.tsx`
- `src/components/ui/select.tsx`
- `src/components/ui/separator.tsx`
- `src/components/ui/tabs.tsx`
- `src/components/ui/textarea.tsx`

### 样式相关

- `src/app/globals.css`
- `components.json`
- `postcss.config.mjs`

## 5. 当前产品范围

当前仍是 MVP 原型 / 面试作品 Demo：

- 不接 Supabase
- 不写 SQL
- 不配置 RLS
- 不接真实 Storage
- 不接真实登录
- 不做真实短信提醒
- 不做真实微信提醒
- 不做真实邮件提醒
- 不做 OCR
- 不自动识别处方
- 不自动生成用药计划
- 不推荐药品
- 不调整剂量
- 不审核处方
- 继续使用 mock 数据和 localStorage
- 页面目标是本地跑通、可构建、可部署到 Vercel、可演示完整产品闭环

## 6. 当前未完成事项 / 待整改事项

### TODO 1：首页视觉回归检查

- 问题位置：`/dashboard`
- 当前问题：第 5 阶段刚做过较大首页排版整改，需要人工重新验收视觉层级。
- 需要修改成什么：确保 Hero 无重复标题、三个指标横向展示、四个核心问题卡片紧凑、快捷操作按钮像可点击按钮。
- 涉及文件：
  - `src/app/dashboard/page.tsx`
  - `src/components/dashboard/TodayTaskCard.tsx`
  - `src/components/dashboard/CompletionRateCard.tsx`
  - `src/components/dashboard/ReminderItem.tsx`
- 验收标准：
  - `/dashboard` 首屏信息清楚。
  - 没有大面积空白。
  - “什么时候吃”以去重时间胶囊展示。
  - “药还够不够”显示有业务意义的信息。

### TODO 2：漏服/跳过完整手测

- 问题位置：`/dashboard`、`/logs`、提醒中心。
- 当前问题：已实现漏服/跳过 Dialog 和记录写入，但需要手动验收完整路径。
- 需要修改成什么：如果发现原因未展示、提醒未更新或完成率异常，需要修正 dataStore 和记录页。
- 涉及文件：
  - `src/components/dashboard/TodayTaskCard.tsx`
  - `src/app/dashboard/page.tsx`
  - `src/app/logs/page.tsx`
  - `src/lib/dataStore.ts`
- 验收标准：
  - 点击“漏服/跳过”后能选择状态、填写原因、保存。
  - `/logs` 能看到记录和原因。
  - 完成率不把漏服/跳过算作已完成。
  - 提醒中心近期未完成记录能更新。

### TODO 3：处方图片刷新后的体验风险

- 问题位置：`/prescriptions/new`、`/refill`
- 当前问题：图片预览使用 `URL.createObjectURL`，刷新后可能失效。
- 需要修改成什么：若面试演示要求刷新后仍显示图片，应改为 Base64 存 localStorage，或接入真实 Storage。当前阶段不建议接真实 Storage。
- 涉及文件：
  - `src/app/prescriptions/new/page.tsx`
  - `src/components/refill/PrescriptionCard.tsx`
  - `src/lib/dataStore.ts`
- 验收标准：
  - 当前无刷新演示时可以接受。
  - 如需刷新后保留图片，需要另开任务处理。

### TODO 4：个人中心保存逻辑手测

- 问题位置：`/profile`
- 当前问题：提醒偏好、家属协助、基本资料都已可编辑，但需要人工确认保存后刷新是否保留。
- 需要修改成什么：如某个字段刷新后未保留，应检查对应 `updateProfile`、`updateFamilyContact`、`updateNotificationSettings`。
- 涉及文件：
  - `src/app/profile/page.tsx`
  - `src/lib/dataStore.ts`
- 验收标准：
  - 保存资料后刷新仍保留。
  - 保存提醒偏好后刷新仍保留。
  - 保存家属关系后刷新仍保留。

### TODO 5：移动端 390px 宽度验收

- 问题位置：全站，重点 `/dashboard`、`/refill`、`/profile`、`/prescriptions/new`。
- 当前问题：已按响应式布局编写，但 agent-browser 工具不可用，尚未完成真实截图级验收。
- 需要修改成什么：在浏览器 DevTools 模拟 390px 宽度，检查是否有横向滚动、按钮遮挡、图表溢出。
- 涉及文件：
  - `src/app/globals.css`
  - `src/components/layout/AppShell.tsx`
  - 各页面文件
- 验收标准：
  - 无横向滚动。
  - 底部导航不遮挡主要按钮。
  - 表单输入框宽度正常。
  - 图表不溢出。

### TODO 6：用户可见文案最终检查

- 问题位置：全站。
- 当前问题：第 5 阶段已清理 UI 中“面试演示版 / 本地数据 / Demo”等文案，但需人工复查页面。
- 需要修改成什么：产品 UI 不应反复暴露 Demo 感；README / SUBMISSION 可以保留演示说明。
- 涉及文件：
  - `src/app/*`
  - `src/components/*`
  - `README.md`
  - `SUBMISSION.md`
- 验收标准：
  - 用户界面无“面试演示版 / 本地数据 / 本 Demo”等不适合真实产品的文案。
  - `/profile` 和 `/prescriptions/new` 保留免责声明。

## 7. 设计原则

- 面向慢病患者和中老年用户。
- 字号更大，按钮更容易点击。
- 信息密度适中，不做后台管理系统感。
- 操作路径短，核心任务尽量 1-2 步完成。
- 首页突出：
  - 今日任务
  - 药量预警
  - 复诊续方
  - 提醒中心
- 处方、药品库存、复诊续方之间要形成业务闭环：
  - 录入处方
  - 根据处方手动维护药品
  - 每日打卡扣减库存
  - 库存不足触发提醒
  - 复诊续方后补充库存
- 不做炫技动画。
- 不做复杂交互。
- 不为了美观牺牲可读性。
- 不出现诊断、推荐药品、调整剂量、审核处方等暗示。

## 8. 下一位 Codex 继续工作时的建议步骤

### 第一步：检查关键文件

先读：

- `src/lib/types.ts`
- `src/lib/mockData.ts`
- `src/lib/dataStore.ts`
- `src/app/dashboard/page.tsx`
- `src/components/dashboard/TodayTaskCard.tsx`
- `src/app/profile/page.tsx`
- `src/app/prescriptions/new/page.tsx`
- `src/app/refill/page.tsx`

重点确认：

- localStorage 数据结构。
- `markTaskAsTaken` 和 `markTaskAsMissedOrSkipped`。
- 处方保存是否同步慢病类型。
- 个人中心设置保存逻辑。

### 第二步：优先人工验收并微调页面

建议按顺序检查：

1. `/login`
2. `/dashboard`
3. `/logs`
4. `/medications`
5. `/medications/new`
6. `/refill`
7. `/prescriptions/new`
8. `/profile`

如需修改，优先改页面和小组件，不要重写 dataStore。

### 第三步：运行命令

每轮修改后运行：

```bash
npm run lint
npm run build
```

如需本地预览：

```bash
npm run dev
```

### 第四步：验收路径

完整演示路径：

```text
/login
→ 登录并进入 / 或 跳过登录，先体验
→ /dashboard
→ 点击一个今日任务“已服用”
→ 点击另一个今日任务“漏服/跳过”并填写原因
→ /logs 查看新增记录
→ /medications/new 添加药品
→ /medications 查看新药品
→ /refill 补充库存
→ /prescriptions/new 录入处方
→ /refill 查看处方记录
→ /profile 修改提醒偏好、家属信息、重置演示数据
```

### 第五步：更新文档

如果改动影响演示路径或产品边界，同步更新：

- `README.md`
- `SUBMISSION.md`
- `DEPLOY_CHECKLIST.md`
- `CODEX_HANDOFF.md`

## 9. 本地运行和验收命令

### 开发运行

```bash
npm run dev
```

默认访问：

```text
http://localhost:3000/login
```

### Lint

```bash
npm run lint
```

最近一次运行状态：通过。

### 构建

```bash
npm run build
```

最近一次运行状态：通过。

### 已知 warning / error

- 当前无已知 TypeScript / lint / build 阻塞问题。
- 处方图片刷新后可能失效，原因是当前没有真实 Storage，使用的是浏览器对象 URL。
- 当前目录不是 git 仓库，`git status` 无法使用。

## 10. 风险提示

### 页面样式被大幅改坏

首页、药量与复诊页、个人中心现在承担主要演示价值，不建议大幅重构布局。后续只做局部微调。

### 路由断裂

App Router 路由依赖 `src/app/**/page.tsx`。改目录或移动文件前要确认路由仍存在。

### localStorage 数据结构不兼容

`dataStore.ts` 有 `ensureShape` 兼容旧数据，但如果新增字段过多，仍可能出现旧 localStorage 数据缺字段。必要时升级 `STORAGE_KEY`。

### mockData 和 dataStore 不一致

新增类型字段时要同时更新：

- `types.ts`
- `mockData.ts`
- `dataStore.ts`

否则首次初始化或 reset 后可能缺字段。

### 移动端适配问题

底部导航固定在底部，页面主内容依赖 `AppShell` 的 `pb-32` 留白。新增固定底部按钮时要避免被遮挡。

### 登录跳转逻辑问题

当前登录是前端模拟：

- `setDemoUser` 设置 `authMode: "loggedIn"`
- `setGuestMode` 设置 `authMode: "guest"`
- `/profile` 根据 `authMode` 显示登录/注册入口

不要误以为这是真实 Auth。

### 处方图片持久化问题

当前图片预览 URL 不适合长期保存。若要真正持久化，未来应改为：

- Base64 临时持久化，或
- Supabase Storage，或
- 其他对象存储

当前阶段不要接真实 Storage。
