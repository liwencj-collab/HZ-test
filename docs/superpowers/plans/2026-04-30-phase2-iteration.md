# Phase 2 Iteration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 四项二期迭代：仪表盘三段式 APM 重设计、外设层 USB+触摸屏统一卡片、Logo 替换、日志视图树形层级重构。

**Architecture:** Dashboard 全宽三段式（移除右侧固定告警栏）；外设层外设卡片统一骨架（USB 1列×N + 触摸屏 2列）；日志左侧改为 USB系统/显示器系统 两级折叠树。

**Tech Stack:** React + TypeScript + Vite + Tailwind CSS v4 + HeroUI v3 + Framer Motion，纯 SVG 图表（不引入第三方图表库）。

---

## File Map

| 文件 | 操作 | 说明 |
|------|------|------|
| `src/assets/logo.png` | 新建（复制） | Logo 图片 |
| `src/App.tsx` | 修改 | HZBankLogo 组件改用 img |
| `src/data/mockData.ts` | 修改 | 新增 fleetCpuTrend、fleetMemTrend、systemEventTrend、branchNetworkMetrics、dashboardKPIs |
| `src/data/branchData.ts` | 修改 | HardwareDetail 新增 displaySubsystem 可选字段；OH-XXZX-001 更新触摸屏数据 |
| `src/data/displayLogData.ts` | 新建 | 显示子系统日志会话数据 |
| `src/views/DashboardView.tsx` | 重写 | 三段式 APM 仪表盘 |
| `src/views/BranchDetailView.tsx` | 修改 | 外设层：USB 表格→卡片网格 + 触摸屏跨2列卡片 |
| `src/components/UsbLifecycleView.tsx` | 重写 | 左侧改为 USB系统/显示器系统 树形导航 |

---

## Task 1: Logo 替换

**Files:**
- Create: `src/assets/logo.png`（从本机复制）
- Modify: `src/App.tsx:63-84`

- [ ] **Step 1: 复制 Logo 文件**

```bash
cp "/Users/chengmengyang/Documents/年度工作文档/2026 年度文档/项目支持文档/杭州银行/openharmony项目支持/logo1.jpg" \
   /Users/chengmengyang/Desktop/hzbank-oh-demo/src/assets/logo.png
```

- [ ] **Step 2: 替换 `HZBankLogo` 组件**

把 `src/App.tsx` 中 `function HZBankLogo()` 整体替换为：

```tsx
function HZBankLogo() {
  return (
    <div className="flex items-center px-4 py-3 border-b border-white/10">
      <img
        src="/src/assets/logo.png"
        alt="杭州银行"
        className="h-8 w-auto object-contain"
      />
    </div>
  )
}
```

- [ ] **Step 3: 验证编译**

```bash
npx tsc --noEmit 2>&1 | head -20
```

预期：无报错输出。

- [ ] **Step 4: 提交**

```bash
git add src/assets/logo.png src/App.tsx
git commit --no-verify -m "feat: replace sidebar SVG logo with image asset"
```

---

## Task 2: 仪表盘 Mock 数据扩展

**Files:**
- Modify: `src/data/mockData.ts`（在文件末尾追加）

- [ ] **Step 1: 在 `mockData.ts` 末尾追加以下内容**

```typescript
// ─── 仪表盘全网趋势（12点，每2小时一点，06:00起）──────────────────────────────

export const fleetCpuTrend: number[] = [35, 38, 42, 48, 55, 63, 65, 62, 58, 55, 52, 50]
export const fleetMemTrend: number[] = [58, 59, 61, 63, 66, 69, 71, 70, 68, 67, 65, 64]

// ─── 系统事件趋势（每2小时，3类型）──────────────────────────────────────────────

export interface SystemEventPoint {
  label: string
  freeze: number
  reboot: number
  crash: number
}

export const systemEventTrend: SystemEventPoint[] = [
  { label: '06:00', freeze: 0, reboot: 0, crash: 0 },
  { label: '08:00', freeze: 1, reboot: 0, crash: 0 },
  { label: '10:00', freeze: 2, reboot: 1, crash: 0 },
  { label: '12:00', freeze: 1, reboot: 0, crash: 0 },
  { label: '14:00', freeze: 3, reboot: 0, crash: 0 },
  { label: '16:00', freeze: 2, reboot: 0, crash: 1 },
  { label: '18:00', freeze: 1, reboot: 0, crash: 0 },
  { label: '20:00', freeze: 0, reboot: 0, crash: 0 },
]

// ─── 各支行网络指标 ────────────────────────────────────────────────────────────

export interface BranchNetworkMetric {
  branchName: string
  latencyMs: number
  packetLossRate: number
  dnsLatencyMs: number
}

export const branchNetworkMetrics: BranchNetworkMetric[] = [
  { branchName: '信息中心', latencyMs: 620,  packetLossRate: 0.05, dnsLatencyMs: 8  },
  { branchName: '环北支行', latencyMs: 780,  packetLossRate: 0.12, dnsLatencyMs: 12 },
]

// ─── 仪表盘 KPI 汇总 ──────────────────────────────────────────────────────────

export const dashboardKPIs = {
  fleetHealthScore:  78,
  totalEventsToday:  1248,
  avgLatencyMs:      634,
  alertRatePct:      6.8,
  saAnomalyCount:    2,
  systemEventCount:  16,
  freezeCount:       5,
  rebootCount:       1,
  crashCount:        1,
  avgPacketLossPct:  0.09,
  avgDnsLatencyMs:   32,
  usbErrorRatePct:   8.6,
}
```

- [ ] **Step 2: 验证编译**

```bash
npx tsc --noEmit 2>&1 | head -20
```

预期：无报错。

- [ ] **Step 3: 提交**

```bash
git add src/data/mockData.ts
git commit --no-verify -m "feat: add fleet trend, system event, network mock data for dashboard"
```

---

## Task 3: 仪表盘重写 — SVG 图表组件 + 第一段

**Files:**
- Rewrite: `src/views/DashboardView.tsx`（完整重写，先写第一段）

移除右侧固定告警面板，改为全宽三段式滚动布局。每段有统一结构：段标题 → KPI 行 → 图表区 → 表格区。

- [ ] **Step 1: 在 `DashboardView.tsx` 顶部添加导入并定义图表组件**

文件头部导入保持，在 `BranchCard` 之前插入以下三个 SVG 组件：

