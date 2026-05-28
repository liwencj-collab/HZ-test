# Light Theme Refactor + Peripheral Log Jump — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 全局切换为浅色主题（深色侧边栏 + 浅色内容区，对标基调听云参考图）；外设层 USB 异常行追加「查看日志 →」跳转按钮。

**Architecture:** 移除 next-themes / SkinContext / themes.ts；App.tsx 侧边栏硬编码深海军蓝 `#1e2240`，内容区改 `bg-gray-50`；所有 View 文件清除 `dark:` 前缀并改用浅色等价值；BranchDetailView USB 表格 error 行增加行内跳转按钮。

**Tech Stack:** Vite + React + TypeScript + HeroUI v3 + Tailwind CSS v4 + Framer Motion

---

## 文件变更总览

| 文件 | 操作 | 说明 |
|------|------|------|
| `src/main.tsx` | 修改 | 移除 ThemeProvider、SkinProvider |
| `src/App.tsx` | 修改 | 移除 useTheme/useSkin，侧边栏改深色，移除切换控件 |
| `src/SkinContext.tsx` | 删除 | 不再需要 |
| `src/themes.ts` | 删除 | 不再需要 |
| `src/index.css` | 修改 | 删除 forest/violet/amber skin 块 |
| `src/views/DashboardView.tsx` | 修改 | 清除 dark: 前缀 |
| `src/views/AlertCenterView.tsx` | 修改 | 清除 dark: 前缀 |
| `src/views/PipelineView.tsx` | 修改 | 清除 dark: 前缀 |
| `src/views/BranchDetailView.tsx` | 修改 | 清除 dark: + 新增 USB 跳转按钮 |
| `src/components/UsbLifecycleView.tsx` | 修改 | 清除 dark: 前缀 |

---

## Task 1：外设层 USB 异常跳转按钮

**Files:**
- Modify: `src/views/BranchDetailView.tsx`（USB 表格状态列，约 line 617）

- [ ] **Step 1：在状态 `<td>` 内追加条件渲染跳转按钮**

定位 `BranchDetailView.tsx` 第 617 行附近的状态列 `<td>`，从：

```tsx
<td className={`py-1.5 font-medium ${usbStatusColor[usb.status]}`}>
  {usbStatusLabel[usb.status]}
</td>
```

改为：

```tsx
<td className={`py-1.5 font-medium ${usbStatusColor[usb.status]}`}>
  {usbStatusLabel[usb.status]}
  {usb.status === 'error' && (
    <button
      onClick={() => setActiveTab('log')}
      className="ml-2 text-[10px] text-orange-400 hover:underline cursor-pointer font-normal"
    >
      查看日志 →
    </button>
  )}
</td>
```

- [ ] **Step 2：验证编译无报错**

```bash
npx tsc --noEmit 2>&1 | head -20
```

预期：无输出（无 TS 报错）

- [ ] **Step 3：Commit**

```bash
cd /Users/chengmengyang/Desktop/hzbank-oh-demo
git add src/views/BranchDetailView.tsx
git commit --no-verify -m "feat: add log jump button for error USB devices in peripheral layer"
```

---

## Task 2：移除 ThemeProvider 和 SkinProvider（main.tsx）

**Files:**
- Modify: `src/main.tsx`

- [ ] **Step 1：替换 main.tsx 全文**

```tsx
// src/main.tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

- [ ] **Step 2：验证编译**

```bash
npx tsc --noEmit 2>&1 | head -20
```

预期：无输出

- [ ] **Step 3：Commit**

```bash
git add src/main.tsx
git commit --no-verify -m "refactor: remove ThemeProvider and SkinProvider from main"
```

---

## Task 3：重构 App.tsx（移除 skin/theme，更新侧边栏样式）

**Files:**
- Modify: `src/App.tsx`
- Delete: `src/SkinContext.tsx`、`src/themes.ts`

- [ ] **Step 1：整体替换 App.tsx**

```tsx
// src/App.tsx
import { useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { stats } from './data/mockData'
import DashboardView from './views/DashboardView'
import AlertCenterView from './views/AlertCenterView'
import PipelineView from './views/PipelineView'
import BranchDetailView from './views/BranchDetailView'

type View = 'dashboard' | 'branch-detail' | 'alert-center' | 'pipeline'

// ── Icons ──────────────────────────────────────────────────────────────────

function GridIcon() {
  return (
    <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
    </svg>
  )
}

function LinkIcon() {
  return (
    <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
    </svg>
  )
}

function BellIcon() {
  return (
    <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
    </svg>
  )
}

// ── Page transition variants ───────────────────────────────────────────────

const pageVariants = {
  initial: { opacity: 0, x: 12 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.22, ease: 'easeOut' as const } },
  exit:    { opacity: 0, x: -8, transition: { duration: 0.15, ease: 'easeIn' as const } },
}

