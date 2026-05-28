import { Card } from '@heroui/react/card'
import { alerts, stats } from '../data/mockData'

interface InsightOverviewViewProps {
  onProblemTrace: (branchId: string) => void
}

const kpis = [
  { title: '在网设备', value: '7', desc: '总计7台', accent: '#1677ff' },
  { title: '未处理告警', value: '4', desc: 'P1-1 / P2-3', accent: '#ff4d57' },
  { title: 'P1告警', value: '1', desc: '需优先处置', accent: '#f97316' },
  { title: '外设异常', value: '1', desc: '台设备外设故障', accent: '#ef4444' },
  { title: '系统事件', value: '2', desc: '含卡顿/重启事件', accent: '#9254de' },
  { title: 'CPU均值', value: '33%', desc: '全网设备平均值', accent: '#22c55e' },
  { title: '内存均值', value: '54%', desc: '全网设备平均值', accent: '#5b8ff9' },
  { title: 'SA服务异常', value: '1', desc: 'restarting/stopped', accent: '#eab308' },
]

const branchCards = [
  {
    id: 'xxzx',
    targetBranchId: 'xxzx',
    name: '信息中心',
    status: '警告',
    statusClass: 'border-amber-200 bg-amber-50 text-amber-600',
    online: '4/4',
    cpu: 0,
    mem: 0,
    lag: 1,
    alerts: 2,
    chips: ['P1 · 1', 'P2 · 1'],
    summary: 'UI 帧率劣化与 USB 打印外设异常集中在 OH-XXZX-001，建议优先分析业务打印链路。',
  },
  {
    id: 'hb',
    targetBranchId: 'hb',
    name: '环北支行',
    status: '正常',
    statusClass: 'border-emerald-200 bg-emerald-50 text-emerald-600',
    online: '3/3',
    cpu: 0,
    mem: 0,
    lag: 0,
    alerts: 2,
    chips: ['P2 · 2'],
    summary: '容量预警与 hilogd 重启为待处理事件，当前业务链路未出现阻断。',
  },
  {
    id: 'xihu',
    targetBranchId: 'xxzx',
    name: '西湖支行',
    status: '警告',
    statusClass: 'border-amber-200 bg-amber-50 text-amber-600',
    online: '5/5',
    cpu: 1,
    mem: 0,
    lag: 1,
    alerts: 2,
    chips: ['P2 · 2'],
    summary: '柜面终端出现短时 UI 卡顿，打印链路耗时升高，建议联动信息中心故障路径排查。',
  },
  {
    id: 'binjiang',
    targetBranchId: 'hb',
    name: '滨江支行',
    status: '正常',
    statusClass: 'border-emerald-200 bg-emerald-50 text-emerald-600',
    online: '4/4',
    cpu: 0,
    mem: 0,
    lag: 0,
    alerts: 1,
    chips: ['P3 · 1'],
    summary: '业务链路正常，仅存在低优先级容量趋势提醒，可按日常巡检处理。',
  },
  {
    id: 'gongshu',
    targetBranchId: 'hb',
    name: '拱墅支行',
    status: '正常',
    statusClass: 'border-emerald-200 bg-emerald-50 text-emerald-600',
    online: '3/3',
    cpu: 0,
    mem: 0,
    lag: 0,
    alerts: 0,
    chips: ['健康'],
    summary: '设备在线率稳定，应用会话闭环正常，当前无阻断类事件。',
  },
  {
    id: 'yuhang',
    targetBranchId: 'xxzx',
    name: '余杭支行',
    status: '关注',
    statusClass: 'border-blue-200 bg-blue-50 text-blue-600',
    online: '4/4',
    cpu: 0,
    mem: 1,
    lag: 0,
    alerts: 1,
    chips: ['P2 · 1'],
    summary: '内存峰值上升并伴随偶发操作耗时波动，建议下钻查看应用会话链路。',
  },
]

const statusLabel = {
  open: '待处理',
  processing: '处理中',
  closed: '已关闭',
}

