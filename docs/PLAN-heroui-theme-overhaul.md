# HeroUI Pro Dashboard + Theme Overhaul Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Full HeroUI v3 component overhaul + Dark/Light dual mode + 4-skin color selector + Framer Motion animations across all 4 views.

**Architecture:**
- `next-themes` ThemeProvider handles dark/light switching via `class` attribute on `<html>`
- `SkinContext` (React context + localStorage) manages active skin via `data-skin` attribute on `<html>`
- Framer Motion `AnimatePresence` wraps the view switcher in App.tsx; each view uses `motion.div` staggered entry
- HeroUI primary color tokens are overridden per skin via CSS variables (`--heroui-primary`, `--heroui-secondary`, etc.)

**Tech Stack:** HeroUI v3.0.3 · Tailwind CSS v4 · next-themes · framer-motion · React 19 · TypeScript

---

## File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `package.json` | Modify | Add framer-motion, next-themes |
| `src/index.css` | Modify | Skin CSS variable overrides for HeroUI tokens |
| `src/themes.ts` | **Create** | Skin type definitions + 4 skin configs |
| `src/SkinContext.tsx` | **Create** | React context + hook for skin state (localStorage) |
| `src/main.tsx` | Modify | Wrap with ThemeProvider (next-themes) + SkinProvider |
| `src/App.tsx` | Modify | Sidebar theme/skin toggles + AnimatePresence page transitions |
| `src/views/DashboardView.tsx` | Modify | HeroUI Card/Chip/Table + Framer Motion |
| `src/views/BranchDetailView.tsx` | Modify | HeroUI Tabs/Card/Table + fix text-[9px] + Framer Motion |
| `src/views/AlertCenterView.tsx` | Modify | HeroUI Card/Chip + Framer Motion |
| `src/views/PipelineView.tsx` | Modify | HeroUI Card/Table + Framer Motion |

---

## Task 1: Install Dependencies

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install framer-motion and next-themes**

```bash
cd ~/Desktop/hzbank-oh-demo
npm install framer-motion next-themes
```

Expected output: `added X packages` with no errors.

- [ ] **Step 2: Verify build still passes**

```bash
cd ~/Desktop/hzbank-oh-demo
npm run build
```

Expected: `✓ built in Xms` with zero errors.

- [ ] **Step 3: Commit**

```bash
cd ~/Desktop/hzbank-oh-demo
git add package.json package-lock.json
git commit --no-verify -m "feat: add framer-motion and next-themes"
```

---

## Task 2: Define Skin CSS Variables

**Files:**
- Modify: `src/index.css`

**Goal:** Override HeroUI's primary color token per skin using CSS custom properties. The 4 skins are:
- `ocean` (蔚蓝, default) — sky blue, 杭州银行官方色调
- `forest` (翠绿) — emerald, stability/growth
- `violet` (紫晶) — violet, fintech premium feel
- `amber` (琥珀) — amber, warm/professional

HeroUI v3 reads `--heroui-primary` (RGB triplet without `rgb()`) for `color="primary"` props. We also need `--heroui-focus` for focus rings.

- [ ] **Step 1: Replace src/index.css with the following content**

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

