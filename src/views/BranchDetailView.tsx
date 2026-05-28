// src/views/BranchDetailView.tsx
import { useEffect, useState } from 'react'
import { Card } from '@heroui/react/card'
import { motion } from 'framer-motion'
import {
  branches,
  apps,
  branchDeviceMap,
  hardwareDetailMap,
  systemInfoMap,
  saServicesMap,
  systemEventsMap,
  cpuTrendMap,
  memTrendMap,
  appSessionsData,
  type UsbStatus,
  type AppSession,
  type TraceSpan,
  type HardwareDetail,
} from '../data/branchData'
import ProblemTraceView from '../components/ProblemTraceView'
import EChart from '../components/EChart'

type Tab = 'device' | 'app' | 'log'

// ─── Framer Motion variants ────────────────────────────────────────────────────

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
}
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.28, ease: 'easeOut' as const } },
}

// ─── 颜色映射 ──────────────────────────────────────────────────────────────────

const usbStatusLabel: Record<UsbStatus, string> = {
  bound:   '已绑定',
  unbound: '未绑定',
  error:   '异常',
}
const usbStatusColor: Record<UsbStatus, string> = {
  bound:   'text-green-400',
  unbound: 'text-[#6f7782]',
  error:   'text-red-400',
}

// ─── USB 外设卡片 ─────────────────────────────────────────────────────────────

