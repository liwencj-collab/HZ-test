# 设计规格：BranchDetailView log tab — USB 生命周期链路视图

**日期**: 2026-04-28  
**状态**: 待实现  
**范围**: `src/views/BranchDetailView.tsx` 的 `log` tab，以及新增数据文件 `src/data/usbLifecycleData.ts`

---

## 1. 背景与目标

### 1.1 现状
`BranchDetailView` 的 `log` tab 当前实现为简单日志列表 + 柱状图，无法体现 OpenHarmony 设备的系统级可观测能力。

### 1.2 目标
将 `log` tab 重构为 **USB 子系统生命周期链路视图**，按照系统启动的真实日志顺序，分阶段、分子流程展示 USB 模块从内核初始化到运行时监控的全过程。

数据来源：`系统日志设计及规则.xlsx` → `usb模块` sheet（81行）

---

## 2. 设计决策记录

| 决策点 | 选项 | 决定 |
|--------|------|------|
| 整体布局 | A水平管道 / **B垂直步骤器** / C时间轴 | **B — 左侧阶段导航 + 右侧日志面板** |
| 左侧导航层级 | A扁平3阶段 / **B两级Accordion** | **B — 阶段可展开，显示子流程** |
| 核心价值点展示 | A嵌入式横幅 / B诊断能力面板 / **C不做** | **C — 通过现有功能传达，无独立UI** |
| 模块范围 | **A仅USB** / B通用框架 | **A — USB专项视图** |

---

## 3. 数据模型

### 3.1 类型定义

```typescript
// src/data/usbLifecycleData.ts

export interface LogEntry {
  timestamp: number;   // 秒，如 0.139885
  message: string;     // 原始日志信息
  description: string; // 中文说明
  level: 'info' | 'warn' | 'error'; // 根据日志内容自动判断
}

export interface SubProcess {
  id: string;          // kebab-case，如 "usbcore-load"
  name: string;        // 显示名，如 "USB核心模块(usbcore)加载"
  logs: LogEntry[];
}

export interface LifecycleStage {
  id: string;          // kebab-case，如 "kernel-init"
  name: string;        // 显示名，如 "内核空间USB模块初始化"
  color: string;       // Tailwind color token，用于左侧边框和标题
  subProcesses: SubProcess[];
}
```

### 3.2 日志级别判断规则

日志内容包含以下关键词时标记为对应级别：

| 关键词 | 级别 |
|--------|------|
| `failed`, `error`, `err=`, `Failed` | `error` |
| `not found`, `SystemReadParam failed` | `warn` |
| 其余 | `info` |

### 3.3 数据内容（三个主阶段）

#### 阶段一：内核空间USB模块初始化（`kernel-init`，蓝色 `#3b82f6`）

| 子流程 | 条数 | 说明 |
|--------|------|------|
| USB核心模块(usbcore)加载 | 12 | 注册 usbfs/hub/rndis/rtl8150 等接口驱动 |
| EHCI控制器驱动加载 | 7 | USB 2.0 EHCI 驱动，注册总线 bus1 |
| USB设备检测 | 14 | 发现 Hub，设备枚举，分配设备号 |
| HID设备和输入事件创建 | 6 | 键盘/鼠标/系统控制 HID 节点建立 |

#### 阶段二：用户空间USB服务加载（`userspace-init`，紫色 `#a855f7`）

| 子流程 | 条数 | 说明 |
|--------|------|------|
| USB配置文件导入 | 4 | 含1条 warn（configfs 文件不存在）|
| USB Gadget配置 | 13 | 含多条 error（目录创建失败、链接删除失败）|
| USB Host服务启动 | 4 | usb_host PID 575 启动成功 |
| ttyusb_ability服务启动 | 3 | PID 637 启动成功 |
| USB参数访问尝试 | 3 | 3条均为 warn（FFS参数读取失败）|
| USB服务启动 | 4 | usb_service PID 936 启动成功 |
| USB服务初始化 | 3 | 第二个 usb_service 实例 PID 812 |