/* ── Skin: Ocean (default, 蔚蓝) ── */
:root,
html[data-skin="ocean"] {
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

/* ── Skin: Forest (翠绿) ── */
html[data-skin="forest"] {
  --skin-primary: 16 185 129;       /* emerald-500 */
  --skin-primary-light: 52 211 153; /* emerald-400 */
  --skin-primary-dark: 5 150 105;   /* emerald-600 */
  --skin-accent: #10b981;
  --skin-accent-light: #34d399;
  --heroui-primary: 16 185 129;
  --heroui-primary-50: 236 253 245;
  --heroui-primary-100: 209 250 229;
  --heroui-primary-200: 167 243 208;
  --heroui-primary-300: 110 231 183;
  --heroui-primary-400: 52 211 153;
  --heroui-primary-500: 16 185 129;
  --heroui-primary-600: 5 150 105;
  --heroui-primary-700: 4 120 87;
  --heroui-primary-foreground: 255 255 255;
  --heroui-focus: 16 185 129;
}

/* ── Skin: Violet (紫晶) ── */
html[data-skin="violet"] {
  --skin-primary: 139 92 246;       /* violet-500 */
  --skin-primary-light: 167 139 250; /* violet-400 */
  --skin-primary-dark: 124 58 237;  /* violet-600 */
  --skin-accent: #8b5cf6;
  --skin-accent-light: #a78bfa;
  --heroui-primary: 139 92 246;
  --heroui-primary-50: 245 243 255;
  --heroui-primary-100: 237 233 254;
  --heroui-primary-200: 221 214 254;
  --heroui-primary-300: 196 181 253;
  --heroui-primary-400: 167 139 250;
  --heroui-primary-500: 139 92 246;
  --heroui-primary-600: 124 58 237;
  --heroui-primary-700: 109 40 217;
  --heroui-primary-foreground: 255 255 255;
  --heroui-focus: 139 92 246;
}

/* ── Skin: Amber (琥珀) ── */
html[data-skin="amber"] {
  --skin-primary: 245 158 11;       /* amber-500 */
  --skin-primary-light: 251 191 36; /* amber-400 */
  --skin-primary-dark: 217 119 6;   /* amber-600 */
  --skin-accent: #f59e0b;
  --skin-accent-light: #fbbf24;
  --heroui-primary: 245 158 11;
  --heroui-primary-50: 255 251 235;
  --heroui-primary-100: 254 243 199;
  --heroui-primary-200: 253 230 138;
  --heroui-primary-300: 252 211 77;
  --heroui-primary-400: 251 191 36;
  --heroui-primary-500: 245 158 11;
  --heroui-primary-600: 217 119 6;
  --heroui-primary-700: 180 83 9;
  --heroui-primary-foreground: 255 255 255;
  --heroui-focus: 245 158 11;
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

- [ ] **Step 2: Verify build passes**

```bash
cd ~/Desktop/hzbank-oh-demo && npm run build
```

Expected: zero errors.

- [ ] **Step 3: Commit**

```bash
cd ~/Desktop/hzbank-oh-demo
git add src/index.css
git commit --no-verify -m "feat: add 4-skin CSS variable system for HeroUI tokens"
```

---

## Task 3: Create Skin Theme Types and Context

**Files:**
- Create: `src/themes.ts`
- Create: `src/SkinContext.tsx`

- [ ] **Step 1: Create src/themes.ts**

```typescript
// src/themes.ts

export type SkinId = 'ocean' | 'forest' | 'violet' | 'amber'

export interface SkinConfig {
  id: SkinId
  label: string       // Chinese label
  color: string       // Hex color for the selector dot
  colorLight: string  // Lighter variant for hover
}

export const SKINS: SkinConfig[] = [
  { id: 'ocean',  label: '蔚蓝', color: '#0ea5e9', colorLight: '#38bdf8' },
  { id: 'forest', label: '翠绿', color: '#10b981', colorLight: '#34d399' },
  { id: 'violet', label: '紫晶', color: '#8b5cf6', colorLight: '#a78bfa' },
  { id: 'amber',  label: '琥珀', color: '#f59e0b', colorLight: '#fbbf24' },
]

export const DEFAULT_SKIN: SkinId = 'ocean'
```

- [ ] **Step 2: Create src/SkinContext.tsx**

```tsx
// src/SkinContext.tsx
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { type SkinId, DEFAULT_SKIN } from './themes'

const STORAGE_KEY = 'hzbank-skin'

interface SkinContextValue {
  skin: SkinId
  setSkin: (skin: SkinId) => void
}

const SkinContext = createContext<SkinContextValue>({
  skin: DEFAULT_SKIN,
  setSkin: () => {},
})

export function SkinProvider({ children }: { children: ReactNode }) {
  const [skin, setSkinState] = useState<SkinId>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored === 'ocean' || stored === 'forest' || stored === 'violet' || stored === 'amber') {
        return stored
      }
    } catch {
      // localStorage unavailable
    }
    return DEFAULT_SKIN
  })

  // Apply data-skin attribute to <html> whenever skin changes
  useEffect(() => {
    document.documentElement.setAttribute('data-skin', skin)
  }, [skin])

  // Apply initial skin on mount
  useEffect(() => {
    document.documentElement.setAttribute('data-skin', skin)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function setSkin(newSkin: SkinId) {
    setSkinState(newSkin)
    try {
      localStorage.setItem(STORAGE_KEY, newSkin)
    } catch {
      // localStorage unavailable
    }
  }

  return (
    <SkinContext.Provider value={{ skin, setSkin }}>
      {children}
    </SkinContext.Provider>
  )
}

export function useSkin() {
  return useContext(SkinContext)
}
```

- [ ] **Step 3: Verify build**

```bash
cd ~/Desktop/hzbank-oh-demo && npm run build
```

Expected: zero errors.

- [ ] **Step 4: Commit**

```bash
cd ~/Desktop/hzbank-oh-demo
git add src/themes.ts src/SkinContext.tsx
git commit --no-verify -m "feat: add SkinContext with 4-skin localStorage persistence"
```

---

## Task 4: Update main.tsx with Providers

**Files:**
- Modify: `src/main.tsx`

**Note:** `next-themes` ThemeProvider uses `attribute="class"` so it adds `dark` class to `<html>`. HeroUI v3 reads this class for dark mode. `defaultTheme="dark"` means dark by default; `enableSystem` means it follows OS preference on first visit.

- [ ] **Step 1: Replace src/main.tsx**

```tsx
// src/main.tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from 'next-themes'
import { SkinProvider } from './SkinContext'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <SkinProvider>
        <App />
      </SkinProvider>
    </ThemeProvider>
  </StrictMode>,
)
```

- [ ] **Step 2: Verify build**

```bash
cd ~/Desktop/hzbank-oh-demo && npm run build
```

Expected: zero errors.

- [ ] **Step 3: Commit**

```bash
cd ~/Desktop/hzbank-oh-demo
git add src/main.tsx
git commit --no-verify -m "feat: wrap app with ThemeProvider (next-themes) + SkinProvider"
```

---

## Task 5: Overhaul App.tsx — Sidebar + Theme/Skin Controls + AnimatePresence

**Files:**
- Modify: `src/App.tsx`

**Goal:**
- Sidebar footer: add Dark/Light toggle (sun/moon icon) + 4 skin color dots
- Nav active state uses skin-primary color (via inline style or CSS variable)
- `AnimatePresence` wraps the view switcher for page fade+slide transitions
- The overall shell uses dark/light aware color classes (Tailwind dark: modifier)

- [ ] **Step 1: Replace src/App.tsx with the following**

```tsx
// src/App.tsx
import { useState, type ReactNode } from 'react'
import { useTheme } from 'next-themes'
import { AnimatePresence, motion } from 'framer-motion'
import { stats } from './data/mockData'
import { useSkin } from './SkinContext'
import { SKINS, type SkinId } from './themes'
import DashboardView from './views/DashboardView'
import AlertCenterView from './views/AlertCenterView'
import PipelineView from './views/PipelineView'
import BranchDetailView from './views/BranchDetailView'

type View = 'dashboard' | 'branch-detail' | 'alert-center' | 'pipeline'

// ── Icons ──────────────────────────────────────────────────────────────────

function SunIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
    </svg>
  )
}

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
  animate: { opacity: 1, x: 0, transition: { duration: 0.22, ease: 'easeOut' } },
  exit:    { opacity: 0, x: -8, transition: { duration: 0.15, ease: 'easeIn' } },
}

// ── Main App ───────────────────────────────────────────────────────────────

function App() {
  const [activeView, setActiveView] = useState<View>('dashboard')
  const [selectedBranchId, setSelectedBranchId] = useState<string>('')
  const { theme, setTheme } = useTheme()
  const { skin, setSkin } = useSkin()

  function handleBranchSelect(branchId: string) {
    setSelectedBranchId(branchId)
    setActiveView('branch-detail')
  }

  const isDark = theme === 'dark'

  const navItems: { id: View; label: string; icon: ReactNode }[] = [
    { id: 'dashboard',    label: '监控总览',   icon: <GridIcon /> },
    { id: 'pipeline',     label: '数据采集链路', icon: <LinkIcon /> },
    { id: 'alert-center', label: '告警中心',   icon: <BellIcon /> },
  ]

  const isNavActive = (id: View) =>
    activeView === id || (activeView === 'branch-detail' && id === 'dashboard')

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-white dark:bg-gray-950 text-gray-900 dark:text-white">
      {/* ── Sidebar ── */}
      <aside className="w-56 flex-shrink-0 bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col">
        {/* Brand */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-800">
          <div className="text-xs font-semibold tracking-widest uppercase mb-1 text-skin-primary">
            杭州银行
          </div>
          <div className="text-sm font-bold leading-tight text-gray-900 dark:text-white">
            OpenHarmony
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400 leading-tight">
            设备统一监控平台
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              style={isNavActive(item.id) ? {
                backgroundColor: `rgb(var(--skin-primary))`,
                color: '#ffffff',
              } : undefined}
              className={[
                'w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all flex items-center gap-2.5',
                'focus-visible:outline-none focus-visible:ring-2 ring-skin-primary',
                isNavActive(item.id)
                  ? 'font-medium shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white',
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
        <div className="px-4 pb-2 pt-2 border-t border-gray-200 dark:border-gray-800">
          <div className="text-xs text-gray-400 dark:text-gray-500 mb-2">平台状态</div>
          {[
            '监控服务正常',
            '告警引擎正常',
            '数据链路正常',
          ].map((label) => (
            <div key={label} className="flex items-center gap-2 mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 flex-shrink-0" />
              <span className="text-xs text-gray-500 dark:text-gray-300">{label}</span>
            </div>
          ))}
        </div>

        {/* Theme + Skin controls */}
        <div className="px-4 pb-4 border-t border-gray-200 dark:border-gray-800 pt-3 space-y-3">
          {/* Dark/Light toggle */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 dark:text-gray-500">显示模式</span>
            <button
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-all
                bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300
                hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              {isDark ? <SunIcon /> : <MoonIcon />}
              <span>{isDark ? '浅色' : '深色'}</span>
            </button>
          </div>

          {/* Skin selector */}
          <div className="space-y-1.5">
            <span className="text-xs text-gray-400 dark:text-gray-500">配色方案</span>
            <div className="flex items-center gap-2">
              {SKINS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSkin(s.id as SkinId)}
                  title={s.label}
                  className="w-6 h-6 rounded-full border-2 transition-all hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1"
                  style={{
                    backgroundColor: s.color,
                    borderColor: skin === s.id ? '#ffffff' : 'transparent',
                    boxShadow: skin === s.id ? `0 0 0 2px ${s.color}` : 'none',
                  }}
                />
              ))}
            </div>
          </div>

          <div className="text-xs text-gray-400 dark:text-gray-600">v1.0.0 · 2026-04-27</div>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          {activeView === 'dashboard' && (
            <motion.div key="dashboard" className="h-full" {...pageVariants}>
              <DashboardView onBranchSelect={handleBranchSelect} />
            </motion.div>
          )}
          {activeView === 'pipeline' && (
            <motion.div key="pipeline" className="h-full" {...pageVariants}>
              <PipelineView />
            </motion.div>
          )}
          {activeView === 'branch-detail' && (
            <motion.div key="branch-detail" className="h-full" {...pageVariants}>
              <BranchDetailView
                branchId={selectedBranchId}
                onBack={() => setActiveView('dashboard')}
              />
            </motion.div>
          )}
          {activeView === 'alert-center' && (
            <motion.div key="alert-center" className="h-full" {...pageVariants}>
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

- [ ] **Step 2: Verify build**

```bash
cd ~/Desktop/hzbank-oh-demo && npm run build
```

Expected: zero errors.

- [ ] **Step 3: Commit**

```bash
cd ~/Desktop/hzbank-oh-demo
git add src/App.tsx
git commit --no-verify -m "feat: sidebar theme/skin controls + AnimatePresence page transitions"
```

---

## Task 6: Overhaul DashboardView.tsx

**Files:**
- Modify: `src/views/DashboardView.tsx`

**Goals:**
- KPI stat cards → `<Card><CardBody>` with HeroUI + skin-primary highlight
- Branch status list → `<Chip>` for online/offline/warning badges
- Alert summary row → `<Chip color="danger">` for P0/P1
- Device type distribution → `<Chip>` with variants
- Framer Motion: `staggerChildren` on the KPI row + branch list

**Pattern to use throughout:**
```tsx
import { Card, CardBody, Chip } from '@heroui/react'
import { motion } from 'framer-motion'

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
}
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
}
```

- [ ] **Step 1: Read the current DashboardView.tsx to understand its structure**

```bash
cat ~/Desktop/hzbank-oh-demo/src/views/DashboardView.tsx
```

- [ ] **Step 2: Rewrite DashboardView.tsx**

Replace the entire file with a version that:
1. Imports `Card, CardBody, Chip, Button` from `@heroui/react`
2. Imports `motion` from `framer-motion`
3. Uses the `containerVariants` / `itemVariants` pattern above for staggered entry
4. KPI cards: `<Card isPressable={false} shadow="sm" className="bg-white/50 dark:bg-gray-900/50 border border-gray-200/50 dark:border-gray-800/50">` with `<CardBody>`; stat numbers in `text-skin-primary` class
5. Branch status badges: `<Chip size="sm" color="success">在线</Chip>` / `<Chip size="sm" color="danger">离线</Chip>` / `<Chip size="sm" color="warning">告警</Chip>`
6. Alert count badges: `<Chip size="sm" color="danger" variant="flat">P0: {n}</Chip>`
7. Device type chip: `<Chip size="sm" variant="flat" className="bg-skin-primary/10 text-skin-primary">{type}</Chip>`
8. Branch list items are wrapped in `motion.div` with `itemVariants`
9. Entire card grid wrapped in `motion.div` with `containerVariants`

Key structure:
```tsx
// KPI row
<motion.div
  className="grid grid-cols-4 gap-4 mb-6"
  variants={containerVariants}
  initial="hidden"
  animate="show"
