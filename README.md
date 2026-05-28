# 杭州银行 OpenHarmony 设备统一监控方案演示

基于 Vite + React + TypeScript 构建的前端 Demo，模拟杭州银行智慧厅堂 OpenHarmony 终端设备的统一监控平台。

## 技术栈

- **框架**：React 19 + TypeScript
- **构建工具**：Vite 6
- **UI 组件库**：HeroUI v3
- **样式**：Tailwind CSS v4
- **动画**：Framer Motion

## 快速启动

### 环境要求

- Node.js >= 18
- npm >= 9

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

启动后访问 [http://localhost:5173](http://localhost:5173)

如需指定端口：

```bash
npx vite --port 5200
```

### 构建生产包

```bash
npm run build
```

构建产物输出至 `dist/` 目录。

### 预览生产包

```bash
npm run preview
```

## 功能模块

| 模块 | 说明 |
|------|------|
| 监控总览 | 全行网点状态看板，支持按严重/警告/正常分类筛选 |
| 数据采集链路 | 端到端数据采集链路拓扑图及节点状态 |
| 告警中心 | P0–P3 分级告警泳道，显示处理状态和负责人 |
| 网点详情 · 设备概览 | 单设备进程列表、硬件层状态、应用层指标 |
| 网点详情 · 应用概览 | 应用健康评分、崩溃率、业务流程表 |
| 网点详情 · 日志概览 | USB 生命周期日志树，支持关键词搜索和 INFO/WARN/ERROR 筛选 |

## 项目结构

```
src/
├── App.tsx              # 路由与整体布局
├── index.css            # 全局样式 + ty-* CSS Token
├── main.tsx             # 入口
├── components/
│   └── UsbLifecycleView.tsx   # 日志概览组件
├── data/
│   ├── branchData.ts    # 网点与应用 Mock 数据
│   ├── mockData.ts      # 设备与告警 Mock 数据
│   ├── pipelineData.ts  # 链路拓扑 Mock 数据
│   └── usbLifecycleData.ts    # USB 日志 Mock 数据
└── views/
    ├── DashboardView.tsx
    ├── AlertCenterView.tsx
    ├── BranchDetailView.tsx
    ├── DeviceDetailView.tsx
    └── PipelineView.tsx
```