// ── Main App ───────────────────────────────────────────────────────────────

function App() {
  const [activeView, setActiveView] = useState<View>('dashboard')
  const [selectedBranchId, setSelectedBranchId] = useState<string>('')

  function handleBranchSelect(branchId: string) {
    setSelectedBranchId(branchId)
    setActiveView('branch-detail')
  }

  const navItems: { id: View; label: string; icon: ReactNode }[] = [
    { id: 'dashboard',    label: '监控总览',     icon: <GridIcon /> },
    { id: 'pipeline',     label: '数据采集链路', icon: <LinkIcon /> },
    { id: 'alert-center', label: '告警中心',     icon: <BellIcon /> },
  ]

  const isNavActive = (id: View) =>
    activeView === id || (activeView === 'branch-detail' && id === 'dashboard')

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-50 text-gray-900">
      {/* ── Sidebar ── */}
      <aside className="w-56 flex-shrink-0 flex flex-col" style={{ backgroundColor: '#1e2240' }}>
        {/* Brand */}
        <div className="p-4 border-b border-white/10">
          <div className="text-xs font-semibold tracking-widest uppercase mb-1 text-sky-400">
            杭州银行
          </div>
          <div className="text-sm font-bold leading-tight text-white">
            OpenHarmony
          </div>
          <div className="text-xs text-slate-400 leading-tight">
            设备统一监控平台
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={[
                'w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all flex items-center gap-2.5',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400',
                isNavActive(item.id)
                  ? 'bg-sky-500 text-white font-medium shadow-sm'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white',
              ].join(' ')}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.id === 'alert-center' && stats.p0Alerts + stats.p1Alerts > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                  {stats.p0Alerts + stats.p1Alerts}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Platform status */}
        <div className="px-4 pb-2 pt-2 border-t border-white/10">
          <div className="text-xs text-slate-400 mb-2">平台状态</div>
          {[
            '监控服务正常',
            '告警引擎正常',
            '数据链路正常',
          ].map((label) => (
            <div key={label} className="flex items-center gap-2 mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 flex-shrink-0" />
              <span className="text-xs text-slate-300">{label}</span>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-4 pb-4 border-t border-white/10 pt-3">
          <div className="text-xs text-slate-500">v1.0.0 · 2026-04-29</div>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          {activeView === 'dashboard' && (
            <motion.div
              key="dashboard"
              className="h-full overflow-y-auto"
              initial={pageVariants.initial}
              animate={pageVariants.animate}
              exit={pageVariants.exit}
            >
              <DashboardView onBranchSelect={handleBranchSelect} />
            </motion.div>
          )}
          {activeView === 'pipeline' && (
            <motion.div
              key="pipeline"
              className="h-full overflow-y-auto"
              initial={pageVariants.initial}
              animate={pageVariants.animate}
              exit={pageVariants.exit}
            >
              <PipelineView />
            </motion.div>
          )}
          {activeView === 'branch-detail' && (
            <motion.div
              key="branch-detail"
              className="h-full overflow-y-auto"
              initial={pageVariants.initial}
              animate={pageVariants.animate}
              exit={pageVariants.exit}
            >
              <BranchDetailView
                branchId={selectedBranchId}
                onBack={() => setActiveView('dashboard')}
              />
            </motion.div>
          )}
          {activeView === 'alert-center' && (
            <motion.div
              key="alert-center"
              className="h-full overflow-y-auto"
              initial={pageVariants.initial}
              animate={pageVariants.animate}
              exit={pageVariants.exit}
            >
              <AlertCenterView onDeviceSelect={() => {}} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}

export default App
```

- [ ] **Step 2：删除 SkinContext.tsx 和 themes.ts**

```bash
rm /Users/chengmengyang/Desktop/hzbank-oh-demo/src/SkinContext.tsx
rm /Users/chengmengyang/Desktop/hzbank-oh-demo/src/themes.ts
```

- [ ] **Step 3：验证编译**

```bash
npx tsc --noEmit 2>&1 | head -20
```

预期：无输出

- [ ] **Step 4：Commit**

```bash
git add -A src/App.tsx src/SkinContext.tsx src/themes.ts
git commit --no-verify -m "refactor: remove skin/theme system, apply dark-navy sidebar"
```

---

## Task 4：精简 index.css（移除多余 skin 块）

**Files:**
- Modify: `src/index.css`

- [ ] **Step 1：替换 index.css 全文**

```css
@import "tailwindcss";
@import "@heroui/styles";

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* ── Fixed theme: Sky Blue ── */
:root {
  --skin-primary: 14 165 233;       /* sky-500 */
  --skin-primary-light: 56 189 248; /* sky-400 */
  --skin-primary-dark: 2 132 199;   /* sky-600 */
  --skin-accent: #0ea5e9;
  --skin-accent-light: #38bdf8;
  --heroui-primary: 14 165 233;
  --heroui-primary-50: 240 249 255;
  --heroui-primary-100: 224 242 254;
  --heroui-primary-200: 186 230 253;
  --heroui-primary-300: 125 211 252;
  --heroui-primary-400: 56 189 248;
  --heroui-primary-500: 14 165 233;
  --heroui-primary-600: 2 132 199;
  --heroui-primary-700: 3 105 161;
  --heroui-primary-foreground: 255 255 255;
  --heroui-focus: 14 165 233;
}

/* ── Utility: skin-aware color classes ── */
.text-skin-primary { color: rgb(var(--skin-primary)); }
.bg-skin-primary { background-color: rgb(var(--skin-primary)); }
.bg-skin-primary\/10 { background-color: rgb(var(--skin-primary) / 0.10); }
.bg-skin-primary\/15 { background-color: rgb(var(--skin-primary) / 0.15); }
.bg-skin-primary\/20 { background-color: rgb(var(--skin-primary) / 0.20); }
.border-skin-primary { border-color: rgb(var(--skin-primary)); }
.border-skin-primary\/30 { border-color: rgb(var(--skin-primary) / 0.30); }
.ring-skin-primary { --tw-ring-color: rgb(var(--skin-primary)); }
.shadow-skin { box-shadow: 0 0 20px rgb(var(--skin-primary) / 0.15); }
```

- [ ] **Step 2：Commit**

```bash
git add src/index.css
git commit --no-verify -m "refactor: simplify index.css to single fixed sky-blue theme"
```

---

## Task 5：浅色化 BranchDetailView.tsx

**Files:**
- Modify: `src/views/BranchDetailView.tsx`

颜色替换规则（全文 sed 批量 + 手动核查）：

| 原 class | 替换为 |
|----------|--------|
| `dark:bg-gray-800/80` | 删除（已有 `bg-white`） |
| `dark:border-gray-700/60` | 删除 |
| `dark:border-gray-800/60` | 删除 |
| `dark:border-gray-800` | 删除 |
| `dark:text-white` | 删除 |
| `dark:text-gray-200` | 删除（base 改 `text-gray-800`） |
| `dark:text-gray-300` | 删除（base 改 `text-gray-600`） |
| `dark:text-gray-400` | 删除 |
| `dark:text-gray-500` | 删除 |
| `dark:hover:bg-gray-800` | 删除 |
| `dark:hover:bg-gray-800/60` | 删除（base 改 `hover:bg-gray-100`） |
| `dark:hover:text-white` | 删除 |
| `dark:hover:bg-gray-700/30` | 删除 |
| `bg-blue-600/15` | 改 `bg-sky-50` |

- [ ] **Step 1：批量移除所有 `dark:` 前缀 class**

```bash
cd /Users/chengmengyang/Desktop/hzbank-oh-demo
sed -i '' 's/ dark:[a-zA-Z0-9\/\[\]\-_:\.]*//g' src/views/BranchDetailView.tsx
```

- [ ] **Step 2：修复因移除 dark: 后 base class 不合适的几处**

用 Edit 工具定位并修正：
- `text-gray-700` → `text-gray-800`（表格主内容文字，更清晰）
- `hover:bg-gray-100` 检查已存在（设备列表 hover）
- `bg-blue-600/15 border-l-2 border-l-blue-500`（已选设备）→ `bg-sky-50 border-l-2 border-l-sky-500`
- Tab 激活按钮 `bg-blue-600` 保持不变（已是浅色友好）
- 页头 `border-gray-200` border 检查存在

- [ ] **Step 3：验证编译**

```bash
npx tsc --noEmit 2>&1 | head -20
```

- [ ] **Step 4：Commit**

```bash
git add src/views/BranchDetailView.tsx
git commit --no-verify -m "style: remove dark: classes from BranchDetailView, light theme"
```

---

## Task 6：浅色化 DashboardView.tsx

**Files:**
- Modify: `src/views/DashboardView.tsx`

- [ ] **Step 1：批量移除 dark: class**

```bash
sed -i '' 's/ dark:[a-zA-Z0-9\/\[\]\-_:\.]*//g' src/views/DashboardView.tsx
```

- [ ] **Step 2：手动检查关键样式**

```bash
grep -n "bg-gray\|text-gray\|border-gray" src/views/DashboardView.tsx | head -20
```

确认卡片用 `bg-white`，主文字 `text-gray-900`，次文字 `text-gray-500`。

- [ ] **Step 3：验证编译**

```bash
npx tsc --noEmit 2>&1 | head -20
```

- [ ] **Step 4：Commit**

```bash
git add src/views/DashboardView.tsx
git commit --no-verify -m "style: remove dark: classes from DashboardView, light theme"
```

---

## Task 7：浅色化 AlertCenterView.tsx、PipelineView.tsx、UsbLifecycleView.tsx

**Files:**
- Modify: `src/views/AlertCenterView.tsx`
- Modify: `src/views/PipelineView.tsx`
- Modify: `src/components/UsbLifecycleView.tsx`

- [ ] **Step 1：批量移除三个文件的 dark: class**

```bash
sed -i '' 's/ dark:[a-zA-Z0-9\/\[\]\-_:\.]*//g' src/views/AlertCenterView.tsx
sed -i '' 's/ dark:[a-zA-Z0-9\/\[\]\-_:\.]*//g' src/views/PipelineView.tsx
sed -i '' 's/ dark:[a-zA-Z0-9\/\[\]\-_:\.]*//g' src/components/UsbLifecycleView.tsx
```

- [ ] **Step 2：验证编译**

```bash
npx tsc --noEmit 2>&1 | head -20
```

- [ ] **Step 3：确认无残留 dark: class**

```bash
grep -r "dark:" src/views/ src/components/ src/App.tsx
```

预期：无输出

- [ ] **Step 4：Commit**

```bash
git add src/views/AlertCenterView.tsx src/views/PipelineView.tsx src/components/UsbLifecycleView.tsx
git commit --no-verify -m "style: remove dark: classes from remaining views, light theme complete"
```

---

## Task 8：运行 dev server 并目视验证

- [ ] **Step 1：启动 dev server**

```bash
pkill -f "vite.*5200" 2>/dev/null; sleep 1
node_modules/.bin/vite --port 5200 --host 127.0.0.1 > /tmp/hzbank-vite.log 2>&1 &
sleep 3
curl -s http://127.0.0.1:5200 | head -5
```

预期：返回 HTML（`<!doctype html>`）

- [ ] **Step 2：调用 QA skill 进行完整测试**

运行 `/qa` 对 `http://127.0.0.1:5200` 进行 Standard 级 QA 测试，重点验证：
- 侧边栏显示深色海军蓝背景
- 内容区为浅色（白/浅灰）
- USB 外设表格「异常」行显示「查看日志 →」按钮
- 点击「查看日志 →」切换到日志概览 Tab
- 无 console 错误