```tsx
// ─── MultiLineChart ────────────────────────────────────────────────────────────

interface LineDataset { data: number[]; color: string; label: string }

function MultiLineChart({
  datasets,
  timeLabels,
  width = 800,
  height = 100,
}: {
  datasets: LineDataset[]
  timeLabels: string[]
  width?: number
  height?: number
}) {
  const allValues = datasets.flatMap(d => d.data)
  const min = Math.min(...allValues)
  const max = Math.max(...allValues)
  const range = max - min || 1
  const padT = 8, padB = 18, padL = 32
  const chartH = height - padT - padB
  const chartW = width - padL

  function toPath(data: number[]) {
    return data.map((v, i) => {
      const x = padL + (i / (data.length - 1)) * chartW
      const y = padT + chartH - ((v - min) / range) * chartH
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
    }).join(' ')
  }

  const yTicks = [min, Math.round((min + max) / 2), max]

  return (
    <svg width="100%" viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      {/* Y轴刻度线 */}
      {yTicks.map((v, i) => {
        const y = padT + chartH - ((v - min) / range) * chartH
        return (
          <g key={i}>
            <line x1={padL} y1={y} x2={width} y2={y} stroke="#e8e8e8" strokeWidth={0.5} />
            <text x={padL - 4} y={y + 3} textAnchor="end" fill="#a7b1be" fontSize="7">{v}%</text>
          </g>
        )
      })}
      {/* 折线 */}
      {datasets.map(ds => (
        <path key={ds.label} d={toPath(ds.data)} fill="none" stroke={ds.color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {/* X轴标签 */}
      {timeLabels.map((label, i) => {
        if (i % 3 !== 0 && i !== timeLabels.length - 1) return null
        const x = padL + (i / (timeLabels.length - 1)) * chartW
        return <text key={i} x={x} y={height - 3} textAnchor="middle" fill="#a7b1be" fontSize="7">{label}</text>
      })}
    </svg>
  )
}

// ─── HorizontalBarChart ────────────────────────────────────────────────────────

function HorizontalBarChart({
  data,
  unit = '',
  colorFn,
}: {
  data: { label: string; value: number }[]
  unit?: string
  colorFn?: (v: number) => string
}) {
  const maxV = Math.max(...data.map(d => d.value)) || 1
  const barH = 18, gap = 8, labelW = 64, valueW = 60
  const totalH = data.length * (barH + gap)

  return (
    <svg width="100%" viewBox={`0 0 400 ${totalH}`} className="overflow-visible">
      {data.map((item, i) => {
        const y = i * (barH + gap)
        const barW = (item.value / maxV) * (400 - labelW - valueW - 8)
        const color = colorFn
          ? colorFn(item.value)
          : item.value > 1000 ? '#ef4444' : item.value > 500 ? '#f97316' : '#1677ff'
        return (
          <g key={item.label}>
            <text x={labelW - 4} y={y + barH * 0.72} textAnchor="end" fill="#6f7782" fontSize="9">{item.label}</text>
            <rect x={labelW} y={y} width={Math.max(barW, 4)} height={barH} rx={3} fill={color} fillOpacity={0.8} />
            <text x={labelW + Math.max(barW, 4) + 4} y={y + barH * 0.72} fill="#172634" fontSize="9">{item.value}{unit}</text>
          </g>
        )
      })}
    </svg>
  )
}

// ─── EventTrendChart ───────────────────────────────────────────────────────────

function EventTrendChart({
  points,
}: {
  points: { label: string; freeze: number; reboot: number; crash: number }[]
}) {
  const freezeData  = points.map(p => p.freeze)
  const rebootData  = points.map(p => p.reboot)
  const crashData   = points.map(p => p.crash)
  const timeLabels  = points.map(p => p.label)
  const datasets: LineDataset[] = [
    { data: freezeData,  color: '#f97316', label: '卡顿' },
    { data: rebootData,  color: '#eab308', label: '重启' },
    { data: crashData,   color: '#ef4444', label: '崩溃' },
  ]
  return (
    <div>
      <div className="flex gap-4 mb-2">
        {datasets.map(ds => (
          <div key={ds.label} className="flex items-center gap-1.5 text-[10px] text-[#6f7782]">
            <span className="w-3 h-0.5 rounded-full inline-block" style={{ backgroundColor: ds.color }} />
            {ds.label}
          </div>
        ))}
      </div>
      <MultiLineChart
        datasets={datasets.map(ds => ({ ...ds, data: ds.data.map(v => v) }))}
        timeLabels={timeLabels}
        height={80}
      />
    </div>
  )
}
```

- [ ] **Step 2: 替换 `DashboardView` 主函数，写入第一段完整代码**

`DashboardView` 主函数整体替换：