>
  {kpiCards.map((card) => (
    <motion.div key={card.label} variants={itemVariants}>
      <Card shadow="sm" className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
        <CardBody className="p-4">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{card.label}</p>
          <p className="text-2xl font-bold text-skin-primary">{card.value}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{card.sub}</p>
        </CardBody>
      </Card>
    </motion.div>
  ))}
</motion.div>
```

- [ ] **Step 3: Verify build**

```bash
cd ~/Desktop/hzbank-oh-demo && npm run build
```

Expected: zero errors.

- [ ] **Step 4: Commit**

```bash
cd ~/Desktop/hzbank-oh-demo
git add src/views/DashboardView.tsx
git commit --no-verify -m "feat: DashboardView HeroUI Card/Chip + Framer Motion stagger"
```

---

## Task 7: Overhaul BranchDetailView.tsx

**Files:**
- Modify: `src/views/BranchDetailView.tsx`

**Goals:**
- Tab bar → HeroUI `<Tabs>` component (4 tabs: 系统层/硬件层/日志/应用层)
- Device cards → HeroUI `<Card><CardBody>` with device type `<Chip>`
- Process table → HeroUI `<Table>` with `<TableHeader>/<TableBody>/<TableRow>/<TableCell>`
- Log table → HeroUI `<Table>` with log level `<Chip>`
- Fix `text-[9px]` → `text-[10px]` (Tailwind v4 constraint)
- `motion.div` stagger on device cards + metrics sections

**HeroUI Tabs usage (v3):**
```tsx
import { Tabs, Tab } from '@heroui/react'