const linkNodes = [
  { name: 'OH 终端', desc: '7 台在线', value: '100%', status: '正常', color: '#1677ff' },
  { name: 'Agent 采集', desc: '30s 周期', value: '99.98%', status: '正常', color: '#22c55e' },
  { name: '本地缓冲', desc: '12.4MB', value: '0 丢失', status: '正常', color: '#14b8a6' },
  { name: '接入网关', desc: 'mTLS', value: '8.3s', status: '正常', color: '#5b8ff9' },
  { name: '流式处理', desc: '分钟聚合', value: '156ms', status: '关注', color: '#f59e0b' },
  { name: '大屏展示', desc: 'WebSocket', value: '28ms', status: '正常', color: '#9254de' },
]

const appOverviewMetrics = [
  { label: '活跃会话', value: '16', desc: '柜面交易系统', tone: 'text-[#1677ff]' },
  { label: '首屏耗时', value: '780ms', desc: 'P75 环比下降 0.14%', tone: 'text-emerald-500' },
  { label: '请求错误率', value: '7.14%', desc: '打印网关波动', tone: 'text-amber-500' },
  { label: '失败会话', value: '1', desc: '凭条打印超时', tone: 'text-red-500' },
]

const latestEvents = [
  { time: '09:23', title: '凭条打印会话失败', desc: 'OH-XXZX-001 · USB-C1 缺纸导致任务超时', level: 'P2' },
  { time: '08:23', title: '窗口渲染冻结', desc: 'CounterApp.main 主线程阻塞 2300ms', level: 'P1' },
  { time: '07:45', title: 'hilogd 服务重启', desc: 'OH-HB-002 · 10 分钟内重启 5 次', level: 'P2' },
]

function KpiCard({ title, value, desc, accent }: (typeof kpis)[number]) {
  return (
    <Card className="h-[112px] rounded border border-[rgba(174,174,174,0.42)] bg-white shadow-none">
      <Card.Content className="flex h-full flex-col justify-between p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-[#6f7782]">{title}</span>
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accent }} />
        </div>
        <div className="flex items-end gap-1">
          <span className="text-2xl font-bold leading-none text-[#172634]">{value}</span>
        </div>
        <div className="text-[10px] text-[#a7b1be]">{desc}</div>
      </Card.Content>
    </Card>
  )
}

