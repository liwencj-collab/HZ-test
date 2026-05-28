// src/App.tsx
import { useState, type ReactNode } from 'react'
import logoUrl from './assets/logo.png'
import { AnimatePresence, motion } from 'framer-motion'
import { stats } from './data/mockData'
import DashboardView from './views/DashboardView'
import AlertCenterView from './views/AlertCenterView'
import PipelineView from './views/PipelineView'
import BranchDetailView from './views/BranchDetailView'
import InsightOverviewView from './views/InsightOverviewView'

type View = 'dashboard' | 'insight' | 'branch-detail' | 'alert-center' | 'pipeline' | 'placeholder'
type BranchDetailTab = 'device' | 'app' | 'log'

// ── Icons ──────────────────────────────────────────────────────────────────

function GridIcon() {
  return (
    <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
    </svg>
  )
}

function ChartIcon() {
  return (
    <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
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

function UserIcon() {
  return (
    <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
  )
}

function AppIcon() {
  return (
    <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0H3" />
    </svg>
  )
}

function CogIcon() {
  return (
    <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 010 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 010-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  )
}

// ── HZBank Logo ─────────────────────────────────────────────────────────────

function HZBankLogo() {
  return (
    <div className="flex items-center px-4 py-3 border-b border-white/10">
      <img
        src={logoUrl}
        alt="杭州银行"
        className="h-8 w-auto object-contain"
      />
    </div>
  )
}

// ── Page transition variants ───────────────────────────────────────────────

const pageVariants = {
  initial: { opacity: 0, x: 12 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.22, ease: 'easeOut' as const } },
  exit:    { opacity: 0, x: -8, transition: { duration: 0.15, ease: 'easeIn' as const } },
}

// ── Placeholder view ────────────────────────────────────────────────────────

function PlaceholderView({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-3">
      <svg className="w-12 h-12 opacity-30" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z" />
      </svg>
      <div className="text-sm font-medium">{label} — 建设中</div>
      <div className="text-xs opacity-60">该功能模块正在开发，敬请期待</div>
    </div>
  )
}

// ── Main App ───────────────────────────────────────────────────────────────

function App() {
  const [activeView, setActiveView] = useState<View>('dashboard')
  const [selectedBranchId, setSelectedBranchId] = useState<string>('')
  const [placeholderLabel, setPlaceholderLabel] = useState<string>('')
  const [detailInitialTab, setDetailInitialTab] = useState<BranchDetailTab>('device')
  const [detailReturnView, setDetailReturnView] = useState<View>('dashboard')

  function handleProblemTrace(branchId: string, returnView: View = activeView) {
    setSelectedBranchId(branchId)
    setDetailInitialTab('log')
    setDetailReturnView(returnView === 'placeholder' || returnView === 'branch-detail' ? 'dashboard' : returnView)
    setActiveView('branch-detail')
  }

  function handleAlertDeviceSelect(deviceSn: string) {
    const branchId = deviceSn.includes('OH-HB') ? 'hb' : 'xxzx'
    handleProblemTrace(branchId, 'alert-center')
  }

  function handlePlaceholder(label: string) {
    setPlaceholderLabel(label)
    setActiveView('placeholder')
  }

  type NavItem = { id: string; label: string; icon: ReactNode; action: () => void }

  const navItems: NavItem[] = [
    { id: 'dashboard',    label: '监控概览',    icon: <GridIcon />,  action: () => setActiveView('dashboard')                },
    { id: 'insight',      label: '数据洞察',    icon: <ChartIcon />, action: () => setActiveView('insight')                  },
    { id: 'alert-center', label: '告警',        icon: <BellIcon />,  action: () => setActiveView('alert-center')             },
    { id: 'ux',           label: '用户体验',    icon: <UserIcon />,  action: () => handlePlaceholder('用户体验')             },
    { id: 'apps',         label: '应用与微服务', icon: <AppIcon />,  action: () => handlePlaceholder('应用与微服务')         },
    { id: 'admin',        label: '管理',        icon: <CogIcon />,   action: () => handlePlaceholder('管理')                 },
  ]

  const getActiveId = () => {
    if (activeView === 'dashboard') return 'dashboard'
    if (activeView === 'branch-detail') {
      if (detailReturnView === 'insight') return 'insight'
      if (detailReturnView === 'alert-center') return 'alert-center'
      return 'dashboard'
    }
    if (activeView === 'insight') return 'insight'
    if (activeView === 'alert-center') return 'alert-center'
    return activeView
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#f0f1f5] text-[#172634]">
      {/* ── Sidebar ── */}
      <aside className="w-[140px] flex-shrink-0 flex flex-col" style={{ backgroundColor: '#1e2240' }}>
        {/* Logo */}
        <HZBankLogo />

        {/* Nav */}
        <nav className="flex-1 py-3 space-y-0.5 px-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = getActiveId() === item.id
            return (
              <button
                key={item.id}
                onClick={item.action}
                className={[
                  'relative w-full flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-lg transition-all',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1677ff]',
                  isActive
                    ? 'bg-[#1677ff] text-white font-medium shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white',
                ].join(' ')}
              >
                <span className="w-[18px] h-[18px] flex items-center justify-center flex-shrink-0">
                  {item.icon}
                </span>
                <span className="text-[10px] leading-tight text-center w-full px-1 truncate">
                  {item.label}
                </span>
                {item.id === 'alert-center' && stats.p1Alerts > 0 && (
                  <span className="absolute top-1.5 right-1.5 bg-red-500 text-white text-[9px] font-bold min-w-[14px] h-[14px] flex items-center justify-center rounded-full px-0.5 leading-none">
                    {stats.p1Alerts}
                  </span>
                )}
              </button>
            )
          })}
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
              <DashboardView />
            </motion.div>
          )}
          {activeView === 'insight' && (
            <motion.div
              key="insight"
              className="h-full overflow-y-auto"
              initial={pageVariants.initial}
              animate={pageVariants.animate}
              exit={pageVariants.exit}
            >
              <InsightOverviewView
                onProblemTrace={(branchId) => handleProblemTrace(branchId, 'insight')}
              />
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
                initialTab={detailInitialTab}
                onBack={() => setActiveView(detailReturnView)}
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
              <AlertCenterView onDeviceSelect={handleAlertDeviceSelect} />
            </motion.div>
          )}
          {activeView === 'placeholder' && (
            <motion.div
              key={`placeholder-${placeholderLabel}`}
              className="h-full overflow-y-auto"
              initial={pageVariants.initial}
              animate={pageVariants.animate}
              exit={pageVariants.exit}
            >
              <PlaceholderView label={placeholderLabel} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}

export default App