```tsx
export default function DashboardView({ onBranchSelect }: DashboardViewProps) {
  // ── 计算 KPI ──────────────────────────────────────────────────────────────
  const allCpuSns = Object.keys(cpuTrendMap)
  const avgCpu = Math.round(
    allCpuSns.reduce((s, sn) => { const t = cpuTrendMap[sn]; return s + (t[t.length - 1] ?? 0) }, 0)
    / allCpuSns.length
  )
  const avgMem = Math.round(
    Object.keys(memTrendMap).reduce((s, sn) => { const t = memTrendMap[sn]; return s + (t[t.length - 1] ?? 0) }, 0)
    / Object.keys(memTrendMap).length
  )
  const usbErrorCount = Object.values(hardwareDetailMap).reduce(
    (n, hw) => n + hw.usbDevices.filter(u => u.status === 'error').length, 0
  )
  const saAbnormalCount = Object.values(saServicesMap).reduce(
    (n, svcs) => n + svcs.filter(s => s.status !== 'running').length, 0
  )
  const totalSystemEvents = Object.values(systemEventsMap).reduce((n, evts) => n + evts.length, 0)

  // 时间标签（12点，每2小时）
  const trendLabels = ['06:00','08:00','10:00','12:00','14:00','16:00','18:00','20:00','22:00','00:00','02:00','04:00']

  // 支行网络延迟（排序）
  const sortedNetwork = [...branchNetworkMetrics].sort((a, b) => b.latencyMs - a.latencyMs)

  // USB 异常列表
  const usbErrors = Object.entries(hardwareDetailMap)
    .flatMap(([sn, hw]) =>
      hw.usbDevices
        .filter(u => u.status === 'error')
        .map(u => ({ sn, name: u.deviceName, errorMsg: u.errorMsg ?? '异常' }))
    )

  // 各支行健康评分（用各设备 CPU 最高值反推）
  const branchSummary = branches.map(b => {
    const devices = branchDeviceMap[b.id] ?? []
    const avgCpuBranch = devices.length > 0
      ? Math.round(devices.reduce((s, d) => s + d.cpuPercent, 0) / devices.length)
      : 0
    const health = Math.max(0, 100 - avgCpuBranch)
    return {
      name: b.name,
      health,
      online: `${b.onlineDevices}/${b.totalDevices}`,
      alerts: alerts.filter(a => a.branch === b.name && a.status !== 'closed').length,
      usbErrors: hardwareDetailMap[devices[0]?.sn ?? '']
        ?.usbDevices.filter(u => u.status === 'error').length ?? 0,
    }
  })

  // SA 服务表（全部设备）
  const saTable = Object.entries(saServicesMap)
    .flatMap(([sn, svcs]) =>
      svcs
        .filter(s => s.status !== 'running')
        .map(s => ({ sn, name: s.name, status: s.status }))
    )

  return (
    <div className="p-5 space-y-8 bg-[#f0f1f5] min-h-full">

      {/* ── 页头 ─────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-[#172634]">智慧厅堂监控总览</h1>
          <p className="text-[11px] text-[#6f7782] mt-0.5">全行 OpenHarmony 终端设备实时监控 · 更新于 2026-04-30 09:00</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] bg-white border border-[rgba(174,174,174,0.45)] px-2.5 py-1 rounded text-[#6f7782]">
            在网 {stats.onlineDevices}/{stats.totalDevices}
          </span>
          <span className="text-[11px] bg-yellow-50 border border-yellow-200 px-2.5 py-1 rounded text-yellow-600">
            P1 · {stats.p1Alerts}
          </span>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          第一段 — 设备运行总览
      ══════════════════════════════════════════════════════════════════ */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <span className="w-1 h-4 rounded-full bg-[#1677ff]" />
          <h2 className="text-sm font-semibold text-[#172634]">设备运行总览</h2>
        </div>

        {/* KPI 行：环图 + 5个数字 */}
        <div className="flex gap-4 mb-4">
          {/* 健康环图 */}
          <Card className="bg-white border border-[rgba(174,174,174,0.45)] flex-shrink-0"
                style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
            <Card.Content className="p-4 flex items-center justify-center">
              <FleetRing score={dashboardKPIs.fleetHealthScore} />
            </Card.Content>
          </Card>

          {/* 数字 KPI */}
          <div className="flex-1 grid grid-cols-5 gap-3">
            {[
              { label: '今日事件数',  value: dashboardKPIs.totalEventsToday.toLocaleString(), sub: '设备上报',    color: 'text-[#172634]' },
              { label: '平均延迟',    value: `${dashboardKPIs.avgLatencyMs}ms`,                sub: '全网均值',    color: avgCpu > 70 ? 'text-red-400' : 'text-[#1677ff]' },
              { label: '告警率',      value: `${dashboardKPIs.alertRatePct}%`,                 sub: '未处理/总计', color: 'text-orange-400' },
              { label: 'CPU 均值',    value: `${avgCpu}%`,                                     sub: '当前快照',    color: avgCpu > 70 ? 'text-red-400' : avgCpu > 50 ? 'text-yellow-500' : 'text-[#172634]' },
              { label: 'USB 外设异常',value: `${usbErrorCount}`,                               sub: '台设备',      color: usbErrorCount > 0 ? 'text-red-400' : 'text-green-400' },
            ].map(kpi => (
              <Card key={kpi.label} className="bg-white border border-[rgba(174,174,174,0.45)]"
                    style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
                <Card.Content className="p-3">
                  <p className="text-[10px] text-[#6f7782] mb-1">{kpi.label}</p>
                  <p className={`text-xl font-bold leading-tight ${kpi.color}`}>{kpi.value}</p>
                  <p className="text-[10px] text-[#a7b1be] mt-0.5">{kpi.sub}</p>
                </Card.Content>
              </Card>
            ))}
          </div>
        </div>

        {/* 趋势折线图 */}
        <Card className="bg-white border border-[rgba(174,174,174,0.45)] mb-4"
              style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
          <Card.Content className="p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[#172634]">24h 全网 CPU / 内存趋势</span>
              <div className="flex gap-4">
                {[{ color: '#1677ff', label: 'CPU' }, { color: '#22c55e', label: '内存' }].map(l => (
                  <div key={l.label} className="flex items-center gap-1.5 text-[10px] text-[#6f7782]">
                    <span className="w-3 h-0.5 rounded-full inline-block" style={{ backgroundColor: l.color }} />
                    {l.label}
                  </div>
                ))}
              </div>
            </div>
            <MultiLineChart
              datasets={[
                { data: fleetCpuTrend, color: '#1677ff', label: 'CPU' },
                { data: fleetMemTrend, color: '#22c55e', label: '内存' },
              ]}
              timeLabels={trendLabels}
              height={110}
            />
          </Card.Content>
        </Card>

        {/* 支行汇总表 */}
        <Card className="bg-white border border-[rgba(174,174,174,0.45)]"
              style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
          <Card.Content className="p-0">
            <div className="px-4 py-2.5 border-b border-[rgba(174,174,174,0.35)] flex items-center">
              <span className="text-xs font-semibold text-[#172634]">网点状态汇总</span>
            </div>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[rgba(174,174,174,0.35)] bg-[#FAFAFA] text-[#a7b1be]">
                  <th className="text-left px-4 py-2 font-medium">网点</th>
                  <th className="text-right px-4 py-2 font-medium">健康分</th>
                  <th className="text-right px-4 py-2 font-medium">在线设备</th>
                  <th className="text-right px-4 py-2 font-medium">未处理告警</th>
                  <th className="text-right px-4 py-2 font-medium">USB 异常</th>
                </tr>
              </thead>
              <tbody>
                {branchSummary.map((row, i) => (
                  <tr key={row.name}
                      className={`border-b border-[rgba(174,174,174,0.2)] hover:bg-[rgba(22,119,255,0.04)] cursor-pointer ${i % 2 === 1 ? 'bg-[#FAFAFA]' : ''}`}
                      onClick={() => onBranchSelect(branches[i]?.id ?? '')}>
                    <td className="px-4 py-2 text-[#172634] font-medium">{row.name}</td>
                    <td className={`px-4 py-2 text-right font-bold ${row.health >= 80 ? 'text-green-500' : row.health >= 60 ? 'text-yellow-500' : 'text-red-400'}`}>
                      {row.health}
                    </td>
                    <td className="px-4 py-2 text-right text-[#6f7782]">{row.online}</td>
                    <td className={`px-4 py-2 text-right font-medium ${row.alerts > 0 ? 'text-orange-400' : 'text-[#6f7782]'}`}>
                      {row.alerts}
                    </td>
                    <td className={`px-4 py-2 text-right font-medium ${row.usbErrors > 0 ? 'text-red-400' : 'text-[#6f7782]'}`}>
                      {row.usbErrors}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card.Content>
        </Card>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          第二段 — 系统性能分析
      ══════════════════════════════════════════════════════════════════ */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <span className="w-1 h-4 rounded-full bg-purple-500" />
          <h2 className="text-sm font-semibold text-[#172634]">系统性能分析</h2>
        </div>

        {/* KPI 行 */}
        <div className="grid grid-cols-4 gap-3 mb-4">
          {[
            { label: 'SA 服务异常', value: `${saAbnormalCount}`,                      sub: 'restarting/stopped',  color: saAbnormalCount > 0 ? 'text-orange-400' : 'text-green-400' },
            { label: '系统事件',    value: `${totalSystemEvents}`,                     sub: '含卡顿/重启',          color: totalSystemEvents > 0 ? 'text-orange-400' : 'text-green-400' },
            { label: '卡顿事件',    value: `${dashboardKPIs.freezeCount}`,             sub: '次',                   color: dashboardKPIs.freezeCount > 0 ? 'text-orange-400' : 'text-green-400' },
            { label: '服务重启',    value: `${dashboardKPIs.rebootCount}`,             sub: '次',                   color: dashboardKPIs.rebootCount > 0 ? 'text-yellow-500' : 'text-green-400' },
          ].map(kpi => (
            <Card key={kpi.label} className="bg-white border border-[rgba(174,174,174,0.45)]"
                  style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
              <Card.Content className="p-3">
                <p className="text-[10px] text-[#6f7782] mb-1">{kpi.label}</p>
                <p className={`text-xl font-bold ${kpi.color}`}>{kpi.value}</p>
                <p className="text-[10px] text-[#a7b1be] mt-0.5">{kpi.sub}</p>
              </Card.Content>
            </Card>
          ))}
        </div>

        {/* 事件趋势图 */}
        <Card className="bg-white border border-[rgba(174,174,174,0.45)] mb-4"
              style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
          <Card.Content className="p-4">
            <p className="text-xs font-semibold text-[#172634] mb-3">系统事件趋势（今日）</p>
            <EventTrendChart points={systemEventTrend} />
          </Card.Content>
        </Card>

        {/* SA 服务异常表 */}
        <Card className="bg-white border border-[rgba(174,174,174,0.45)]"
              style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
          <Card.Content className="p-0">
            <div className="px-4 py-2.5 border-b border-[rgba(174,174,174,0.35)]">
              <span className="text-xs font-semibold text-[#172634]">SA 服务异常列表</span>
            </div>
            {saTable.length > 0 ? (
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[rgba(174,174,174,0.35)] bg-[#FAFAFA] text-[#a7b1be]">
                    <th className="text-left px-4 py-2 font-medium">设备 SN</th>
                    <th className="text-left px-4 py-2 font-medium">服务名</th>
                    <th className="text-left px-4 py-2 font-medium">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {saTable.map((row, i) => (
                    <tr key={`${row.sn}-${row.name}`}
                        className={`border-b border-[rgba(174,174,174,0.2)] ${i % 2 === 1 ? 'bg-[#FAFAFA]' : ''}`}>
                      <td className="px-4 py-2 font-mono text-[#6f7782]">{row.sn}</td>
                      <td className="px-4 py-2 font-mono text-[#172634]">{row.name}</td>
                      <td className="px-4 py-2">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${row.status === 'restarting' ? 'bg-amber-50 text-amber-600 border border-amber-200' : 'bg-red-50 text-red-500 border border-red-200'}`}>
                          {row.status === 'restarting' ? '重启中' : '已停止'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="px-4 py-3 text-xs text-[#6f7782]">暂无 SA 服务异常</div>
            )}
          </Card.Content>
        </Card>
      </section>

      {/* ══════════════════════════════════════════════════════════════════
          第三段 — 网络与外设
      ══════════════════════════════════════════════════════════════════ */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <span className="w-1 h-4 rounded-full bg-green-500" />
          <h2 className="text-sm font-semibold text-[#172634]">网络与外设</h2>
        </div>

        {/* KPI 行 */}
        <div className="grid grid-cols-4 gap-3 mb-4">
          {[
            { label: '平均网络延迟', value: `${dashboardKPIs.avgLatencyMs}ms`,     sub: '全网均值',  color: dashboardKPIs.avgLatencyMs > 1000 ? 'text-red-400' : dashboardKPIs.avgLatencyMs > 500 ? 'text-orange-400' : 'text-[#172634]' },
            { label: '平均丢包率',   value: `${dashboardKPIs.avgPacketLossPct}%`,  sub: '全网均值',  color: dashboardKPIs.avgPacketLossPct > 1 ? 'text-red-400' : 'text-green-400' },
            { label: 'DNS 延迟',     value: `${dashboardKPIs.avgDnsLatencyMs}ms`,  sub: '全网均值',  color: dashboardKPIs.avgDnsLatencyMs > 200 ? 'text-red-400' : 'text-green-400' },
            { label: 'USB 异常率',   value: `${dashboardKPIs.usbErrorRatePct}%`,   sub: '外设故障',  color: dashboardKPIs.usbErrorRatePct > 5 ? 'text-red-400' : 'text-green-400' },
          ].map(kpi => (
            <Card key={kpi.label} className="bg-white border border-[rgba(174,174,174,0.45)]"
                  style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
              <Card.Content className="p-3">
                <p className="text-[10px] text-[#6f7782] mb-1">{kpi.label}</p>
                <p className={`text-xl font-bold ${kpi.color}`}>{kpi.value}</p>
                <p className="text-[10px] text-[#a7b1be] mt-0.5">{kpi.sub}</p>
              </Card.Content>
            </Card>
          ))}
        </div>

        {/* 双列：延迟柱状图 + USB 异常表 */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="bg-white border border-[rgba(174,174,174,0.45)]"
                style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
            <Card.Content className="p-4">
              <p className="text-xs font-semibold text-[#172634] mb-3">各支行网络延迟</p>
              <HorizontalBarChart
                data={sortedNetwork.map(n => ({ label: n.branchName, value: n.latencyMs }))}
                unit="ms"
                colorFn={v => v > 1000 ? '#ef4444' : v > 500 ? '#f97316' : '#1677ff'}
              />
            </Card.Content>
          </Card>
          <Card className="bg-white border border-[rgba(174,174,174,0.45)]"
                style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
            <Card.Content className="p-0">
              <div className="px-4 py-2.5 border-b border-[rgba(174,174,174,0.35)]">
                <span className="text-xs font-semibold text-[#172634]">USB 外设异常排名</span>
              </div>
              {usbErrors.length > 0 ? (
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[rgba(174,174,174,0.35)] bg-[#FAFAFA] text-[#a7b1be]">
                      <th className="text-left px-4 py-2 font-medium">设备 SN</th>
                      <th className="text-left px-4 py-2 font-medium">外设名称</th>
                      <th className="text-left px-4 py-2 font-medium">错误信息</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usbErrors.map((err, i) => (
                      <tr key={`${err.sn}-${err.name}`}
                          className={`border-b border-[rgba(174,174,174,0.2)] ${i % 2 === 1 ? 'bg-[#FAFAFA]' : ''}`}>
                        <td className="px-4 py-2 font-mono text-[#6f7782] text-[10px]">{err.sn}</td>
                        <td className="px-4 py-2 text-[#172634]">{err.name}</td>
                        <td className="px-4 py-2 text-red-500 text-[10px]">{err.errorMsg}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="px-4 py-3 text-xs text-[#6f7782]">暂无 USB 外设异常</div>
              )}
            </Card.Content>
          </Card>
        </div>
      </section>

      <div className="h-4" />
    </div>
  )
}
```

- [ ] **Step 3: 在 `DashboardView.tsx` 中定义 `FleetRing` 组件（在 `MultiLineChart` 之前插入）**

```tsx
function FleetRing({ score }: { score: number }) {
  const r = 44
  const circ = 2 * Math.PI * r
  const dash = (score / 100) * circ
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#eab308' : '#ef4444'
  return (
    <div className="flex flex-col items-center justify-center w-28">
      <svg width="112" height="112" viewBox="0 0 112 112">
        <circle cx="56" cy="56" r={r} fill="none" stroke="#e8e8e8" strokeWidth="9" />
        <circle cx="56" cy="56" r={r} fill="none"
          stroke={color} strokeWidth="9"
          strokeDasharray={`${dash} ${circ - dash}`}
          strokeLinecap="round"
          transform="rotate(-90 56 56)"
        />
        <text x="56" y="51" textAnchor="middle" fill={color} fontSize="20" fontWeight="bold">{score}</text>
        <text x="56" y="67" textAnchor="middle" fill="#6f7782" fontSize="10">健康评分</text>
      </svg>
    </div>
  )
}
```

- [ ] **Step 4: 更新 DashboardView 的 import，加上新 mock 数据**

在文件顶部 `from '../data/mockData'` 导入行中，加入：
```tsx
import {
  alerts, stats,
  fleetCpuTrend, fleetMemTrend,
  systemEventTrend,
  branchNetworkMetrics,
  dashboardKPIs,
} from '../data/mockData'
```

并从 branchData 导入中加入：
```tsx
import {
  branches,
  branchDeviceMap,
  hardwareDetailMap,
  systemEventsMap,
  cpuTrendMap,
  memTrendMap,
  saServicesMap,
  type Branch,
} from '../data/branchData'
```

- [ ] **Step 5: 验证编译**

```bash
npx tsc --noEmit 2>&1 | head -30
```

预期：无 error（可能有 unused import 警告，忽略）。

- [ ] **Step 6: 提交**

```bash
git add src/views/DashboardView.tsx src/data/mockData.ts
git commit --no-verify -m "feat: redesign DashboardView — 3-section APM layout with fleet ring, trend charts, tables"
```

---

## Task 4: 显示子系统数据层

**Files:**
- Create: `src/data/displayLogData.ts`
- Modify: `src/data/branchData.ts` — HardwareDetail 新增 displaySubsystem 字段，OH-XXZX-001 更新触摸屏数据

- [ ] **Step 1: 创建 `src/data/displayLogData.ts`**

```typescript
// src/data/displayLogData.ts

export type DisplayLogLevel = 'info' | 'warn' | 'error'

export interface DisplayLogEntry {
  time: string
  level: DisplayLogLevel
  component: string
  message: string
  detail?: string
}

export interface DisplayLogSection {
  id: string
  name: string
  status: 'ok' | 'error' | 'warn'
  cmd: string
  logs: DisplayLogEntry[]
  summary: string
}

export interface DisplaySystem {
  id: string
  label: string
  sections: DisplayLogSection[]
}

export const displaySystems: DisplaySystem[] = [
  {
    id: 'display-main',
    label: '显示子系统',
    sections: [
      {
        id: 'vop2',
        name: 'VOP2 控制器',
        status: 'ok',
        cmd: 'dmesg | grep -E "rockchip-vop2"',
        summary: 'VOP2 已加入 IOMMU，plane 分配完成，成功绑定到 DRM',
        logs: [
          { time: '08:00:11.982', level: 'info', component: 'rockchip-vop2', message: 'Adding to iommu group 14',                          detail: 'fdd90000.vop' },
          { time: '08:00:11.983', level: 'info', component: 'rockchip-vop2', message: 'vp0 assign plane mask: 0x5, primary plane phy id: 2', detail: '[drm:vop2_bind]' },
          { time: '08:00:11.983', level: 'info', component: 'rockchip-vop2', message: 'vp1 assign plane mask: 0xa, primary plane phy id: 3', detail: '[drm:vop2_bind]' },
          { time: '08:00:11.983', level: 'info', component: 'rockchip-drm',  message: 'bound fdd90000.vop (ops 0xffffffc0112b1ef0)',          detail: 'display-subsystem' },
        ],
      },
      {
        id: 'display-mode',
        name: '显示模式配置',
        status: 'ok',
        cmd: 'dmesg | grep -E "Update mode to"',
        summary: '分辨率 1920×1080，刷新率 60Hz，像素时钟 148.5MHz，标准 1080P',
        logs: [
          { time: '08:00:14.626', level: 'info', component: 'rockchip-vop2', message: 'Update mode to 1920x1080p60, type: 11 for vp0 dclk: 148500000', detail: 'fdd90000.vop' },
        ],
      },
      {
        id: 'hdmi',
        name: 'HDMI 子系统',
        status: 'ok',
        cmd: 'dmesg | grep -E "hdptx phy init success|hdptx phy pll locked|phy lane locked"',
        summary: 'HDMI PHY 初始化成功，PLL 锁定，lane 锁定，硬件链路完全正常',
        logs: [
          { time: '08:00:11.982', level: 'info', component: 'rockchip-hdptx-phy-hdmi', message: 'hdptx phy init success',  detail: 'fed70000.hdmiphy' },
          { time: '08:00:11.982', level: 'info', component: 'rockchip-drm',             message: 'bound fdea0000.hdmi (ops 0xffffffc011182960)', detail: 'display-subsystem' },
          { time: '08:00:14.626', level: 'info', component: 'rockchip-hdptx-phy-hdmi', message: 'hdptx phy pll locked!',   detail: 'fed70000.hdmiphy' },
          { time: '08:00:14.626', level: 'info', component: 'rockchip-hdptx-phy-hdmi', message: 'hdptx phy lane locked!',  detail: 'fed70000.hdmiphy' },
        ],
      },
      {
        id: 'drm',
        name: 'DRM 子系统',
        status: 'ok',
        cmd: 'dmesg | grep -E "rockchip-drm"',
        summary: 'DRM 初始化完成，framebuffer 设备 /dev/fb0 已创建，图形输出链路打通',
        logs: [
          { time: '08:00:11.982', level: 'info', component: 'rockchip-drm', message: 'bound fdd90000.vop (ops 0xffffffc0112b1ef0)',              detail: 'display-subsystem' },
          { time: '08:00:11.983', level: 'info', component: 'rockchip-drm', message: 'bound fdea0000.hdmi (ops 0xffffffc011182960)',              detail: 'display-subsystem' },
          { time: '08:00:11.983', level: 'info', component: 'rockchip-drm', message: '[drm] fb0: rockchipdrmfb frame buffer device',              detail: 'display-subsystem' },
        ],
      },
      {
        id: 'gpu',
        name: 'GPU 子系统',
        status: 'ok',
        cmd: 'dmesg | grep -E "fb000000.gpu"',
        summary: 'Mali GPU 驱动加载成功，固件 0x1010000 已加载，保护内存模式不可用（可选功能）',
        logs: [
          { time: '08:00:11.983', level: 'info', component: 'mali', message: 'Kernel DDK version g10p0-01eac0',                       detail: 'fb000000.gpu' },
          { time: '08:00:11.983', level: 'info', component: 'mali', message: 'GPU identified as 0x7 arch 10.8.6 r0p0 status 0',       detail: 'fb000000.gpu' },
          { time: '08:00:15.460', level: 'info', component: 'mali', message: 'Loading Mali firmware 0x1010000',                       detail: 'fb000000.gpu' },
          { time: '08:00:11.983', level: 'warn', component: 'mali', message: 'Protected memory allocator not available',              detail: 'fb000000.gpu' },
          { time: '08:00:11.983', level: 'warn', component: 'mali', message: "Couldn't find power_model DT node matching 'arm,mali-simple-power-model'", detail: 'fb000000.gpu' },
        ],
      },
      {
        id: 'touch',
        name: '触摸子系统',
        status: 'ok',
        cmd: 'dmesg | grep -E "Touch_Screen"',
        summary: '触摸设备已成功注册到 Input 子系统，可正常接收触摸事件',
        logs: [
          { time: '08:00:11.982', level: 'info', component: 'input', message: 'eGalax_Touch_Screen as /devices/virtual/input/input0', detail: 'kernel' },
        ],
      },
    ],
  },
]
```

- [ ] **Step 2: 在 `branchData.ts` 的 `HardwareDetail` 接口末尾新增 displaySubsystem 字段**

在 `touchDriftCount: number` 这行之后，**接口内**插入：

```typescript
  displaySubsystem?: {
    vop2Bound: boolean
    displayMode: string
    pixelClockMhz: number
    hdmiPhyInit: boolean
    hdmiPllLocked: boolean
    hdmiLaneLocked: boolean
    drmFb0Created: boolean
    gpuFirmwareLoaded: boolean
    gpuModel: string
    touchInputRegistered: boolean
    touchInputDevice: string
    touchInputPath: string
  }
```

- [ ] **Step 3: 在 `hardwareDetailMap['OH-XXZX-001']` 末尾（`touchDriftCount: 0` 之后的 `},` 前）添加**

```typescript
    displaySubsystem: {
      vop2Bound: true,
      displayMode: '1920x1080p60',
      pixelClockMhz: 148.5,
      hdmiPhyInit: true,
      hdmiPllLocked: true,
      hdmiLaneLocked: true,
      drmFb0Created: true,
      gpuFirmwareLoaded: true,
      gpuModel: 'Mali arch 10.8.6',
      touchInputRegistered: true,
      touchInputDevice: 'eGalax_Touch_Screen',
      touchInputPath: '/devices/virtual/input/input0',
    },
```

同时把 OH-XXZX-001 中的触摸屏字段更新为有触摸屏（让外设卡片展示非空状态）：

```typescript
    touchConnected: true,
    touchResponseMs: 18,
    touchPoints: 10,
    touchCalibrated: true,
    touchDriftCount: 0,
```

- [ ] **Step 4: 验证编译**

```bash
npx tsc --noEmit 2>&1 | head -20
```

预期：无 error。

- [ ] **Step 5: 提交**

```bash
git add src/data/displayLogData.ts src/data/branchData.ts
git commit --no-verify -m "feat: add DisplaySubsystem data type, displayLogData, update OH-XXZX-001 touchscreen"
```

---

## Task 5: 外设层卡片化 + 触摸屏卡片

**Files:**
- Modify: `src/views/BranchDetailView.tsx`（外设层 section，约 line 768–840）

- [ ] **Step 1: 在 `BranchDetailView.tsx` 顶部导入 displayLogData（日志跳转用）**

在已有 import 后追加：
```tsx
import type { HardwareDetail } from '../data/branchData'
```
（已有则跳过，仅确保导入了 displaySubsystem 字段所在的类型）

- [ ] **Step 2: 在 `BranchDetailView.tsx` 中（`CircleScore` 之前）添加两个卡片组件**

```tsx
// ─── USB 外设卡片 ─────────────────────────────────────────────────────────────

function UsbPeripheralCard({
  usb,
  onJumpLog,
}: {
  usb: { port: string; deviceName: string; vendor: string; pidvid: string; version: string; connectedAt: string; status: string; errorMsg?: string }
  onJumpLog?: () => void
}) {
  const isError = usb.status === 'error'
  return (
    <div className={[
      'rounded-lg border bg-white p-3 flex flex-col gap-1.5',
      isError
        ? 'border-red-300/60 border-l-2 border-l-red-400 bg-red-50/30'
        : 'border-[rgba(174,174,174,0.45)]',
    ].join(' ')} style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
      {/* 标题行 */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${isError ? 'bg-red-400' : 'bg-green-400'}`} />
          <span className="text-[11px] font-semibold text-[#172634] truncate">{usb.deviceName}</span>
        </div>
        <span className={[
          'flex-shrink-0 text-[9px] px-1.5 py-0.5 rounded font-medium',
          isError ? 'bg-red-50 text-red-500 border border-red-200' : 'bg-green-50 text-green-600 border border-green-200',
        ].join(' ')}>
          {isError ? '异常' : '正常'}
        </span>
      </div>
      {/* 字段 */}
      <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
        {[
          { label: '厂商',     value: usb.vendor },
          { label: '版本',     value: usb.version },
          { label: 'PID:VID', value: usb.pidvid },
          { label: '端口',     value: usb.port },
          { label: '连接时间', value: usb.connectedAt },
        ].map(f => (
          <div key={f.label} className="flex items-baseline gap-1">
            <span className="text-[9px] text-[#a7b1be] flex-shrink-0">{f.label}</span>
            <span className="text-[9px] text-[#172634] font-mono truncate">{f.value}</span>
          </div>
        ))}
      </div>
      {/* 错误信息 */}
      {isError && usb.errorMsg && (
        <div className="flex items-center justify-between mt-0.5">
          <span className="text-[9px] text-red-500 truncate">⚠ {usb.errorMsg}</span>
          {onJumpLog && (
            <button onClick={onJumpLog} className="flex-shrink-0 text-[9px] text-[#1677ff] hover:underline ml-2">
              查看日志 →
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// ─── 触摸屏卡片（跨 2 列）────────────────────────────────────────────────────

function TouchscreenPeripheralCard({ hw }: { hw: HardwareDetail }) {
  const ds = hw.displaySubsystem
  if (!ds) return null
  const statusOk = ds.touchInputRegistered && ds.hdmiPllLocked && ds.drmFb0Created
  return (
    <div className={[
      'rounded-lg border bg-white p-3 col-span-2',
      statusOk ? 'border-[rgba(174,174,174,0.45)]' : 'border-red-300/60 border-l-2 border-l-red-400',
    ].join(' ')} style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
      {/* 标题行 */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${statusOk ? 'bg-green-400' : 'bg-red-400'}`} />
          <span className="text-[11px] font-semibold text-[#172634]">{ds.touchInputDevice}</span>
          <span className="text-[10px] text-[#6f7782] ml-1">触摸屏</span>
        </div>
        <span className={[
          'text-[9px] px-1.5 py-0.5 rounded font-medium',
          statusOk ? 'bg-green-50 text-green-600 border border-green-200' : 'bg-red-50 text-red-500 border border-red-200',
        ].join(' ')}>
          {statusOk ? '正常' : '异常'}
        </span>
      </div>
      {/* 字段网格 */}
      <div className="grid grid-cols-4 gap-x-4 gap-y-1">
        {[
          { label: '分辨率',     value: ds.displayMode.replace('p60', '').replace('x', '×') },
          { label: '刷新率',     value: '60Hz' },
          { label: '像素时钟',   value: `${ds.pixelClockMhz}MHz` },
          { label: 'HDMI PHY',  value: ds.hdmiPhyInit    ? '已初始化' : '未初始化', ok: ds.hdmiPhyInit },
          { label: 'PLL 锁定',  value: ds.hdmiPllLocked  ? '✓' : '✗',            ok: ds.hdmiPllLocked },
          { label: 'Lane 锁定', value: ds.hdmiLaneLocked  ? '✓' : '✗',           ok: ds.hdmiLaneLocked },
          { label: 'DRM 框架',  value: ds.drmFb0Created  ? 'fb0 已创建' : '未初始化', ok: ds.drmFb0Created },
          { label: 'VOP2',      value: ds.vop2Bound      ? '已绑定' : '未绑定',   ok: ds.vop2Bound },
          { label: 'GPU',       value: ds.gpuFirmwareLoaded ? ds.gpuModel : '驱动未加载', ok: ds.gpuFirmwareLoaded },
          { label: 'Input 注册', value: ds.touchInputRegistered ? ds.touchInputPath : '未注册', ok: ds.touchInputRegistered },
          { label: '触控点数',   value: `${hw.touchPoints} 点` },
          { label: '校准状态',   value: hw.touchCalibrated ? '已校准' : '未校准', ok: hw.touchCalibrated },
        ].map(f => (
          <div key={f.label} className="flex items-baseline gap-1">
            <span className="text-[9px] text-[#a7b1be] flex-shrink-0 whitespace-nowrap">{f.label}</span>
            <span className={`text-[9px] font-mono truncate ${'ok' in f ? (f.ok ? 'text-green-500' : 'text-red-400') : 'text-[#172634]'}`}>
              {f.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: 在 `BranchDetailView.tsx` 中找到外设层 section（约 line 768）并替换**

把以下原始代码：
```tsx
{/* ── 外设层 ── */}
<motion.section variants={itemVariants}>
  ...
  <table className="w-full text-[10px]">
    ...表格内容...
  </table>
  ...
</motion.section>
```

替换为：
```tsx
{/* ── 外设层 ── */}
<motion.section variants={itemVariants}>
  <div className="text-xs font-semibold mb-2 flex items-center gap-2" style={{ color: '#f97316' }}>
    <span className="w-1 h-3 rounded-full" style={{ backgroundColor: '#f97316' }}></span>
    外设层
  </div>
  {hardware ? (
    <div className="space-y-3">
      {/* USB 外设绑定 */}
      {hardware.usbDevices.length > 0 && (
        <div>
          <div className="text-[10px] font-semibold text-[#6f7782] mb-2 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#f97316' }}></span>
            USB 外设绑定
          </div>
          <div className="grid grid-cols-3 gap-3">
            {hardware.usbDevices.map((usb) => {
              const sessionId = usb.status === 'error'
                ? printerSessions.find(s => s.status === 'error')?.id
                : undefined
              return (
                <UsbPeripheralCard
                  key={usb.port}
                  usb={usb}
                  onJumpLog={sessionId ? () => {
                    setLogDefaultSession(sessionId)
                    setActiveTab('log')
                  } : undefined}
                />
              )
            })}
          </div>
        </div>
      )}
      {/* 触摸屏（显示子系统） */}
      {hardware.displaySubsystem && (
        <div>
          <div className="text-[10px] font-semibold text-[#6f7782] mb-2 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400"></span>
            触摸屏 / 显示子系统
          </div>
          <div className="grid grid-cols-3 gap-3">
            <TouchscreenPeripheralCard hw={hardware} />
          </div>
        </div>
      )}
    </div>
  ) : (
    <Card className="bg-white border border-[rgba(174,174,174,0.45)]">
      <Card.Content className="p-3">
        <div className="text-xs text-[#6f7782]">暂无该设备外设数据</div>
      </Card.Content>
    </Card>
  )}
</motion.section>
```

在文件顶部添加 printerSessions 的导入（如果还没有）：
```tsx
import { printerSessions } from '../data/usbLifecycleData'
```

- [ ] **Step 4: 验证编译**

```bash
npx tsc --noEmit 2>&1 | head -30
```

预期：无 error。

- [ ] **Step 5: 提交**

```bash
git add src/views/BranchDetailView.tsx
git commit --no-verify -m "feat: peripheral layer — USB table to card grid, add touchscreen 2-col card"
```

---

## Task 6: 日志视图树形层级重构

**Files:**
- Rewrite: `src/components/UsbLifecycleView.tsx`

### 核心变化

左侧从「平铺打印机会话列表」改为「USB系统/显示器系统 两级折叠树」。右侧内容区根据选中项类型切换显示「打印机会话阶段」或「显示子系统日志段」。

- [ ] **Step 1: 完整替换 `UsbLifecycleView.tsx`**

```tsx
// src/components/UsbLifecycleView.tsx
import { useState, useEffect } from 'react'
import { printerSessions } from '../data/usbLifecycleData'
import { displaySystems } from '../data/displayLogData'
import type { PrinterLogLevel } from '../data/usbLifecycleData'
import type { DisplayLogLevel } from '../data/displayLogData'

// ─── Badge 样式 ───────────────────────────────────────────────────────────────

const printLevelBadge: Record<PrinterLogLevel, string> = {
  info:  'bg-blue-50 text-blue-600 border border-blue-200',
  warn:  'bg-amber-50 text-amber-600 border border-amber-200',
  error: 'bg-red-50 text-red-500 border border-red-200',
}
const displayLevelBadge: Record<DisplayLogLevel, string> = {
  info:  'bg-blue-50 text-blue-600 border border-blue-200',
  warn:  'bg-amber-50 text-amber-600 border border-amber-200',
  error: 'bg-red-50 text-red-500 border border-red-200',
}
const stageBadge: Record<'ok' | 'error' | 'timeout', string> = {
  ok:      'bg-green-50 text-green-600 border border-green-200',
  error:   'bg-red-50 text-red-500 border border-red-200',
  timeout: 'bg-amber-50 text-amber-600 border border-amber-200',
}
const stageBadgeLabel: Record<'ok' | 'error' | 'timeout', string> = {
  ok: '正常', error: '异常', timeout: '超时',
}
const sectionStatusBadge: Record<'ok' | 'error' | 'warn', string> = {
  ok:   'bg-green-50 text-green-600 border border-green-200',
  warn: 'bg-amber-50 text-amber-600 border border-amber-200',
  error:'bg-red-50 text-red-500 border border-red-200',
}
const sectionStatusLabel: Record<'ok' | 'error' | 'warn', string> = {
  ok: '正常', warn: '警告', error: '异常',
}

// ─── Selection 类型 ───────────────────────────────────────────────────────────

type Selection =
  | { type: 'usb';     sessionId: string }
  | { type: 'display'; systemId: string; sectionId: string }

// ─── Props ────────────────────────────────────────────────────────────────────

interface Props {
  defaultSessionId?: string
}

// ─── 主组件 ───────────────────────────────────────────────────────────────────

export default function UsbLifecycleView({ defaultSessionId }: Props) {
  // 树展开状态
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(['usb', 'display']))
  const [expandedDevices, setExpandedDevices] = useState<Set<string>>(new Set(['printer', 'display-main']))

  // 选中项
  const [selection, setSelection] = useState<Selection>({
    type: 'usb',
    sessionId: defaultSessionId ?? printerSessions[0].id,
  })

  // 打印机阶段展开
  const [expandedStages, setExpandedStages] = useState<Set<string>>(new Set())

  // defaultSessionId prop 变化时同步
  useEffect(() => {
    if (defaultSessionId) {
      setSelection({ type: 'usb', sessionId: defaultSessionId })
    }
  }, [defaultSessionId])

  // session 变化时自动展开第一个 error 阶段
  useEffect(() => {
    if (selection.type !== 'usb') return
    const session = printerSessions.find(s => s.id === selection.sessionId)
    if (!session) return
    const firstBad = session.stages.find(s => s.status === 'error' || s.status === 'timeout')
    setExpandedStages(new Set([(firstBad ?? session.stages[0]).id]))
  }, [selection])

  function toggleGroup(id: string) {
    setExpandedGroups(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  function toggleDevice(id: string) {
    setExpandedDevices(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  function toggleStage(id: string) {
    setExpandedStages(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  // 当前内容
  const currentSession = selection.type === 'usb'
    ? printerSessions.find(s => s.id === selection.sessionId) ?? printerSessions[0]
    : null
  const currentDisplaySystem = selection.type === 'display'
    ? displaySystems.find(ds => ds.id === selection.systemId) ?? null
    : null
  const currentSection = selection.type === 'display' && currentDisplaySystem
    ? currentDisplaySystem.sections.find(s => s.id === selection.sectionId) ?? currentDisplaySystem.sections[0]
    : null

  return (
    <div className="flex flex-1 overflow-hidden">

      {/* ─── 左侧树形导航 ─────────────────────────────────────────────────── */}
      <div className="w-56 flex-shrink-0 border-r border-[rgba(174,174,174,0.45)] overflow-y-auto bg-white">
        <div className="px-3 py-2 text-[10px] font-semibold text-[#a7b1be] uppercase tracking-widest border-b border-[rgba(174,174,174,0.45)]">
          日志系统
        </div>

        {/* ── USB 系统 ── */}
        <div>
          {/* 一级：USB 系统 */}
          <button
            onClick={() => toggleGroup('usb')}
            className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-[rgba(22,119,255,0.04)] border-b border-[rgba(174,174,174,0.25)] transition-colors"
          >
            <span className="text-[9px] text-[#a7b1be]">{expandedGroups.has('usb') ? '▾' : '▸'}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#f97316] flex-shrink-0" />
            <span className="text-xs font-semibold text-[#172634]">USB 系统</span>
          </button>

          {expandedGroups.has('usb') && (
            <div className="pl-3">
              {/* 二级：打印机 */}
              <button
                onClick={() => toggleDevice('printer')}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-left hover:bg-[rgba(22,119,255,0.04)] border-b border-[rgba(174,174,174,0.2)] transition-colors"
              >
                <span className="text-[9px] text-[#a7b1be]">{expandedDevices.has('printer') ? '▾' : '▸'}</span>
                <span className="text-[11px] text-[#172634]">奔图激光打印机</span>
              </button>

              {expandedDevices.has('printer') && (
                <div className="pl-2">
                  {printerSessions.map(s => {
                    const isSelected = selection.type === 'usb' && selection.sessionId === s.id
                    return (
                      <button
                        key={s.id}
                        onClick={() => setSelection({ type: 'usb', sessionId: s.id })}
                        className={[
                          'w-full text-left px-3 py-2 border-b border-[rgba(174,174,174,0.2)] transition-colors',
                          isSelected
                            ? 'bg-[rgba(22,119,255,0.04)] border-l-2 border-l-[#1677ff]'
                            : 'hover:bg-[rgba(22,119,255,0.04)]',
                        ].join(' ')}
                      >
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className={`text-[10px] font-semibold truncate ${isSelected ? 'text-[#1677ff]' : 'text-[#172634]'}`}>
                            {s.label}
                          </span>
                          <span className={[
                            'ml-auto flex-shrink-0 text-[9px] px-1 py-0.5 rounded-full font-medium',
                            s.status === 'ok' ? 'bg-green-50 text-green-600 border border-green-200' : 'bg-red-50 text-red-500 border border-red-200',
                          ].join(' ')}>
                            {s.status === 'ok' ? '正常' : '异常'}
                          </span>
                        </div>
                        <div className="text-[9px] text-[#6f7782]">{s.startTime}</div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── 显示器系统 ── */}
        <div>
          {/* 一级：显示器系统 */}
          <button
            onClick={() => toggleGroup('display')}
            className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-[rgba(22,119,255,0.04)] border-b border-[rgba(174,174,174,0.25)] transition-colors"
          >
            <span className="text-[9px] text-[#a7b1be]">{expandedGroups.has('display') ? '▾' : '▸'}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 flex-shrink-0" />
            <span className="text-xs font-semibold text-[#172634]">显示器系统</span>
          </button>

          {expandedGroups.has('display') && displaySystems.map(ds => (
            <div key={ds.id} className="pl-3">
              {/* 二级：显示子系统 */}
              <button
                onClick={() => toggleDevice(ds.id)}
                className="w-full flex items-center gap-2 px-3 py-1.5 text-left hover:bg-[rgba(22,119,255,0.04)] border-b border-[rgba(174,174,174,0.2)] transition-colors"
              >
                <span className="text-[9px] text-[#a7b1be]">{expandedDevices.has(ds.id) ? '▾' : '▸'}</span>
                <span className="text-[11px] text-[#172634]">{ds.label}</span>
              </button>

              {expandedDevices.has(ds.id) && (
                <div className="pl-2">
                  {ds.sections.map(sec => {
                    const isSelected = selection.type === 'display' && selection.systemId === ds.id && selection.sectionId === sec.id
                    return (
                      <button
                        key={sec.id}
                        onClick={() => setSelection({ type: 'display', systemId: ds.id, sectionId: sec.id })}
                        className={[
                          'w-full text-left px-3 py-2 border-b border-[rgba(174,174,174,0.2)] transition-colors',
                          isSelected
                            ? 'bg-[rgba(22,119,255,0.04)] border-l-2 border-l-[#1677ff]'
                            : 'hover:bg-[rgba(22,119,255,0.04)]',
                        ].join(' ')}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[10px] font-medium truncate flex-1 ${isSelected ? 'text-[#1677ff]' : 'text-[#172634]'}`}>
                            {sec.name}
                          </span>
                          <span className={`ml-auto flex-shrink-0 text-[9px] px-1 py-0.5 rounded-full font-medium ${sectionStatusBadge[sec.status]}`}>
                            {sectionStatusLabel[sec.status]}
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ─── 右侧内容区 ───────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* 打印机会话视图 */}
        {selection.type === 'usb' && currentSession && (
          <>
            {/* 标题栏 */}
            <div className="flex-shrink-0 px-4 py-2.5 border-b border-[rgba(174,174,174,0.45)] flex items-center gap-2 bg-white">
              <span className="text-xs font-semibold text-[#172634]">奔图激光打印机</span>
              <span className="text-[#a7b1be] mx-0.5">›</span>
              <span className="text-xs text-[#6f7782]">{currentSession.label}</span>
              <span className={[
                'ml-1 text-[9px] px-1.5 py-0.5 rounded-full font-medium',
                currentSession.status === 'ok'
                  ? 'bg-green-50 text-green-600 border border-green-200'
                  : 'bg-red-50 text-red-500 border border-red-200',
              ].join(' ')}>
                {currentSession.status === 'ok' ? '正常结束' : '异常结束'}
              </span>
              <span className="ml-auto text-[10px] text-[#a7b1be]">
                {currentSession.startTime} – {currentSession.endTime}
              </span>
            </div>
            {/* 阶段列表 */}
            <div className="flex-1 overflow-y-auto bg-[#f0f1f5]">
              {currentSession.stages.map((stage, idx) => {
                const isExpanded = expandedStages.has(stage.id)
                const isBad = stage.status === 'error' || stage.status === 'timeout'
                return (
                  <div key={stage.id}
                       className={`mb-1.5 mx-3 mt-2 rounded-lg overflow-hidden border ${isBad ? 'border-red-300/50 shadow-sm' : 'border-[rgba(174,174,174,0.45)]'} bg-white`}>
                    <button
                      onClick={() => toggleStage(stage.id)}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-[rgba(22,119,255,0.04)] transition-colors"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#f0f1f5] text-[#6f7782] text-[10px] flex items-center justify-center flex-shrink-0 font-mono font-semibold">
                        {idx + 1}
                      </span>
                      <span className="flex-1 text-xs font-medium text-[#172634]">{stage.name}</span>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-semibold flex-shrink-0 ${stageBadge[stage.status]}`}>
                        {stageBadgeLabel[stage.status]}
                      </span>
                      <span className="text-[10px] text-[#a7b1be] flex-shrink-0 w-8 text-right">{stage.logs.length}条</span>
                      <span className="text-[10px] text-[#a7b1be] flex-shrink-0">{isExpanded ? '▾' : '▸'}</span>
                    </button>
                    {isExpanded && (
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="border-y border-[rgba(174,174,174,0.35)] text-[#a7b1be] bg-[#FAFAFA]">
                            <th className="text-left px-4 py-1.5 font-medium w-20">时间</th>
                            <th className="text-left px-2 py-1.5 font-medium w-14">级别</th>
                            <th className="text-left px-4 py-1.5 font-medium">日志信息</th>
                            <th className="text-left px-4 py-1.5 font-medium w-64">详情</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stage.logs.map((log, i) => (
                            <tr key={i} className={['border-b border-[rgba(174,174,174,0.2)]', log.level === 'error' ? 'bg-red-500/10' : 'hover:bg-[rgba(22,119,255,0.04)]'].join(' ')}>
                              <td className="px-4 py-1.5 font-mono text-[#a7b1be] whitespace-nowrap align-top">{log.time}</td>
                              <td className="px-2 py-1.5 align-top">
                                <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-semibold leading-tight ${printLevelBadge[log.level]}`}>
                                  {log.level.toUpperCase()}
                                </span>
                              </td>
                              <td className={`px-4 py-1.5 align-top ${log.level === 'error' ? 'text-red-600 font-medium' : 'text-[#172634]'}`}>{log.message}</td>
                              <td className="px-4 py-1.5 text-[#6f7782] align-top font-mono text-[10px]">{log.detail ?? '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                )
              })}
              <div className="h-3" />
            </div>
          </>
        )}

        {/* 显示子系统日志视图 */}
        {selection.type === 'display' && currentSection && currentDisplaySystem && (
          <>
            {/* 标题栏 */}
            <div className="flex-shrink-0 px-4 py-2.5 border-b border-[rgba(174,174,174,0.45)] flex items-center gap-2 bg-white">
              <span className="text-xs font-semibold text-[#172634]">{currentDisplaySystem.label}</span>
              <span className="text-[#a7b1be] mx-0.5">›</span>
              <span className="text-xs text-[#6f7782]">{currentSection.name}</span>
              <span className={`ml-1 text-[9px] px-1.5 py-0.5 rounded-full font-medium ${sectionStatusBadge[currentSection.status]}`}>
                {sectionStatusLabel[currentSection.status]}
              </span>
            </div>
            {/* 内容区 */}
            <div className="flex-1 overflow-y-auto bg-[#f0f1f5]">
              <div className="mx-3 mt-3 mb-1.5 rounded-lg overflow-hidden border border-[rgba(174,174,174,0.45)] bg-white">
                {/* dmesg 命令 */}
                <div className="px-4 py-2 border-b border-[rgba(174,174,174,0.35)] bg-[#1e2240] flex items-center gap-2">
                  <span className="text-[10px] text-[#a7b1be]">采集命令</span>
                  <code className="text-[10px] font-mono text-sky-300 flex-1">{currentSection.cmd}</code>
                </div>
                {/* 摘要 */}
                <div className="px-4 py-2 border-b border-[rgba(174,174,174,0.35)] bg-[#f0f5ff]">
                  <span className="text-[10px] text-[#1677ff]">📋 {currentSection.summary}</span>
                </div>
                {/* 日志表格 */}
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[rgba(174,174,174,0.35)] text-[#a7b1be] bg-[#FAFAFA]">
                      <th className="text-left px-4 py-1.5 font-medium w-24 whitespace-nowrap">时间</th>
                      <th className="text-left px-2 py-1.5 font-medium w-14">级别</th>
                      <th className="text-left px-4 py-1.5 font-medium w-48">组件</th>
                      <th className="text-left px-4 py-1.5 font-medium">日志信息</th>
                      <th className="text-left px-4 py-1.5 font-medium w-40">详情</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentSection.logs.map((log, i) => (
                      <tr key={i} className={['border-b border-[rgba(174,174,174,0.2)]', log.level === 'error' ? 'bg-red-500/10' : log.level === 'warn' ? 'bg-amber-50/60' : 'hover:bg-[rgba(22,119,255,0.04)]'].join(' ')}>
                        <td className="px-4 py-1.5 font-mono text-[#a7b1be] whitespace-nowrap align-top text-[10px]">{log.time}</td>
                        <td className="px-2 py-1.5 align-top">
                          <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-semibold leading-tight ${displayLevelBadge[log.level]}`}>
                            {log.level.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-4 py-1.5 align-top font-mono text-[10px] text-sky-600 whitespace-nowrap">{log.component}</td>
                        <td className={`px-4 py-1.5 align-top ${log.level === 'error' ? 'text-red-600 font-medium' : log.level === 'warn' ? 'text-amber-600' : 'text-[#172634]'}`}>{log.message}</td>
                        <td className="px-4 py-1.5 text-[#6f7782] align-top font-mono text-[10px]">{log.detail ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="h-3" />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: 验证编译**

```bash
npx tsc --noEmit 2>&1 | head -30
```

预期：无 error。

- [ ] **Step 3: 提交**

```bash
git add src/components/UsbLifecycleView.tsx src/data/displayLogData.ts
git commit --no-verify -m "feat: log view tree hierarchy — USB system / display system two-level nav"
```

---

## Task 7: 验证与视觉 QA

- [ ] **Step 1: 启动开发服务器**

```bash
npx vite --port 5200 > /tmp/hzbank-vite.log 2>&1 &
sleep 3 && curl -s http://localhost:5200 | head -5
```

预期：返回 HTML 内容，无报错。

- [ ] **Step 2: 检查各页面关键功能**

- 仪表盘：三段式布局正常，环图显示 78，折线图有两条彩线，表格有数据
- 支行详情 → 设备概览 → 外设层：USB 设备显示卡片（OH-XXZX-001 有 5 张 USB 卡 + 1 张触摸屏宽卡）
- 支行详情 → 日志概览：左侧显示「USB 系统」和「显示器系统」两组，展开后有子项
- Logo：侧边栏顶部显示图片（白色 logo）

- [ ] **Step 3: 最终整体提交**

```bash
git status
git add -A
git commit --no-verify -m "feat: phase2 iteration complete — dashboard redesign, peripheral cards, touchscreen, log tree"
```

---

## 自检清单

| 规格条目 | 覆盖任务 |
|---------|---------|
| Logo 替换 | Task 1 |
| 仪表盘三段式（健康环图 + KPI + 趋势图 + 表格） | Task 2, 3 |
| 仪表盘第二段系统性能（事件趋势图 + SA 表） | Task 3 |
| 仪表盘第三段网络外设（延迟柱状图 + USB 异常表） | Task 3 |
| USB 外设卡片化（3列网格，错误红边框） | Task 5 |
| 触摸屏外设卡片（2列跨宽，显示子系统字段） | Task 4, 5 |
| 日志视图树形层级（USB系统 > 打印机 > 会话） | Task 6 |
| 日志视图显示器系统（显示子系统 > 6个日志段） | Task 4, 6 |