function BranchCard({
  branch,
  onDrillDown,
}: {
  branch: (typeof branchCards)[number]
  onDrillDown: () => void
}) {
  return (
    <button
      type="button"
      onClick={onDrillDown}
      className="h-full min-h-[220px] rounded border border-[rgba(174,174,174,0.42)] bg-white text-left shadow-none transition hover:-translate-y-0.5 hover:border-[#1677ff] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1677ff]"
    >
      <div className="flex h-full flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-[#172634]">{branch.name}</h3>
              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${branch.statusClass}`}>
                {branch.status}
              </span>
            </div>
            <div className="mt-1 text-[11px] text-[#6f7782]">在线 {branch.online}</div>
          </div>
          <div className="flex gap-1.5">
            {branch.chips.map(chip => (
              <span key={chip} className="rounded border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-500">
                {chip}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-2 text-center">
          {[
            ['CPU问题', branch.cpu],
            ['内存问题', branch.mem],
            ['卡顿问题', branch.lag],
            ['待处理告警', branch.alerts],
          ].map(([label, value]) => (
            <div key={label} className="flex h-[66px] flex-col items-center justify-center rounded bg-[#f5f7fb] px-2 py-2">
              <div className="text-[10px] text-[#6f7782]">{label}</div>
              <div className={`mt-1 text-lg font-bold ${Number(value) > 0 ? 'text-[#ff4d57]' : 'text-[#172634]'}`}>{value}</div>
            </div>
          ))}
        </div>

        <p className="mt-3 min-h-[42px] flex-1 text-[11px] leading-relaxed text-[#6f7782]">{branch.summary}</p>

        <div className="mt-auto flex items-center justify-end gap-2 pt-3">
          <span className="text-sm text-[#1677ff]">›</span>
        </div>
      </div>
    </button>
  )
}

function LinkOverviewCard() {
  return (
    <Card className="h-full rounded border border-[rgba(174,174,174,0.42)] bg-white shadow-none">
      <Card.Content className="flex h-full flex-col p-0">
        <div className="flex h-[56px] flex-shrink-0 items-center justify-between border-b border-[rgba(174,174,174,0.28)] px-4">
          <div>
            <div className="text-sm font-bold text-[#172634]">链路概览</div>
            <div className="mt-0.5 text-[10px] text-[#a7b1be]">设备采集 → 平台处理 → 大屏展示</div>
          </div>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-600">
            端到端 212ms
          </span>
        </div>
        <div className="flex flex-1 items-center px-4">
          <div className="grid w-full grid-cols-6 gap-3">
            {linkNodes.map((node, index) => (
              <div key={node.name} className="relative min-h-[138px] rounded border border-[rgba(174,174,174,0.32)] bg-[#fbfcfe] p-3">
                {index < linkNodes.length - 1 && (
                  <span className="absolute -right-3 top-1/2 z-10 h-px w-3 bg-[#cbd5e1]" />
                )}
                <div className="flex items-center justify-between">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: node.color }} />
                  <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${node.status === '关注' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>
                    {node.status}
                  </span>
                </div>
                <div className="mt-4 text-sm font-bold text-[#172634]">{node.name}</div>
                <div className="mt-1 text-[11px] text-[#6f7782]">{node.desc}</div>
                <div className="mt-5 text-xl font-bold" style={{ color: node.color }}>{node.value}</div>
              </div>
            ))}
          </div>
        </div>
      </Card.Content>
    </Card>
  )
}

function AppOverviewCard({ onProblemTrace }: { onProblemTrace: (branchId: string) => void }) {
  return (
    <Card className="h-full rounded border border-[rgba(174,174,174,0.42)] bg-white shadow-none">
      <Card.Content className="flex h-full flex-col p-0">
        <div className="flex h-[56px] flex-shrink-0 items-center justify-between border-b border-[rgba(174,174,174,0.28)] px-4">
          <div>
            <div className="text-sm font-bold text-[#172634]">应用概览与最新事件</div>
            <div className="mt-0.5 text-[10px] text-[#a7b1be]">替代趋势柱状图，突出可处置事件</div>
          </div>
          <button
            onClick={() => onProblemTrace('xxzx')}
            className="h-8 rounded border border-[#1677ff] px-3 text-[11px] font-semibold text-[#1677ff] hover:bg-[#f0f7ff]"
          >
            进入设备页
          </button>
        </div>
        <div className="grid grid-cols-4 gap-3 px-4 py-3">
          {appOverviewMetrics.map(metric => (
            <div key={metric.label} className="rounded border border-[rgba(174,174,174,0.28)] bg-[#fbfcfe] px-3 py-2">
              <div className="text-[10px] font-semibold text-[#6f7782]">{metric.label}</div>
              <div className={`mt-1 text-lg font-bold ${metric.tone}`}>{metric.value}</div>
              <div className="mt-0.5 truncate text-[10px] text-[#a7b1be]">{metric.desc}</div>
            </div>
          ))}
        </div>
        <div className="flex-1 divide-y divide-[rgba(174,174,174,0.18)] px-4">
          {latestEvents.map(event => (
            <button
              key={`${event.time}-${event.title}`}
              onClick={() => onProblemTrace(event.title.includes('hilogd') ? 'hb' : 'xxzx')}
              className="flex w-full items-center gap-3 py-3 text-left hover:bg-[#f8fbff]"
            >
              <span className="w-10 text-[11px] font-mono text-[#a7b1be]">{event.time}</span>
              <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${event.level === 'P1' ? 'bg-red-50 text-red-500' : 'bg-amber-50 text-amber-600'}`}>
                {event.level}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-semibold text-[#172634]">{event.title}</span>
                <span className="mt-0.5 block truncate text-[11px] text-[#6f7782]">{event.desc}</span>
              </span>
              <span className="text-sm text-[#1677ff]">›</span>
            </button>
          ))}
        </div>
      </Card.Content>
    </Card>
  )
}