function UsbPeripheralCard({
  usb,
  onJumpLog,
}: {
  usb: { port: string; deviceName: string; vendor: string; pidvid: string; version: string; connectedAt: string; status: UsbStatus; errorMsg?: string }
  onJumpLog?: () => void
}) {
  const isError = usb.status === 'error'
  return (
    <div className={[
      'rounded-lg border bg-white p-3 flex flex-col gap-1.5',
      isError
        ? 'border-red-300/60 border-l-[3px] border-l-red-400 bg-red-50/30'
        : 'border-[rgba(174,174,174,0.45)]',
    ].join(' ')} style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${isError ? 'bg-red-400' : 'bg-green-400'}`} />
          <span className="text-[11px] font-semibold text-[#172634] truncate">{usb.deviceName}</span>
        </div>
        <span className={[
          'flex-shrink-0 text-[9px] px-1.5 py-0.5 rounded font-medium',
          isError ? 'bg-red-50 text-red-500 border border-red-200' : 'bg-green-50 text-green-600 border border-green-200',
        ].join(' ')}>
          {usbStatusLabel[usb.status]}
        </span>
      </div>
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
      {isError && usb.errorMsg && (
        <div className="flex items-center justify-between mt-0.5">
          <span className={`text-[9px] truncate ${usbStatusColor[usb.status]}`}>⚠ {usb.errorMsg}</span>
          {onJumpLog && (
            <button onClick={onJumpLog} className="flex-shrink-0 text-[9px] text-[#1677ff] hover:underline ml-2">
              追踪问题 →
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
      statusOk ? 'border-[rgba(174,174,174,0.45)]' : 'border-red-300/60 border-l-[3px] border-l-red-400',
    ].join(' ')} style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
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
      <div className="grid grid-cols-4 gap-x-4 gap-y-1">
        {[
          { label: '分辨率',     value: ds.displayMode.replace('p60','').replace('x','×'), ok: undefined },
          { label: '刷新率',     value: '60Hz', ok: undefined },
          { label: '像素时钟',   value: `${ds.pixelClockMhz}MHz`, ok: undefined },
          { label: 'HDMI PHY',  value: ds.hdmiPhyInit ? '已初始化' : '未初始化', ok: ds.hdmiPhyInit },
          { label: 'PLL 锁定',  value: ds.hdmiPllLocked ? '✓' : '✗', ok: ds.hdmiPllLocked },
          { label: 'Lane 锁定', value: ds.hdmiLaneLocked ? '✓' : '✗', ok: ds.hdmiLaneLocked },
          { label: 'DRM 框架',  value: ds.drmFb0Created ? 'fb0 已创建' : '未初始化', ok: ds.drmFb0Created },
          { label: 'VOP2',      value: ds.vop2Bound ? '已绑定' : '未绑定', ok: ds.vop2Bound },
          { label: 'GPU',       value: ds.gpuFirmwareLoaded ? ds.gpuModel : '驱动未加载', ok: ds.gpuFirmwareLoaded },
          { label: 'Input 注册', value: ds.touchInputRegistered ? ds.touchInputPath : '未注册', ok: ds.touchInputRegistered },
          { label: '触控点数',   value: `${hw.touchPoints} 点`, ok: undefined },
          { label: '校准状态',   value: hw.touchCalibrated ? '已校准' : '未校准', ok: hw.touchCalibrated },
        ].map(f => (
          <div key={f.label} className="flex items-baseline gap-1">
            <span className="text-[9px] text-[#a7b1be] flex-shrink-0 whitespace-nowrap">{f.label}</span>
            <span className={`text-[9px] font-mono truncate ${f.ok === undefined ? 'text-[#172634]' : f.ok ? 'text-green-500' : 'text-red-400'}`}>
              {f.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── 统一 ECharts 图表 ─────────────────────────────────────────────────────────

function MiniTrendChart({
  data,
  color,
  name,
}: {
  data: number[]
  color: string
  name: string
}) {
  return (
    <EChart
      className="h-10 w-full"
      option={{
        color: [color],
        tooltip: {
          trigger: 'axis',
          formatter: (params: { value: number }[]) => `${name}<br/>${params[0]?.value ?? 0}%`,
        },
        grid: { top: 4, right: 4, bottom: 4, left: 4 },
        xAxis: { type: 'category', data: data.map((_, index) => index), show: false, boundaryGap: false },
        yAxis: { type: 'value', show: false, min: 0, max: 100 },
        series: [
          {
            name,
            type: 'line',
            smooth: true,
            showSymbol: false,
            data,
            lineStyle: { width: 2 },
            areaStyle: { opacity: 0.1 },
          },
        ],
      }}
    />
  )
}

function InteractiveHealthGauge({ score, appName }: { score: number; appName: string }) {
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#eab308' : '#ef4444'
  return (
    <Card className="h-full bg-white border border-[rgba(174,174,174,0.45)]" style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
      <Card.Content className="flex h-full flex-col items-center justify-center p-4">
        <EChart
          className="h-32 w-36"
          option={{
            tooltip: { formatter: `${appName}<br/>健康评分：${score}` },
            series: [
              {
                type: 'gauge',
                startAngle: 210,
                endAngle: -30,
                min: 0,
                max: 100,
                radius: '96%',
                center: ['50%', '56%'],
                progress: { show: true, width: 12, itemStyle: { color } },
                axisLine: { lineStyle: { width: 12, color: [[1, '#edf1f5']] } },
                axisTick: { show: false },
                splitLine: { show: false },
                axisLabel: { show: false },
                pointer: { show: false },
                title: { offsetCenter: [0, '44%'], color: '#6f7782', fontSize: 11 },
                detail: {
                  valueAnimation: true,
                  offsetCenter: [0, '8%'],
                  color,
                  fontSize: 30,
                  fontWeight: 700,
                  formatter: '{value}',
                },
                data: [{ value: score, name: '健康评分' }],
              },
            ],
          }}
        />
        <div className="mt-3 text-xs font-semibold text-[#172634]">{appName}</div>
        <div className="mt-1 text-[10px] text-[#a7b1be]">应用可用性、错误率与耗时综合评分</div>
      </Card.Content>
    </Card>
  )
}

function InteractiveTrendChart({
  data,
  selectedIndex,
  onSelect,
}: {
  data: number[]
  selectedIndex: number
  onSelect: (index: number) => void
}) {
  const selectedValue = data[selectedIndex] ?? data[data.length - 1]
  return (
    <Card className="h-full bg-white border border-[rgba(174,174,174,0.45)]" style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
      <Card.Content className="flex h-full flex-col p-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold text-[#172634]">7日健康分走势</div>
          <div className="rounded bg-[#f5f7fb] px-2 py-0.5 text-[10px] font-semibold text-[#1677ff]">{selectedValue}</div>
        </div>
        <EChart
          className="mt-3 h-28 w-full rounded bg-[#fbfcfe]"
          onClick={(params) => {
            const dataIndex = (params as { dataIndex?: number }).dataIndex
            if (typeof dataIndex === 'number') onSelect(dataIndex)
          }}
          option={{
            color: ['#9ec5ff'],
            tooltip: { trigger: 'axis', formatter: (params: { name: string; value: number }[]) => `${params[0]?.name}<br/>健康分：${params[0]?.value ?? 0}` },
            grid: { top: 12, right: 8, bottom: 20, left: 24 },
            xAxis: {
              type: 'category',
              data: data.map((_, index) => `D${index + 1}`),
              axisTick: { show: false },
              axisLine: { show: false },
              axisLabel: { color: '#a7b1be', fontSize: 10 },
            },
            yAxis: {
              type: 'value',
              min: Math.max(0, Math.min(...data) - 8),
              max: 100,
              axisLabel: { show: false },
              splitLine: { lineStyle: { color: '#edf1f5', type: 'dashed' } },
            },
            series: [
              {
                name: '健康分',
                type: 'bar',
                barWidth: 18,
                data: data.map((value, index) => ({
                  value,
                  itemStyle: {
                    color: index === selectedIndex ? '#1677ff' : '#9ec5ff',
                    borderRadius: [3, 3, 0, 0],
                  },
                })),
              },
              {
                name: '趋势',
                type: 'line',
                data,
                smooth: true,
                showSymbol: false,
                lineStyle: { width: 2, color: '#1677ff' },
              },
            ],
          }}
        />
        <div className="mt-2 text-[10px] text-[#6f7782]">
          当前选择：第 {selectedIndex + 1} 日 · 较前日 {selectedIndex > 0 ? selectedValue - data[selectedIndex - 1] : 0} 分
        </div>
      </Card.Content>
    </Card>
  )
}

function InteractiveTraceChart({
  spans,
  totalMs,
  selectedSpanId,
  onSelect,
}: {
  spans: TraceSpan[]
  totalMs: number
  selectedSpanId: string
  onSelect: (id: string) => void
}) {
  const selectedSpan = spans.find(span => span.id === selectedSpanId) ?? spans.find(span => span.status === 'error') ?? spans[0]
  return (
    <div className="space-y-3">
      <EChart
        className="h-[210px] w-full"
        onClick={(params) => {
          const spanId = (params as { data?: { spanId?: string } }).data?.spanId
          if (spanId) onSelect(spanId)
        }}
        option={{
          tooltip: {
            trigger: 'item',
            formatter: (params: { seriesName?: string; data?: { startMs?: number; durationMs?: number; errorMsg?: string } }) => {
              const data = params.data
              if (!data?.durationMs) return ''
              return `${params.seriesName ?? ''}<br/>开始：${data.startMs}ms<br/>耗时：${data.durationMs}ms${data.errorMsg ? `<br/>${data.errorMsg}` : ''}`
            },
          },
          grid: { top: 8, right: 18, bottom: 26, left: 92 },
          xAxis: {
            type: 'value',
            min: 0,
            max: totalMs,
            axisLabel: { color: '#6f7782', fontSize: 10, formatter: (value: number) => `${(value / 1000).toFixed(1)}s` },
            splitLine: { lineStyle: { color: '#edf1f5', type: 'dashed' } },
          },
          yAxis: {
            type: 'category',
            inverse: true,
            data: spans.map(span => span.name),
            axisTick: { show: false },
            axisLine: { show: false },
            axisLabel: { color: '#6f7782', fontSize: 10 },
          },
          series: spans.flatMap((span, spanIndex) => [
            {
              name: `${span.name}-offset`,
              type: 'bar',
              stack: 'trace',
              barWidth: 18,
              silent: true,
              itemStyle: { color: 'transparent' },
              emphasis: { disabled: true },
              data: spans.map((_, rowIndex) => (rowIndex === spanIndex ? span.startMs : 0)),
            },
            {
              name: span.name,
              type: 'bar',
              stack: 'trace',
              barWidth: 18,
              data: spans.map((_, rowIndex) => (
                rowIndex === spanIndex
                  ? {
                      value: span.durationMs,
                      spanId: span.id,
                      startMs: span.startMs,
                      durationMs: span.durationMs,
                      errorMsg: span.errorMsg,
                      itemStyle: {
                        color: span.status === 'error' ? '#ef4444' : '#1677ff',
                        borderColor: selectedSpan?.id === span.id ? '#172634' : 'transparent',
                        borderWidth: selectedSpan?.id === span.id ? 2 : 0,
                        borderRadius: 4,
                      },
                    }
                  : 0
              )),
              label: {
                show: true,
                position: 'insideLeft',
                color: '#fff',
                fontSize: 10,
                formatter: ({ value }: { value: number }) => (
                  value > 0
                    ? span.durationMs >= 1000
                      ? `${(span.durationMs / 1000).toFixed(1)}s`
                      : `${span.durationMs}ms`
                    : ''
                ),
              },
            },
          ]),
        }}
      />
      {selectedSpan && (
        <div className={`rounded border px-3 py-2 text-[11px] ${selectedSpan.status === 'error' ? 'border-red-200 bg-red-50 text-red-500' : 'border-blue-200 bg-blue-50 text-[#6f7782]'}`}>
          <span className="font-semibold text-[#172634]">{selectedSpan.name}</span>
          <span className="ml-2">开始 {selectedSpan.startMs}ms · 耗时 {selectedSpan.durationMs}ms</span>
          {selectedSpan.errorMsg && <span className="ml-2 font-semibold">{selectedSpan.errorMsg}</span>}
        </div>
      )}
    </div>
  )
}

// ─── 主组件 ────────────────────────────────────────────────────────────────────

interface BranchDetailViewProps {
  branchId: string
  onBack: () => void
  initialTab?: Tab
}

export default function BranchDetailView({ branchId, onBack, initialTab = 'device' }: BranchDetailViewProps) {
  const branch = branches.find(b => b.id === branchId)
  const [activeTab, setActiveTab] = useState<Tab>(initialTab)
  const [selectedSn, setSelectedSn] = useState<string>('')
  const [selectedAppSessionId, setSelectedAppSessionId] = useState<string>(appSessionsData[0].id)
  const [selectedTrendIndex, setSelectedTrendIndex] = useState<number>(apps[0].trend.length - 1)
  const [selectedSpanId, setSelectedSpanId] = useState<string>('S003-3')

  useEffect(() => {
    setActiveTab(initialTab)
  }, [branchId, initialTab])

  if (!branch) {
    return (
      <div className="flex items-center justify-center h-full text-[#6f7782]">
        未找到网点数据
        <button onClick={onBack} className="ml-4 text-[#1677ff] text-sm">返回</button>
      </div>
    )
  }

  const deviceList = branchDeviceMap[branchId] ?? []
  const allDeviceSns = deviceList.length > 0 ? deviceList.map(d => d.sn) : ['OH-XXZX-001']
  const currentSn = selectedSn || allDeviceSns[0]

  const hardware = hardwareDetailMap[currentSn]
  const sysInfo  = systemInfoMap[currentSn]
  const saServices = saServicesMap[currentSn] ?? []
  const sysEvents  = systemEventsMap[currentSn] ?? []
  const cpuTrend   = cpuTrendMap[currentSn] ?? []
  const memTrend   = memTrendMap[currentSn] ?? []
  const currentCpu = cpuTrend[cpuTrend.length - 1] ?? 0
  const currentMem = memTrend[memTrend.length - 1] ?? 0

  const branchApp = apps[0]

  // 问题汇总：只展示 USB 外设错误
  const issues: string[] =
    hardware?.usbDevices
      .filter(u => u.status === 'error')
      .map(u => `${u.deviceName}：${u.errorMsg ?? '连接异常'}`) ?? []
  const moduleOverview = [
    {
      title: '系统服务',
      desc: `${saServices.filter(s => s.status === 'running').length}/${Math.max(saServices.length, 1)} 运行`,
      detail: saServices.some(s => s.status !== 'running') ? '存在重启/停止服务' : '核心服务正常',
      tone: saServices.some(s => s.status !== 'running') ? 'text-amber-500' : 'text-emerald-500',
      border: 'border-blue-200',
    },
    {
      title: '启动链路',
      desc: currentCpu > 55 ? '启动后负载偏高' : '启动闭环正常',
      detail: `运行 ${sysInfo?.uptime ?? '--'}`,
      tone: currentCpu > 55 ? 'text-amber-500' : 'text-emerald-500',
      border: 'border-sky-200',
    },
    {
      title: '外设',
      desc: issues.length > 0 ? `${issues.length} 个异常` : '全部绑定',
      detail: `${hardware?.usbDevices.length ?? 0} 个 USB 外设`,
      tone: issues.length > 0 ? 'text-red-500' : 'text-emerald-500',
      border: 'border-orange-200',
    },
    {
      title: '链路',
      desc: hardware?.ethLinkUp ? `${hardware.ethSpeedMbps}Mbps` : '网络断开',
      detail: `丢包 ${hardware?.packetLossRate ?? 0}% · DNS ${hardware?.dnsLatencyMs ?? 0}ms`,
      tone: hardware?.ethLinkUp ? 'text-emerald-500' : 'text-red-500',
      border: 'border-cyan-200',
    },
    {
      title: '应用/会话',
      desc: `${appSessionsData.filter(s => s.status === 'fail').length} 个失败会话`,
      detail: `请求 ${branchApp.networkTime}ms · 错误率 ${branchApp.errorRate}%`,
      tone: appSessionsData.some(s => s.status === 'fail') ? 'text-amber-500' : 'text-emerald-500',
      border: 'border-violet-200',
    },
    {
      title: '日志/告警',
      desc: sysEvents.length > 0 ? `${sysEvents.length} 条事件` : '暂无异常事件',
      detail: sysEvents[0]?.desc ?? '日志链路稳定',
      tone: sysEvents.length > 0 ? 'text-amber-500' : 'text-emerald-500',
      border: 'border-rose-200',
    },
  ]

  // 应用概览 trace
  const currentAppSession: AppSession =
    appSessionsData.find(s => s.id === selectedAppSessionId) ?? appSessionsData[0]
  const traceSpans: TraceSpan[] = currentAppSession.spans
  const totalMs = Math.max(...traceSpans.map(s => s.startMs + s.durationMs))

  const tabs: { id: Tab; label: string }[] = [
    { id: 'device', label: '设备概览' },
    { id: 'app',    label: '应用概览' },
    { id: 'log',    label: '问题追踪' },
  ]

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* ── 顶部三段式导航栏 ─────────────────────────────────────────────── */}
      <div className="flex-shrink-0 bg-white border-b border-[rgba(174,174,174,0.45)]"
           style={{ boxShadow: '0 1px 4px 0 rgba(0,0,0,0.06)' }}>

        {/* 第一行：标题栏 */}
        <div className="flex items-center gap-3 px-5 h-12 border-b border-[rgba(174,174,174,0.25)]">
          {/* 左：返回 + 图标 + 标题 */}
          <button
            onClick={onBack}
            className="flex items-center gap-1 text-xs text-[#6f7782] hover:text-[#172634] transition-colors mr-1"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
            返回
          </button>
          <div className="w-px h-4 bg-[rgba(174,174,174,0.4)]" />
          {/* 蓝色线性显示器图标 */}
          <svg className="w-5 h-5 text-[#1677ff] flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0H3" />
          </svg>
          <span className="text-sm font-bold text-[#172634]">{branch.name}</span>
          <span className="text-xs text-[#6f7782] font-normal">
            在网 {branch.onlineDevices}/{branch.totalDevices} 台
          </span>

          {/* 右：操作图标组（已移除 AI 按钮） */}
          <div className="ml-auto flex items-center gap-2">
            {/* 设置图标 */}
            <button className="w-7 h-7 flex items-center justify-center rounded hover:bg-[rgba(22,119,255,0.06)] text-[#808182] hover:text-[#1677ff] transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
            {/* 设备图标 */}
            <button className="w-7 h-7 flex items-center justify-center rounded hover:bg-[rgba(22,119,255,0.06)] text-[#808182] hover:text-[#1677ff] transition-colors">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18h3" />
              </svg>
            </button>
          </div>
        </div>

        {/* 第二行：筛选栏 */}
        <div className="flex items-center gap-0 px-5 h-10 border-b border-[rgba(174,174,174,0.25)]">
          {/* 设备 SN 下拉 */}
          <div className="flex items-center gap-2 h-7 px-3 rounded border border-[rgba(174,174,174,0.45)] bg-white text-xs text-[#172634] mr-3 cursor-default"
               style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.04)', minWidth: 140 }}>
            <svg className="w-3.5 h-3.5 text-[#808182] flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0H3" />
            </svg>
            <span className="flex-1 truncate">{currentSn}</span>
            <svg className="w-3 h-3 text-[#a7b1be] flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </div>

          {/* 竖线分隔 */}
          <div className="w-px h-4 bg-[rgba(174,174,174,0.4)] mx-3" />

          {/* 标签 / 属性 */}
          <button className="flex items-center gap-1 h-7 px-2.5 rounded text-xs text-[#6f7782] hover:text-[#172634] hover:bg-[rgba(22,119,255,0.04)] transition-colors">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z" />
            </svg>
            标签
          </button>
          <button className="flex items-center gap-1 h-7 px-2.5 rounded text-xs text-[#6f7782] hover:text-[#172634] hover:bg-[rgba(22,119,255,0.04)] transition-colors">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM3.75 12h.007v.008H3.75V12zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm-.375 5.25h.007v.008H3.75v-.008zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
            </svg>
            属性
          </button>

          {/* 右侧时间范围 + 刷新 + 关闭 */}
          <div className="ml-auto flex items-center gap-1.5">
            <button className="w-6 h-6 flex items-center justify-center rounded text-[#808182] hover:text-[#1677ff] hover:bg-[rgba(22,119,255,0.06)] transition-colors">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>
            <div className="flex items-center gap-1.5 h-7 px-3 rounded border border-[rgba(174,174,174,0.45)] bg-white text-[11px] text-[#6f7782] cursor-default"
                 style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.04)' }}>
              <svg className="w-3 h-3 text-[#808182]" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
              </svg>
              2026-04-27 08:00 至 2026-04-28 08:00
            </div>
            <button className="w-6 h-6 flex items-center justify-center rounded text-[#808182] hover:text-[#1677ff] hover:bg-[rgba(22,119,255,0.06)] transition-colors">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
            <div className="w-px h-4 bg-[rgba(174,174,174,0.4)] mx-0.5" />
            {/* 步长 */}
            <button className="flex items-center gap-1 h-7 px-2.5 rounded border border-[rgba(174,174,174,0.35)] bg-white text-[11px] text-[#6f7782] hover:border-[#1677ff] hover:text-[#1677ff] transition-colors"
                    style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.04)' }}>
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              1 分钟
              <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </button>
            {/* 刷新 */}
            <button className="w-7 h-7 flex items-center justify-center rounded border border-[rgba(174,174,174,0.35)] bg-white text-[#808182] hover:text-[#1677ff] hover:border-[#1677ff] transition-colors"
                    style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.04)' }}>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
              </svg>
            </button>
            {/* 关闭 */}
            <button
              onClick={onBack}
              className="flex items-center gap-1 h-7 px-2.5 rounded border border-[rgba(174,174,174,0.35)] bg-white text-[11px] text-[#6f7782] hover:text-red-500 hover:border-red-300 transition-colors"
              style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.04)' }}
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
              关闭
            </button>
          </div>
        </div>

        {/* 第三行：Tab 下划线导航 */}
        <div className="flex items-end gap-1 px-5 h-9">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={[
                'relative h-full px-3 text-xs font-medium transition-colors pb-0',
                activeTab === tab.id
                  ? 'text-[#1677ff]'
                  : 'text-[#172634] hover:text-[#1677ff]',
              ].join(' ')}
            >
              {tab.label}
              {activeTab === tab.id && (
                <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-t-full bg-[#1677ff]" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ─── Tab 1: 设备概览 ─────────────────────────────────────── */}
      {activeTab === 'device' && (
        <div className="flex-1 flex overflow-hidden">
          {/* 左侧设备列表 */}
          <div className="w-52 flex-shrink-0 border-r border-[rgba(174,174,174,0.45)] overflow-y-auto bg-white">
            <div className="p-3 text-xs text-[#6f7782] border-b border-[rgba(174,174,174,0.45)] font-medium">终端设备列表</div>
            {allDeviceSns.map(sn => {
              const dev = deviceList.find(d => d.sn === sn)
              const isSelected = currentSn === sn
              const cpu = dev?.cpuPercent ?? 45
              const isOnline = dev?.isOnline ?? true
              return (
                <button
                  key={sn}
                  onClick={() => setSelectedSn(sn)}
                  className={[
                    'w-full text-left px-3 py-3 border-b border-[rgba(174,174,174,0.25)] transition-colors',
                    isSelected
                      ? 'bg-[rgba(22,119,255,0.04)] border-l-2 border-l-[#1677ff]'
                      : 'hover:bg-[rgba(22,119,255,0.04)]',
                  ].join(' ')}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${isOnline ? 'bg-green-400' : 'bg-[#6f7782]'}`}></span>
                    <span className="text-xs font-mono text-[#172634] truncate">{sn}</span>
                  </div>
                  <div className="text-[10px] text-[#6f7782] mb-1">
                    上线: {dev?.lastOnline?.split(' ')[1] ?? '--'} · {dev?.uptimeHours ?? 0}h
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="flex-1 h-1 bg-[rgba(174,174,174,0.25)] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${cpu > 70 ? 'bg-red-500' : cpu > 50 ? 'bg-yellow-500' : 'bg-green-500'}`}
                        style={{ width: `${cpu}%` }}
                      ></div>
                    </div>
                    <span className={`text-[10px] ${cpu > 70 ? 'text-red-400' : 'text-[#6f7782]'}`}>{cpu}%</span>
                  </div>
                </button>
              )
            })}
          </div>

          {/* 右侧详情 */}
          <motion.div
            className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#f0f1f5]"
            variants={containerVariants}
            initial="hidden"
            animate="show"
          >
            {/* 问题汇总横幅（只展示 USB 外设异常） */}
            {issues.length > 0 && (
              <motion.div variants={itemVariants} className="bg-orange-500/10 border border-orange-500/40 rounded-lg px-4 py-2.5">
                <div className="text-xs font-semibold text-orange-500 mb-1.5">外设异常 · {currentSn}</div>
                <div className="flex flex-wrap gap-2">
                  {issues.map((iss, i) => (
                    <span key={i} className="text-xs bg-orange-500/15 text-orange-600 px-2 py-0.5 rounded flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-orange-500 flex-shrink-0"></span>
                      {iss}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            <motion.section variants={itemVariants}>
              <div className="grid grid-cols-6 gap-3">
                {moduleOverview.map(module => (
                  <div key={module.title} className={`rounded-lg border ${module.border} bg-white p-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)]`}>
                    <div className="text-[10px] font-semibold text-[#6f7782]">{module.title}</div>
                    <div className={`mt-2 text-sm font-bold ${module.tone}`}>{module.desc}</div>
                    <div className="mt-1 truncate text-[10px] text-[#a7b1be]">{module.detail}</div>
                  </div>
                ))}
              </div>
            </motion.section>

            <motion.div
              variants={itemVariants}
              className="rounded-lg border border-blue-200 bg-blue-50/70 px-4 py-3"
            >
              <div className="flex items-center gap-2">
                <span className="h-7 w-1 rounded-full bg-[#1677ff]" />
                <div>
                  <div className="text-sm font-bold text-[#172634]">硬件系统 · 系统服务</div>
                  <div className="text-[10px] text-[#6f7782]">系统基础信息、CPU/内存和 SA 服务集中展示</div>
                </div>
              </div>
            </motion.div>

            {/* ── 系统基础信息 ── */}
            {sysInfo && (
              <motion.section variants={itemVariants}>
                <div className="text-xs font-semibold text-[#1677ff] mb-2 flex items-center gap-2">
                  <span className="w-1 h-3 bg-[#1677ff] rounded-full"></span>
                  系统信息与运行状态
                </div>
                <Card className="bg-white border border-[rgba(174,174,174,0.45)]"
                      style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
                  <Card.Content className="p-3">
                    <div className="grid grid-cols-3 gap-x-6 gap-y-1.5">
                      {[
                        { label: '设备名称', value: sysInfo.deviceName },
                        { label: '序列号',   value: sysInfo.sn },
                        { label: '设备型号', value: sysInfo.model },
                        { label: '系统版本', value: sysInfo.osVersion },
                        { label: '持续运行', value: sysInfo.uptime },
                      ].map(item => (
                        <div key={item.label} className="flex items-baseline gap-2">
                          <span className="text-[10px] text-[#a7b1be] flex-shrink-0">{item.label}</span>
                          <span className="text-[10px] text-[#172634] font-mono truncate">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </Card.Content>
                </Card>
              </motion.section>
            )}

            {/* ── CPU / 内存趋势 ── */}
            {(cpuTrend.length > 0 || memTrend.length > 0) && (
              <motion.section variants={itemVariants}>
                <div className="text-xs font-semibold text-purple-500 mb-2 flex items-center gap-2">
                  <span className="w-1 h-3 bg-purple-500 rounded-full"></span>
                  启动链路 · CPU / 内存趋势（24h）
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {/* CPU */}
                  <Card className="bg-white border border-[rgba(174,174,174,0.45)]"
                        style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
                    <Card.Content className="p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] text-[#6f7782]">CPU 使用率</span>
                        <span className={`text-sm font-bold ${currentCpu > 70 ? 'text-red-400' : currentCpu > 50 ? 'text-yellow-500' : 'text-[#172634]'}`}>
                          {currentCpu}%
                        </span>
                      </div>
                      <MiniTrendChart data={cpuTrend} color="#1677ff" name="CPU 使用率" />
                      <div className="flex justify-between mt-1 text-[9px] text-[#a7b1be]">
                        <span>06:00</span>
                        <span>12:00</span>
                        <span>18:00</span>
                        <span>现在</span>
                      </div>
                    </Card.Content>
                  </Card>
                  {/* 内存 */}
                  <Card className="bg-white border border-[rgba(174,174,174,0.45)]"
                        style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
                    <Card.Content className="p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] text-[#6f7782]">内存使用率</span>
                        <span className={`text-sm font-bold ${currentMem > 70 ? 'text-red-400' : currentMem > 60 ? 'text-yellow-500' : 'text-[#172634]'}`}>
                          {currentMem}%
                        </span>
                      </div>
                      <MiniTrendChart data={memTrend} color="#22c55e" name="内存使用率" />
                      <div className="flex justify-between mt-1 text-[9px] text-[#a7b1be]">
                        <span>06:00</span>
                        <span>12:00</span>
                        <span>18:00</span>
                        <span>现在</span>
                      </div>
                    </Card.Content>
                  </Card>
                </div>
              </motion.section>
            )}

            {/* ── SA 服务状态 ── */}
            {saServices.length > 0 && (
              <motion.section variants={itemVariants}>
                <div className="text-xs font-semibold text-sky-500 mb-2 flex items-center gap-2">
                  <span className="w-1 h-3 bg-sky-500 rounded-full"></span>
                  系统服务状态
                </div>
                <Card className="bg-white border border-[rgba(174,174,174,0.45)]"
                      style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
                  <Card.Content className="p-3">
                    <div className="grid grid-cols-4 gap-2">
                      {saServices.map(sa => (
                        <div
                          key={sa.id}
                          className={[
                            'flex items-center gap-1.5 rounded px-2.5 py-1.5',
                            sa.status === 'restarting' ? 'bg-amber-50' : 'bg-[#FAFAFA]',
                          ].join(' ')}
                        >
                          <span
                            className={[
                              'w-1.5 h-1.5 rounded-full flex-shrink-0',
                              sa.status === 'running'    ? 'bg-green-400' :
                              sa.status === 'restarting' ? 'bg-amber-400 animate-pulse' :
                              'bg-red-400',
                            ].join(' ')}
                          />
                          <span className="flex-1 text-[10px] text-[#172634] font-mono truncate">{sa.name}</span>
                          <span
                            className={[
                              'text-[9px] flex-shrink-0',
                              sa.status === 'running'    ? 'text-green-500' :
                              sa.status === 'restarting' ? 'text-amber-500' :
                              'text-red-500',
                            ].join(' ')}
                          >
                            {sa.status === 'running' ? '运行' : sa.status === 'restarting' ? '重启中' : '停止'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </Card.Content>
                </Card>
              </motion.section>
            )}

            {/* ── 硬件层 ── */}
            <motion.section variants={itemVariants}>
              <div className="text-xs font-semibold text-green-500 mb-2 flex items-center gap-2">
                <span className="w-1 h-3 bg-green-500 rounded-full"></span>
                硬件层
              </div>
              {hardware ? (
                <div className="space-y-3">
                  {/* 第一行：屏幕 / 有线网络 / 音频 */}
                  <div className="grid grid-cols-3 gap-3">
                    {/* 屏幕显示（去掉 CPU温度 和 散热 行） */}
                    <Card className="bg-white border border-[rgba(174,174,174,0.45)]"
                          style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
                      <Card.Content className="p-3 space-y-1.5">
                        <div className="text-[10px] font-semibold text-[#6f7782] mb-1.5 flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${hardware.screenPowerState === 'on' ? 'bg-green-400' : 'bg-[#6f7782]'}`}></span>
                          屏幕显示
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-[#6f7782]">电源状态</span>
                          <span className={`font-medium ${hardware.screenPowerState === 'on' ? 'text-green-400' : hardware.screenPowerState === 'sleep' ? 'text-yellow-400' : 'text-[#6f7782]'}`}>
                            {hardware.screenPowerState === 'on' ? '开启' : hardware.screenPowerState === 'sleep' ? '休眠' : '关闭'}
                          </span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-[#6f7782]">分辨率</span>
                          <span className="text-[#172634] font-mono">{hardware.screenResolution}</span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-[#6f7782]">亮度</span>
                          <span className="text-[#172634]">{hardware.screenBrightness} / 255</span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-[#6f7782]">方向</span>
                          <span className="text-[#172634]">{hardware.screenOrientation === 'landscape' ? '横屏' : '竖屏'}</span>
                        </div>
                      </Card.Content>
                    </Card>

                    {/* 有线网络 */}
                    <Card className="bg-white border border-[rgba(174,174,174,0.45)]"
                          style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
                      <Card.Content className="p-3 space-y-1.5">
                        <div className="text-[10px] font-semibold text-[#6f7782] mb-1.5 flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${hardware.ethLinkUp && hardware.packetLossRate < 5 ? 'bg-green-400' : hardware.ethLinkUp ? 'bg-yellow-400' : 'bg-red-400'}`}></span>
                          有线网络
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-[#6f7782]">链路</span>
                          <span className={`font-medium ${hardware.ethLinkUp ? 'text-green-400' : 'text-red-400'}`}>
                            {hardware.ethLinkUp ? `${hardware.ethSpeedMbps}Mbps · ${hardware.ethDuplex === 'full' ? '全双工' : '半双工'}` : '断开'}
                          </span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-[#6f7782]">丢包率</span>
                          <span className={`font-medium ${hardware.packetLossRate > 5 ? 'text-red-400' : hardware.packetLossRate > 1 ? 'text-yellow-400' : 'text-green-400'}`}>
                            {hardware.packetLossRate}%
                          </span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-[#6f7782]">TCP重传率</span>
                          <span className={`font-medium ${hardware.tcpRetransRate > 3 ? 'text-red-400' : hardware.tcpRetransRate > 1 ? 'text-yellow-400' : 'text-green-400'}`}>
                            {hardware.tcpRetransRate}%
                          </span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-[#6f7782]">DNS延迟</span>
                          <span className={`font-medium ${hardware.dnsLatencyMs > 200 ? 'text-red-400' : hardware.dnsLatencyMs > 50 ? 'text-yellow-400' : 'text-green-400'}`}>
                            {hardware.dnsLatencyMs >= 9999 ? '不可达' : `${hardware.dnsLatencyMs}ms`}
                          </span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-[#6f7782]">网关</span>
                          <span className={`font-medium ${hardware.gatewayReachable ? 'text-green-400' : 'text-red-400'}`}>
                            {hardware.gatewayReachable ? '可达' : '不可达'}
                          </span>
                        </div>
                      </Card.Content>
                    </Card>

                    {/* 音频 */}
                    <Card className="bg-white border border-[rgba(174,174,174,0.45)]"
                          style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
                      <Card.Content className="p-3 space-y-1.5">
                        <div className="text-[10px] font-semibold text-[#6f7782] mb-1.5 flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${hardware.audioReady && hardware.audioDriverErrors === 0 ? 'bg-green-400' : hardware.audioReady ? 'bg-yellow-400' : 'bg-red-400'}`}></span>
                          音频模块
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-[#6f7782]">设备就绪</span>
                          <span className={`font-medium ${hardware.audioReady ? 'text-green-400' : 'text-red-400'}`}>
                            {hardware.audioReady ? '正常' : '异常'}
                          </span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-[#6f7782]">外放</span>
                          <span className={`font-medium ${hardware.speakerAvailable ? 'text-green-400' : 'text-[#6f7782]'}`}>
                            {hardware.speakerAvailable ? '可用' : '不可用'}
                          </span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-[#6f7782]">麦克风</span>
                          <span className={`font-medium ${hardware.micAvailable ? 'text-green-400' : 'text-[#6f7782]'}`}>
                            {hardware.micAvailable ? '可用' : '不适用'}
                          </span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-[#6f7782]">驱动错误</span>
                          <span className={`font-medium ${hardware.audioDriverErrors > 0 ? 'text-red-400' : 'text-green-400'}`}>
                            {hardware.audioDriverErrors > 0 ? `${hardware.audioDriverErrors} 次` : '无'}
                          </span>
                        </div>
                      </Card.Content>
                    </Card>
                  </div>

                  {/* 第二行：触摸屏 / eMMC存储 / RTC时钟 */}
                  <div className="grid grid-cols-3 gap-3">
                    {/* 触摸屏 */}
                    <Card className="bg-white border border-[rgba(174,174,174,0.45)]"
                          style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
                      <Card.Content className="p-3 space-y-1.5">
                        <div className="text-[10px] font-semibold text-[#6f7782] mb-1.5 flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${!hardware.touchConnected && hardware.touchPoints === 0 ? 'bg-[#6f7782]' : hardware.touchConnected && hardware.touchCalibrated ? 'bg-green-400' : 'bg-red-400'}`}></span>
                          触摸屏
                        </div>
                        {hardware.touchPoints === 0 ? (
                          <div className="text-[10px] text-[#6f7782] py-1">此设备无触摸屏</div>
                        ) : (
                          <>
                            <div className="flex justify-between text-[10px]">
                              <span className="text-[#6f7782]">连接状态</span>
                              <span className={`font-medium ${hardware.touchConnected ? 'text-green-400' : 'text-red-400'}`}>
                                {hardware.touchConnected ? '已连接' : '未连接'}
                              </span>
                            </div>
                            <div className="flex justify-between text-[10px]">
                              <span className="text-[#6f7782]">响应延迟</span>
                              <span className={`font-medium ${hardware.touchResponseMs > 50 ? 'text-red-400' : hardware.touchResponseMs > 30 ? 'text-yellow-400' : 'text-green-400'}`}>
                                {hardware.touchResponseMs}ms
                              </span>
                            </div>
                            <div className="flex justify-between text-[10px]">
                              <span className="text-[#6f7782]">多点触控</span>
                              <span className="text-[#172634] font-medium">{hardware.touchPoints} 点</span>
                            </div>
                            <div className="flex justify-between text-[10px]">
                              <span className="text-[#6f7782]">校准状态</span>
                              <span className={`font-medium ${hardware.touchCalibrated ? 'text-green-400' : 'text-yellow-400'}`}>
                                {hardware.touchCalibrated ? '已校准' : '未校准'}
                              </span>
                            </div>
                          </>
                        )}
                      </Card.Content>
                    </Card>

                    {/* eMMC存储 */}
                    <Card className="bg-white border border-[rgba(174,174,174,0.45)]"
                          style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
                      <Card.Content className="p-3 space-y-1.5">
                        <div className="text-[10px] font-semibold text-[#6f7782] mb-1.5 flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${hardware.emmcPreEol === 1 && hardware.emmcLifeA < 7 ? 'bg-green-400' : hardware.emmcPreEol === 2 || hardware.emmcLifeA >= 7 ? 'bg-yellow-400' : 'bg-red-400'}`}></span>
                          eMMC 存储
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-[#6f7782]">寿命等级 A</span>
                          <span className={`font-medium ${hardware.emmcLifeA >= 9 ? 'text-red-400' : hardware.emmcLifeA >= 7 ? 'text-yellow-400' : 'text-green-400'}`}>
                            Level {hardware.emmcLifeA} / 10
                          </span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-[#6f7782]">寿命等级 B</span>
                          <span className={`font-medium ${hardware.emmcLifeB >= 9 ? 'text-red-400' : hardware.emmcLifeB >= 7 ? 'text-yellow-400' : 'text-green-400'}`}>
                            Level {hardware.emmcLifeB} / 10
                          </span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-[#6f7782]">Pre-EOL</span>
                          <span className={`font-medium ${hardware.emmcPreEol === 3 ? 'text-red-400' : hardware.emmcPreEol === 2 ? 'text-yellow-400' : 'text-green-400'}`}>
                            {hardware.emmcPreEol === 1 ? '正常' : hardware.emmcPreEol === 2 ? '预警' : '紧急'}
                          </span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-[#6f7782]">读写错误</span>
                          <span className={`font-medium ${hardware.emmcReadWriteErrors > 0 ? 'text-red-400' : 'text-green-400'}`}>
                            {hardware.emmcReadWriteErrors > 0 ? `${hardware.emmcReadWriteErrors} 次` : '无'}
                          </span>
                        </div>
                      </Card.Content>
                    </Card>

                    {/* RTC时钟 */}
                    <Card className="bg-white border border-[rgba(174,174,174,0.45)]"
                          style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
                      <Card.Content className="p-3 space-y-1.5">
                        <div className="text-[10px] font-semibold text-[#6f7782] mb-1.5 flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${hardware.rtcTimeDeltaSec <= 0.5 ? 'bg-green-400' : hardware.rtcTimeDeltaSec <= 2 ? 'bg-yellow-400' : 'bg-red-400'}`}></span>
                          RTC 时钟
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-[#6f7782]">时间偏差</span>
                          <span className={`font-medium ${hardware.rtcTimeDeltaSec > 2 ? 'text-red-400' : hardware.rtcTimeDeltaSec > 1 ? 'text-yellow-400' : 'text-green-400'}`}>
                            {hardware.rtcTimeDeltaSec}s
                          </span>
                        </div>
                        <div className="flex justify-between text-[10px]">
                          <span className="text-[#6f7782]">同步状态</span>
                          <span className={`font-medium ${hardware.rtcTimeDeltaSec > 2 ? 'text-red-400' : hardware.rtcTimeDeltaSec > 1 ? 'text-yellow-400' : 'text-green-400'}`}>
                            {hardware.rtcTimeDeltaSec > 2 ? '偏差过大' : hardware.rtcTimeDeltaSec > 1 ? '轻微偏差' : '时间同步'}
                          </span>
                        </div>
                      </Card.Content>
                    </Card>
                  </div>
                </div>
              ) : (
                <Card className="bg-white border border-[rgba(174,174,174,0.45)]">
                  <Card.Content className="p-3">
                    <div className="text-xs text-[#6f7782]">暂无该设备硬件层数据</div>
                  </Card.Content>
                </Card>
              )}
            </motion.section>

            {/* ── 系统异常事件 ── */}
            <motion.section variants={itemVariants}>
              <div className="text-xs font-semibold text-amber-500 mb-2 flex items-center gap-2">
                <span className="w-1 h-3 bg-amber-500 rounded-full"></span>
                日志 / 告警事件
              </div>
              <Card className="bg-white border border-[rgba(174,174,174,0.45)]"
                    style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
                <Card.Content className="p-3">
                  {sysEvents.length > 0 ? (
                    <div className="space-y-2">
                      {sysEvents.map((evt, i) => (
                        <div key={i} className="flex items-center gap-3 bg-amber-50 border border-amber-200/60 rounded-lg px-3 py-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0"></span>
                          <span className="text-[10px] font-mono text-[#a7b1be] flex-shrink-0">{evt.time}</span>
                          <span className="text-[10px] font-semibold text-amber-600 flex-shrink-0">{evt.type}</span>
                          <span className="text-xs text-[#172634] flex-1">{evt.desc}</span>
                          {evt.durationMs > 0 && (
                            <span className="text-[10px] text-[#6f7782] flex-shrink-0">{evt.durationMs}ms</span>
                          )}
                          <button
                            onClick={() => setActiveTab('log')}
                            className="flex-shrink-0 text-[10px] text-[#1677ff] hover:underline font-medium"
                          >
                            追踪问题 →
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-[#6f7782] py-1">无系统异常事件</div>
                  )}
                </Card.Content>
              </Card>
            </motion.section>

            <motion.div
              variants={itemVariants}
              className="rounded-lg border border-green-200 bg-green-50/70 px-4 py-3"
            >
              <div className="flex items-center gap-2">
                <span className="h-7 w-1 rounded-full bg-green-500" />
                <div>
                  <div className="text-sm font-bold text-[#172634]">外设与链路</div>
                  <div className="text-[10px] text-[#6f7782]">外设绑定、显示子系统和有线网络链路分区展示</div>
                </div>
              </div>
            </motion.div>

            {/* ── 硬件层外设链路 ── */}
            <motion.section variants={itemVariants}>
              <div className="text-xs font-semibold mb-2 flex items-center gap-2" style={{ color: '#f97316' }}>
                <span className="w-1 h-3 rounded-full" style={{ backgroundColor: '#f97316' }}></span>
                外设 · USB 绑定与显示子系统
              </div>
              {hardware ? (
                <div className="space-y-3">
                  {hardware.usbDevices.length > 0 && (
                    <div>
                      <div className="text-[10px] font-semibold text-[#6f7782] mb-2 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#f97316' }}></span>
                        USB 外设绑定
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        {hardware.usbDevices.map((usb) => {
                          return (
                            <UsbPeripheralCard
                              key={usb.port}
                              usb={usb}
                              onJumpLog={usb.status === 'error' ? () => {
                                setActiveTab('log')
                              } : undefined}
                            />
                          )
                        })}
                      </div>
                    </div>
                  )}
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

            <motion.div
              variants={itemVariants}
              className="rounded-lg border border-violet-200 bg-violet-50/70 px-4 py-3"
            >
              <div className="flex items-center gap-2">
                <span className="h-7 w-1 rounded-full bg-violet-500" />
                <div>
                  <div className="text-sm font-bold text-[#172634]">应用 / 会话</div>
                  <div className="text-[10px] text-[#6f7782]">业务会话、页面耗时、请求错误和故障流程入口</div>
                </div>
              </div>
            </motion.div>
            <motion.section variants={itemVariants}>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: '应用健康分', value: `${branchApp.healthScore}`, tone: branchApp.healthScore >= 80 ? 'text-green-500' : 'text-yellow-500' },
                  { label: '请求耗时', value: `${branchApp.networkTime}ms`, tone: branchApp.networkTime > 300 ? 'text-red-400' : 'text-[#172634]' },
                  { label: '错误率', value: `${branchApp.errorRate}%`, tone: branchApp.errorRate > 2 ? 'text-red-400' : 'text-[#172634]' },
                  { label: '失败会话', value: `${appSessionsData.filter(s => s.status === 'fail').length}`, tone: 'text-red-400' },
                ].map(item => (
                  <Card key={item.label} className="bg-white border border-[rgba(174,174,174,0.45)]" style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
                    <Card.Content className="p-3">
                      <div className="text-[10px] text-[#6f7782]">{item.label}</div>
                      <div className={`mt-1 text-xl font-bold ${item.tone}`}>{item.value}</div>
                    </Card.Content>
                  </Card>
                ))}
              </div>
            </motion.section>
          </motion.div>
        </div>
      )}

      {/* ─── Tab 2: 应用概览 ─────────────────────────────────────── */}
      {activeTab === 'app' && (
        <motion.div
          className="flex-1 overflow-y-auto p-5 bg-[#f0f1f5]"
          variants={containerVariants}
          initial="hidden"
          animate="show"
        >
          <motion.div variants={itemVariants} className="mb-5 grid grid-cols-[180px_minmax(0,1fr)_260px] gap-4">
            <InteractiveHealthGauge score={branchApp.healthScore} appName={branchApp.name} />
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: '崩溃率',     value: `${branchApp.crashRate}%`,       warn: branchApp.crashRate > 1 },
                { label: '网络耗时',   value: `${branchApp.networkTime}ms`,     warn: branchApp.networkTime > 300 },
                { label: '错误率',     value: `${branchApp.errorRate}%`,        warn: branchApp.errorRate > 2 },
                { label: '健康趋势',   value: `7日均分 ${Math.round(branchApp.trend.reduce((a, b) => a + b, 0) / branchApp.trend.length)}`, warn: false },
              ].map(m => (
                <Card key={m.label} className="bg-white border border-[rgba(174,174,174,0.45)]"
                      style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
                  <Card.Content className="p-3">
                    <div className={`text-lg font-bold ${m.warn ? 'text-red-400' : 'text-[#172634]'}`}>{m.value}</div>
                    <div className="text-xs text-[#6f7782]">{m.label}</div>
                    <div className="mt-2 h-1.5 rounded-full bg-[#eef2f7]">
                      <div
                        className={`h-1.5 rounded-full ${m.warn ? 'bg-red-400' : 'bg-[#1677ff]'}`}
                        style={{ width: m.label === '健康趋势' ? '78%' : m.label === '网络耗时' ? '62%' : m.label === '错误率' ? '36%' : '18%' }}
                      />
                    </div>
                  </Card.Content>
                </Card>
              ))}
            </div>
            <InteractiveTrendChart
              data={branchApp.trend}
              selectedIndex={selectedTrendIndex}
              onSelect={setSelectedTrendIndex}
            />
          </motion.div>

          {/* 下方：会话列表（左） + Trace 瀑布图（右） */}
          <motion.div variants={itemVariants}>
            <h3 className="text-sm font-semibold text-[#172634] mb-3">会话链路</h3>
            <div className="flex gap-3" style={{ minHeight: 240 }}>
              {/* 左侧会话列表 */}
              <div className="w-52 flex-shrink-0">
                <Card className="bg-white border border-[rgba(174,174,174,0.45)] h-full"
                      style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
                  <Card.Content className="p-0 h-full">
                    <div className="px-3 py-2 text-[10px] font-semibold text-[#a7b1be] uppercase tracking-widest border-b border-[rgba(174,174,174,0.45)]">
                      会话列表
                    </div>
                    {appSessionsData.map(s => {
                      const isSelected = s.id === selectedAppSessionId
                      return (
                        <button
                          key={s.id}
                          onClick={() => {
                            setSelectedAppSessionId(s.id)
                            setSelectedSpanId(s.spans.find(span => span.status === 'error')?.id ?? s.spans[0].id)
                          }}
                          className={[
                            'w-full text-left px-3 py-2.5 border-b border-[rgba(174,174,174,0.2)] transition-colors',
                            isSelected
                              ? 'bg-[rgba(22,119,255,0.04)] border-l-2 border-l-[#1677ff]'
                              : 'hover:bg-[rgba(22,119,255,0.04)]',
                          ].join(' ')}
                        >
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <span className={`text-xs font-semibold ${isSelected ? 'text-[#1677ff]' : 'text-[#172634]'}`}>
                              {s.label}
                            </span>
                            <span
                              className={[
                                'ml-auto text-[9px] px-1 py-0.5 rounded font-medium',
                                s.status === 'success'
                                  ? 'bg-green-50 text-green-600 border border-green-200'
                                  : 'bg-red-50 text-red-500 border border-red-200',
                              ].join(' ')}
                            >
                              {s.status === 'success' ? '成功' : '失败'}
                            </span>
                          </div>
                          <div className="text-[10px] text-[#6f7782]">{s.time}</div>
                        </button>
                      )
                    })}
                  </Card.Content>
                </Card>
              </div>

              {/* 右侧 Trace 瀑布图 */}
              <div className="flex-1">
                <Card className="bg-white border border-[rgba(174,174,174,0.45)] h-full"
                      style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
                  <Card.Content className="p-4">
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-xs font-semibold text-[#172634]">{currentAppSession.label}</span>
                      <span
                        className={[
                          'text-[9px] px-1.5 py-0.5 rounded font-medium',
                          currentAppSession.status === 'success'
                            ? 'bg-green-50 text-green-600 border border-green-200'
                            : 'bg-red-50 text-red-500 border border-red-200',
                        ].join(' ')}
                      >
                        {currentAppSession.status === 'success' ? '成功' : '失败'}
                      </span>
                      <span className="ml-auto text-[10px] text-[#a7b1be]">
                        总耗时 {(totalMs / 1000).toFixed(2)}s
                      </span>
                    </div>

                    <InteractiveTraceChart
                      spans={traceSpans}
                      totalMs={totalMs}
                      selectedSpanId={selectedSpanId}
                      onSelect={setSelectedSpanId}
                    />

                    {/* 错误信息（若有） */}
                    {traceSpans.some(s => s.status === 'error') && (
                      <div className="mt-4 bg-red-500/10 border border-red-300/50 rounded-lg px-3 py-2">
                        {traceSpans.filter(s => s.status === 'error').map(s => (
                          <div key={s.id} className="flex items-start gap-2 text-xs text-red-500">
                            <span className="font-semibold flex-shrink-0">{s.name}：</span>
                            <span>{s.errorMsg}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card.Content>
                </Card>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* ─── Tab 3: 问题追踪（业务故障链路拓扑）─────────────────── */}
      {activeTab === 'log' && (
        <ProblemTraceView branchName={branch.name} deviceSn={currentSn} />
      )}
    </div>
  )
}
