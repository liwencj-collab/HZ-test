# 设计文档：浅色主题重构 + 外设异常日志跳转

**日期**：2026-04-29  
**状态**：待实现

---

## 背景

当前 Demo 采用 next-themes 深/浅双模式 + 4 套 skin 切换，与目标参考风格（基调听云）存在两处差距：

1. 主题色系与参考图不一致（参考图：深色侧边栏 + 浅色内容区，固定蓝色主题）
2. 外设层 USB 表格中「异常」设备无法从当前页直接跳转到日志视图

---

## 需求 1：外设异常日志跳转

### 目标行为

`BranchDetailView` 设备概览 Tab → 外设层 USB 绑定表格，当 `usb.status === 'error'` 时，在状态列文字右侧追加一个行内文字按钮「查看日志 →」，点击后切换到「日志概览」Tab（即 `setActiveTab('log')`）。

### UI 规格

```
设备名称        端口     状态
指纹识别仪      USB-A1   异常  查看日志 →
身份证读卡器    USB-A2   已绑定
热敏打印机      USB-A3   异常  查看日志 →
扫码枪          USB-A4   未绑定
```

- **触发条件**：`usb.status === 'error'` 才显示
- **位置**：状态 `<td>` 内，跟在状态文字后，`ml-2`
- **样式**：`text-orange-400 text-[10px] cursor-pointer hover:underline`
- **交互**：`onClick={() => setActiveTab('log')}`
- **动画**：复用已有 Tab 切换的 Framer Motion 过渡，无额外动画

### 改动文件

- `src/views/BranchDetailView.tsx`：状态 `<td>` 增加条件渲染按钮

---

## 需求 2：全局浅色主题重构

### 目标风格

对标「基调听云」参考图（参考图1-4）：

| 区域 | 目标样式 |
|------|---------|
| 侧边栏背景 | 深海军蓝 `#1e2240`（`bg-[#1e2240]`） |
| 侧边栏文字（非激活） | `text-slate-300` |
| 侧边栏激活项 | `bg-blue-600 text-white` |
| 侧边栏 hover | `hover:bg-white/10 hover:text-white` |
| 主内容区背景 | `bg-gray-50`（`#f8fafc`） |
| 卡片 | `bg-white border border-gray-200 shadow-sm rounded-lg` |
| 主文字 | `text-gray-900` |
| 次文字 | `text-gray-500` |
| 辅助文字 | `text-gray-400` |
| 分隔线/边框 | `border-gray-200` |
| 主题色（primary） | sky-500 `#0ea5e9`（固定，不再切换） |
| 状态色 | 不变：red-500 / green-500 / orange-400 / yellow-400 |

### 移除内容

- `next-themes` ThemeProvider 及 `useTheme` hook（移除亮/暗切换）
- `useSkin` / `SkinContext` / `themes.ts`（移除 4 套 skin 切换）
- `index.css` 中 forest / violet / amber skin 变量块
- App.tsx 侧边栏底部「显示模式」切换按钮 + 「配色方案」选择器

### 颜色替换规则

| 原来 | 替换为 |
|------|--------|
| `bg-white dark:bg-gray-950` | `bg-gray-50` |
| `bg-gray-50 dark:bg-gray-900`（侧边栏）| `bg-[#1e2240]` |
| `bg-white dark:bg-gray-800/80`（卡片）| `bg-white` |
| `border-gray-200 dark:border-gray-700/60` | `border-gray-200` |
| `border-gray-200 dark:border-gray-800` | `border-gray-200` |
| `text-gray-900 dark:text-white` | `text-gray-900` |
| `text-gray-500 dark:text-gray-400` | `text-gray-500` |
| `text-gray-400 dark:text-gray-500` | `text-gray-400` |
| `hover:bg-gray-100 dark:hover:bg-gray-800` | `hover:bg-gray-100` |
| `hover:bg-gray-800/60`（设备列表项）| `hover:bg-gray-100` |
| `bg-blue-600/15 border-l-blue-500`（已选设备）| `bg-blue-50 border-l-blue-500` |
| `dark:border-gray-800/60` | `border-gray-200/80` |
| `dark:text-gray-200` | `text-gray-800` |
| `dark:text-gray-300` | `text-gray-600` |

### 改动文件清单

1. **`src/index.css`**：删除 forest/violet/amber skin 块，保留 ocean（sky-500）作为唯一固定主题色
2. **`src/main.tsx`**：移除 ThemeProvider、SkinProvider
3. **`src/App.tsx`**：
   - 删除 `useTheme`、`useSkin`、`SKINS` 引用
   - 侧边栏改深海军蓝
   - 导航激活态改固定蓝色（不再用 skin-primary CSS 变量）
   - 删除底部主题/配色切换控件
4. **`src/SkinContext.tsx`**：整个文件可删（如无其他引用）
5. **`src/themes.ts`**：整个文件可删（如无其他引用）
6. **`src/views/BranchDetailView.tsx`**：清除所有 `dark:` 前缀，按替换规则更新
7. **`src/views/DashboardView.tsx`**：同上
8. **`src/views/AlertCenterView.tsx`**：同上
9. **`src/views/PipelineView.tsx`**：同上
10. **`src/components/UsbLifecycleView.tsx`**：同上

### 不改动内容

- 所有状态色（red/green/orange/yellow），这些在浅色背景上同样清晰
- Framer Motion 动画逻辑
- 数据层（branchData.ts、mockData.ts）
- 组件结构与功能逻辑

---

## 验收标准

1. 外设层「异常」行显示「查看日志 →」按钮，点击切换到日志概览 Tab
2. 整体 UI 与参考图风格一致：深色侧边栏 + 浅色内容区
3. 无 `dark:` 残留 class（通过 grep 验证）
4. `next-themes` / `SkinContext` 相关代码完全移除
5. 所有现有功能正常（无 console 错误，路由、动画、数据展示正常）