export default function InsightOverviewView({ onProblemTrace }: InsightOverviewViewProps) {
  const unhandledAlerts = alerts.filter(alert => alert.status !== 'closed')

  return (
    <div className="min-h-full bg-[#f0f1f5] p-4 text-[#172634]">
      <div className="mb-4 rounded border border-[rgba(174,174,174,0.42)] bg-white px-5 py-4 shadow-[0_1px_4px_rgba(0,0,0,0.05)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-[#172634]">智慧厅堂监控总览</h1>
            <p className="mt-1 text-xs text-[#6f7782]">
              全行 OpenHarmony 终端设备实时监控 · 更新于 2026-04-29 09:00
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-1 font-semibold text-emerald-600">
              在网 {stats.onlineDevices}/{stats.totalDevices}
            </span>
            <span className="rounded border border-red-200 bg-red-50 px-2 py-1 font-semibold text-red-500">
              P1 · {stats.p1Alerts}
            </span>
            <span className="rounded border border-amber-200 bg-amber-50 px-2 py-1 font-semibold text-amber-600">
              P2 · {stats.p2Alerts}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-8 gap-3">
        {kpis.map(kpi => (
          <KpiCard key={kpi.title} {...kpi} />
        ))}
      </div>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_380px] items-stretch gap-4">
        <div className="grid grid-rows-[auto_260px_246px] gap-4">
          <div className="grid grid-cols-3 gap-4">
            {branchCards.map(branch => (
              <BranchCard
                key={branch.id}
                branch={branch}
                onDrillDown={() => onProblemTrace(branch.targetBranchId)}
              />
            ))}
          </div>

          <LinkOverviewCard />
          <AppOverviewCard onProblemTrace={onProblemTrace} />
        </div>

        <Card className="h-full rounded border border-[rgba(174,174,174,0.42)] bg-white shadow-none">
          <Card.Content className="flex h-full flex-col p-0">
            <div className="flex h-[56px] flex-shrink-0 items-center justify-between border-b border-[rgba(174,174,174,0.28)] px-4">
              <div>
                <div className="text-sm font-bold text-[#172634]">告警事件</div>
                <div className="mt-0.5 text-[10px] text-[#a7b1be]">按处置优先级排序</div>
              </div>
              <span className="rounded-full bg-red-50 px-2 py-1 text-[11px] font-bold text-red-500">
                {unhandledAlerts.length} 未处理
              </span>
            </div>
            <div className="flex-1 divide-y divide-[rgba(174,174,174,0.2)]">
              {unhandledAlerts.map(alert => (
                <div key={alert.id} className="flex min-h-[124px] flex-col justify-between p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${alert.level === 'P1' ? 'bg-red-50 text-red-500' : 'bg-amber-50 text-amber-600'}`}>
                      {alert.level}
                    </span>
                    <span className="text-[10px] text-[#a7b1be]">{statusLabel[alert.status]}</span>
                  </div>
                  <div className="mt-2 text-xs font-semibold leading-relaxed text-[#172634]">{alert.description}</div>
                  <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[#6f7782]">
                    <span>{alert.branch} · {alert.triggeredAt.slice(11, 16)}</span>
                    <button
                      onClick={() => onProblemTrace(alert.branch === '信息中心' ? 'xxzx' : 'hb')}
                      className="h-7 rounded border border-[#1677ff] px-2.5 text-[10px] font-semibold text-[#1677ff] hover:bg-[#f0f7ff]"
                    >
                      分析问题
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card.Content>
        </Card>
      </div>
    </div>
  )
}