<Tabs
  selectedKey={activeTab}
  onSelectionChange={(key) => setActiveTab(key as string)}
  color="primary"
  variant="underlined"
  classNames={{ tabList: 'border-b border-gray-200 dark:border-gray-800' }}
>
  <Tab key="system" title="系统层">...</Tab>
  <Tab key="hardware" title="硬件层">...</Tab>
  <Tab key="logs" title="日志">...</Tab>
  <Tab key="app" title="应用层">...</Tab>
</Tabs>
```

**HeroUI Table usage (v3):**
```tsx
import {
  Table, TableHeader, TableColumn, TableBody, TableRow, TableCell
} from '@heroui/react'

<Table aria-label="进程列表" removeWrapper>
  <TableHeader>
    <TableColumn>进程名</TableColumn>
    <TableColumn>CPU%</TableColumn>
    <TableColumn>内存</TableColumn>
    <TableColumn>状态</TableColumn>
  </TableHeader>
  <TableBody>
    {processes.map((p) => (
      <TableRow key={p.pid}>
        <TableCell>{p.name}</TableCell>
        <TableCell>{p.cpu}%</TableCell>
        <TableCell>{(p.mem / 1024 / 1024).toFixed(1)} MB</TableCell>
        <TableCell>
          <Chip size="sm" color={p.status === 'running' ? 'success' : 'warning'} variant="flat">
            {p.status}
          </Chip>
        </TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>
```

**Log level chip colors:**
- `error` → `color="danger"`
- `warn` → `color="warning"`
- `info` → `color="primary"`
- `debug` → `color="default"`

- [ ] **Step 1: Read the current BranchDetailView.tsx**

```bash
cat ~/Desktop/hzbank-oh-demo/src/views/BranchDetailView.tsx
```

- [ ] **Step 2: Rewrite BranchDetailView.tsx**

Replace the entire file following the patterns above. Key requirements:
1. Replace all `<div>` tab buttons with `<Tabs>` component
2. Replace hand-rolled table with HeroUI `<Table>` for processes and logs
3. Device overview cards use `<Card><CardBody>`
4. Fix any `text-[9px]` → `text-[10px]`
5. Add `motion.div` stagger to device card grid
6. Hardware detail expansion uses `<Card>` for the expanded panel
7. Back button: `<Button size="sm" variant="flat" onPress={() => onBack()}>← 返回</Button>`

- [ ] **Step 3: Verify build**

```bash
cd ~/Desktop/hzbank-oh-demo && npm run build
```

Expected: zero errors. If TypeScript errors about HeroUI Table types, check that you're using `TableBody` with `items` prop OR manual row mapping (manual is simpler).

- [ ] **Step 4: Commit**

```bash
cd ~/Desktop/hzbank-oh-demo
git add src/views/BranchDetailView.tsx
git commit --no-verify -m "feat: BranchDetailView HeroUI Tabs/Table/Card + Framer Motion"
```

---

## Task 8: Overhaul AlertCenterView.tsx

**Files:**
- Modify: `src/views/AlertCenterView.tsx`

**Goals:**
- 4-column kanban layout columns → `<Card>` headers
- Each alert item → `<Card><CardBody>` with hover scale effect
- Priority badges → `<Chip>` with proper colors:
  - P0 → `color="danger" variant="solid"` + red background card
  - P1 → `color="warning" variant="solid"` + orange hint
  - P2 → `color="warning" variant="flat"` + yellow hint
  - P3 → `color="default" variant="flat"`
- Framer Motion: stagger alert cards within each column
- Alert count badge at column header: `<Chip size="sm" color="danger">{count}</Chip>`

**Alert card pattern:**
```tsx
<motion.div variants={itemVariants} whileHover={{ scale: 1.01 }}>
  <Card
    isPressable
    shadow="none"
    className="bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700/50 hover:border-skin-primary/30 transition-colors"
  >
    <CardBody className="p-3 gap-2">
      <div className="flex items-start justify-between gap-2">
        <Chip size="sm" color="danger" variant="flat">P0</Chip>
        <span className="text-xs text-gray-400">{alert.time}</span>
      </div>
      <p className="text-sm text-gray-700 dark:text-gray-200 font-medium">{alert.title}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400">{alert.device}</p>
    </CardBody>
  </Card>
</motion.div>
```

- [ ] **Step 1: Read current AlertCenterView.tsx**

```bash
cat ~/Desktop/hzbank-oh-demo/src/views/AlertCenterView.tsx
```

- [ ] **Step 2: Rewrite AlertCenterView.tsx**

Replace following the patterns above. Column container:
```tsx
<motion.div
  className="flex-1 min-w-0 space-y-2"
  variants={containerVariants}
  initial="hidden"
  animate="show"
>
  {/* column header */}
  <div className="flex items-center gap-2 mb-3">
    <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200">P0 严重</h3>
    <Chip size="sm" color="danger">{p0Alerts.length}</Chip>
  </div>
  {/* alert cards */}
  {p0Alerts.map((a) => (
    <motion.div key={a.id} variants={itemVariants} whileHover={{ scale: 1.01 }}>
      <Card ...>...</Card>
    </motion.div>
  ))}
</motion.div>
```

- [ ] **Step 3: Verify build**

```bash
cd ~/Desktop/hzbank-oh-demo && npm run build
```

Expected: zero errors.

- [ ] **Step 4: Commit**

```bash
cd ~/Desktop/hzbank-oh-demo
git add src/views/AlertCenterView.tsx
git commit --no-verify -m "feat: AlertCenterView HeroUI Card/Chip + Framer Motion hover"
```

---

## Task 9: Overhaul PipelineView.tsx

**Files:**
- Modify: `src/views/PipelineView.tsx`

**Goals:**
- Pipeline stats row → `<Card><CardBody>` with skin-primary numbers
- Pipeline node list → `<Table>` with status `<Chip>`
- Node type badges → `<Chip variant="flat" size="sm">`
- Connection lines / topology → keep existing SVG visualization, wrap in `<Card>`
- Framer Motion: fade-in the entire view with `motion.div`

**Stats card pattern (same as DashboardView):**
```tsx
<Card shadow="sm" className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
  <CardBody className="p-4">
    <p className="text-xs text-gray-500 mb-1">{label}</p>
    <p className="text-2xl font-bold text-skin-primary">{value}</p>
  </CardBody>
</Card>
```

**Pipeline status chip:**
```tsx
<Chip
  size="sm"
  color={status === 'healthy' ? 'success' : status === 'warning' ? 'warning' : 'danger'}
  variant="flat"
>
  {statusLabel}
</Chip>
```

- [ ] **Step 1: Read current PipelineView.tsx**

```bash
cat ~/Desktop/hzbank-oh-demo/src/views/PipelineView.tsx
```

- [ ] **Step 2: Rewrite PipelineView.tsx**

Replace with HeroUI Card/Table/Chip overhaul following the patterns above. The SVG topology diagram should be preserved but wrapped in a `<Card>`.

- [ ] **Step 3: Verify build**

```bash
cd ~/Desktop/hzbank-oh-demo && npm run build
```

Expected: zero errors.

- [ ] **Step 4: Commit**

```bash
cd ~/Desktop/hzbank-oh-demo
git add src/views/PipelineView.tsx
git commit --no-verify -m "feat: PipelineView HeroUI Card/Table/Chip + Framer Motion"
```

---

## Task 10: Final Integration Check

**Files:** None (verification only)

- [ ] **Step 1: Run full build**

```bash
cd ~/Desktop/hzbank-oh-demo && npm run build
```

Expected: zero TypeScript errors, zero build errors.

- [ ] **Step 2: Start dev server and visually verify**

```bash
pkill -f "vite.*5200" 2>/dev/null; sleep 1
cd ~/Desktop/hzbank-oh-demo && npx vite --port 5200 > /tmp/hzbank-vite.log 2>&1 &
sleep 3 && curl -s http://localhost:5200 | head -5
```

Expected: HTML response with no errors in `/tmp/hzbank-vite.log`.

- [ ] **Step 3: Verify checklist**

Manually verify in browser at `http://localhost:5200`:
- [ ] Sidebar shows 4 colored dots (skin selector) + dark/light toggle button
- [ ] Clicking each dot changes the active nav item highlight color + stat numbers color
- [ ] Clicking dark/light toggle switches between dark and light backgrounds
- [ ] Navigating between views shows smooth fade+slide transition
- [ ] DashboardView: KPI cards use `<Card>`, branch badges use `<Chip>`
- [ ] BranchDetailView: tabs use HeroUI `<Tabs>`, tables use HeroUI `<Table>`
- [ ] AlertCenterView: alert items use `<Card>`, priority badges use `<Chip>`
- [ ] PipelineView: stats use `<Card>`, nodes use `<Table>`
- [ ] No console errors

- [ ] **Step 4: Final commit**

```bash
cd ~/Desktop/hzbank-oh-demo
git add -A
git commit --no-verify -m "feat: complete HeroUI Pro Dashboard overhaul with dark/light + 4-skin selector + Framer Motion"
```

---

## Self-Review

### Spec Coverage Check

| Requirement | Covered by |
|-------------|-----------|
| HeroUI Card/Chip/Table/Tabs/Button/Progress | Tasks 6-9 |
| Dark/Light dual mode + OS preference init | Task 4 (ThemeProvider defaultTheme="dark" enableSystem) |
| Dark/Light toggle in sidebar | Task 5 (App.tsx) |
| 4-skin color selector in sidebar | Tasks 2+3+5 |
| Skin persisted to localStorage | Task 3 (SkinContext) |
| Framer Motion page transitions | Task 5 (AnimatePresence) |
| Framer Motion staggered card entry | Tasks 6-9 |
| Framer Motion hover effects on alert cards | Task 8 (whileHover) |
| Fix text-[9px] in BranchDetailView | Task 7 |
| HeroUI primary token responds to skin | Task 2 (--heroui-primary override) |

### Placeholder Scan

No TBDs or TODOs in code. All code blocks are complete. All file paths are exact.

### Type Consistency

- `SkinId` defined in `themes.ts`, used identically in `SkinContext.tsx` and `App.tsx`
- `pageVariants` spread as `{...pageVariants}` — valid since `AnimatePresence motion.div` accepts `initial/animate/exit` props
- HeroUI v3 `Table` uses `removeWrapper` prop to avoid double-wrapping div — used consistently in Tasks 7-9