#### 阶段三：运行时监控（`runtime`，绿色 `#22c55e`）

| 子流程 | 条数 | 说明 |
|--------|------|------|
| USB设备信息 | 4 | PnP 回调（连接/断开事件，设备信息上报）|
| 创建或删除设备节点 | 3 | ueventd 删除 /dev/input/event0 等节点 |

---

## 4. UI 规格

### 4.1 整体布局

```
┌─────────────────────────────────────────────────────────────┐
│  [device] [app] [log ●]                    ← 现有 tab 导航   │
├────────────────┬────────────────────────────────────────────┤
│                │                                            │
│  左侧导航       │  右侧日志面板                               │
│  (240px 固定)   │  (flex-1)                                  │
│                │                                            │
│  USB 子系统     │  阶段名称 › 子流程名称                       │
│                │  ─────────────────────                    │
│  ▾ ① 内核初始化 │  时间戳    日志信息          说明            │
│    · usbcore   │  0.139885  registered...    注册usbfs驱动   │
│    · EHCI      │  0.140396  registered...    注册hub驱动     │
│    · 设备检测   │  ...                                       │
│    · HID创建   │                                            │
│                │                                            │
│  ▸ ② 用户空间  │                                            │
│  ▸ ③ 运行时    │                                            │
│                │                                            │
└────────────────┴────────────────────────────────────────────┘
```

### 4.2 左侧导航

- **宽度**：`w-60`（240px），固定，不随内容滚动
- **阶段标题行**：
  - 左侧 3px 彩色边框（对应阶段颜色）
  - 展开/收起箭头图标（`▾` / `▸`）
  - 阶段名称
  - 右侧小标签：该阶段总日志条数
- **子流程行**（展开后显示）：
  - 缩进 `pl-4`
  - 选中态：左侧 2px 彩色边框 + 背景高亮
  - 显示名称 + 条数
- **错误指示**：若子流程含 error 日志，子流程名称右侧显示红色 `●` 圆点
- **默认状态**：页面加载时展开阶段一，选中第一个子流程（usbcore加载）

### 4.3 右侧日志面板

- **面包屑标题**：`阶段名 › 子流程名`，字体颜色同阶段色
- **日志表格**：三列
  - `timestamp`（宽度 `w-28`，等宽字体，右对齐）
  - `message`（flex-1，等宽字体，颜色按级别）
  - `description`（`w-52`，普通字体，`text-slate-400`）
- **日志行颜色**：
  - `error`：`text-red-400`
  - `warn`：`text-yellow-400`
  - `info`：`text-sky-300`
- **滚动**：面板内部独立滚动，不影响页面
- **空状态**：右侧面板初始无选择时显示提示文字"← 从左侧选择子流程查看日志"

### 4.4 响应式

- 本 Demo 不需要移动端适配，仅确保 1280px+ 宽度下正常显示

---

## 5. 文件变更清单

| 文件 | 变更类型 | 说明 |
|------|----------|------|
| `src/data/usbLifecycleData.ts` | **新建** | 类型定义 + 完整数据（三阶段，81条日志） |
| `src/views/BranchDetailView.tsx` | **修改** | 替换 `log` tab 内容，引入新组件 |
| `src/components/UsbLifecycleView.tsx` | **新建** | 主组件：左侧导航 + 右侧日志面板 |

> 不新增路由、不修改 App.tsx、不修改其他视图。

---

## 6. 不在范围内

- 其他硬件模块（存储/音频/以太网等）的生命周期视图 — 留待后续
- 日志搜索 / 过滤功能
- 核心价值点独立 UI 展示
- 真实设备日志接入（Demo 使用静态 mock 数据）

---

## 7. 验收标准

1. `log` tab 打开后，左侧显示 3 个主阶段，阶段一默认展开
2. 点击阶段标题可展开/收起子流程列表
3. 点击任意子流程，右侧面板正确显示对应日志条目
4. error 日志行显示为红色，warn 为黄色，info 为蓝色
5. 含 error 子流程右侧有红点标记
6. 现有 `device` tab 和 `app` tab 功能不受影响
