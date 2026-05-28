import { devices, alerts } from '../data/mockData'
import type { Module } from '../data/mockData'

interface Props {
  deviceSn: string
  onBack: () => void
}

const moduleStatusStyle: Record<string, string> = {
  normal:  'bg-green-50 text-green-600 border border-green-300',
  warning: 'bg-orange-50 text-orange-600 border border-orange-300',
  error:   'bg-red-50 text-red-600 border border-red-300',
  unknown: 'bg-[#FAFAFA] text-[#6f7782] border border-[rgba(174,174,174,0.45)]',
}

const moduleStatusLabel: Record<string, string> = {
  normal:  '正常',
  warning: '告警',
  error:   '故障',
  unknown: '未知',
}

function ModuleBadge({ module }: { module: Module }) {
  return (
    <div className={`rounded-lg px-3 py-2 text-xs ${moduleStatusStyle[module.status]}`}>
      <div className="font-medium truncate">{module.name}</div>
      <div className="mt-0.5 opacity-75">{moduleStatusLabel[module.status]}</div>
    </div>
  )
}

function MetricCard({
  label,
  value,
  unit,
  warn,
  danger,
}: {
  label: string
  value: number
  unit: string
  warn: number
  danger: number
}) {
  const isDanger = value >= danger
  const isWarn = !isDanger && value >= warn
  return (
    <div
      className={`rounded-xl p-4 border ${
        isDanger
          ? 'bg-red-50 border-red-300'
          : isWarn
          ? 'bg-orange-50 border-orange-300'
          : 'bg-white border-[rgba(174,174,174,0.45)]'
      }`}
      style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}
    >
      <div className="text-xs text-[#6f7782] mb-1">{label}</div>
      <div className={`text-2xl font-bold ${isDanger ? 'text-red-500' : isWarn ? 'text-orange-500' : 'text-[#172634]'}`}>
        {value}
        <span className="text-sm font-normal ml-1 text-[#6f7782]">{unit}</span>
      </div>
      <div className="mt-2 w-full bg-[rgba(174,174,174,0.25)] rounded-full h-1">
        <div
          className={`h-1 rounded-full ${isDanger ? 'bg-red-500' : isWarn ? 'bg-orange-400' : 'bg-[#1677ff]'}`}
          style={{ width: `${Math.min(value, 100)}%` }}
        />
      </div>
    </div>
  )
}

const levelColor: Record<string, string> = {
  P0: 'text-red-600 bg-red-50 border border-red-300',
  P1: 'text-orange-600 bg-orange-50 border border-orange-300',
  P2: 'text-yellow-700 bg-yellow-50 border border-yellow-300',
  P3: 'text-[#1677ff] bg-blue-50 border border-blue-300',
}

export default function DeviceDetailView({ deviceSn, onBack }: Props) {
  const device = devices.find((d) => d.sn === deviceSn) ?? devices[0]
  const deviceAlerts = alerts.filter((a) => a.deviceSn === device.sn)

  const healthColor =
    device.healthScore < 40
      ? 'text-red-500'
      : device.healthScore < 60
      ? 'text-orange-500'
      : device.healthScore < 75
      ? 'text-yellow-500'
      : 'text-green-500'

  const healthBg =
    device.healthScore < 40
      ? 'bg-red-500'
      : device.healthScore < 60
      ? 'bg-orange-400'
      : device.healthScore < 75
      ? 'bg-yellow-400'
      : 'bg-green-400'

  return (
    <div className="p-6 space-y-5 bg-[#f0f1f5] min-h-full">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="text-[#6f7782] hover:text-[#172634] text-sm flex items-center gap-1 transition-colors"
        >
          ← 返回大屏
        </button>
        <span className="text-[rgba(174,174,174,0.45)]">/</span>
        <h1 className="text-xl font-bold text-[#172634]">{device.sn}</h1>
        {device.isOnline ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-green-600 bg-green-50 px-2.5 py-1 rounded-full border border-green-300">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>在线
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs text-red-600 bg-red-50 px-2.5 py-1 rounded-full border border-red-300">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>离线
          </span>
        )}
      </div>

      <div className="grid grid-cols-3 gap-5">
        {/* Left column */}
        <div className="space-y-4">
          {/* Device identity */}
          <div className="bg-white rounded-xl border border-[rgba(174,174,174,0.45)] p-4"
               style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
            <div className="text-xs font-semibold text-[#6f7782] mb-3 uppercase tracking-wider">设备信息</div>
            <div className="space-y-2">
              {[
                { label: '网点',   value: device.branch },
                { label: '类型',   value: device.type },
                { label: '型号',   value: device.model },
                { label: '固件版本', value: device.firmware },
                { label: '在线时长', value: device.isOnline ? `${device.uptimeHours}h` : '—' },
              ].map((row) => (
                <div key={row.label} className="flex justify-between text-sm">
                  <span className="text-[#6f7782]">{row.label}</span>
                  <span className="text-[#172634] font-mono text-xs">{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Health score */}
          <div className="bg-white rounded-xl border border-[rgba(174,174,174,0.45)] p-4"
               style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
            <div className="text-xs font-semibold text-[#6f7782] mb-3 uppercase tracking-wider">综合健康分</div>
            <div className={`text-5xl font-bold mb-3 ${healthColor}`}>{device.healthScore}</div>
            <div className="w-full bg-[rgba(174,174,174,0.25)] rounded-full h-2 mb-3">
              <div className={`${healthBg} h-2 rounded-full transition-all`} style={{ width: `${device.healthScore}%` }} />
            </div>
            {device.issues.length > 0 ? (
              <div className="space-y-1.5">
                {device.issues.map((issue, i) => (
                  <div key={i} className="flex gap-2 text-xs">
                    <span
                      className={
                        issue.severity === 'high'
                          ? 'text-red-500 flex-shrink-0'
                          : issue.severity === 'medium'
                          ? 'text-orange-500 flex-shrink-0'
                          : 'text-yellow-500 flex-shrink-0'
                      }
                    >
                      {issue.severity === 'high' ? '●' : issue.severity === 'medium' ? '●' : '○'}
                    </span>
                    <span className="text-[#6f7782]">{issue.desc}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-green-500">无已知问题</div>
            )}
          </div>
        </div>

        {/* Right columns */}
        <div className="col-span-2 space-y-4">
          {/* Metrics */}
          <div className="grid grid-cols-3 gap-3">
            <MetricCard label="CPU 使用率"  value={device.cpu}    unit="%" warn={75} danger={90} />
            <MetricCard label="内存使用率"  value={device.memory} unit="%" warn={75} danger={90} />
            <MetricCard label="磁盘使用率"  value={device.disk}   unit="%" warn={70} danger={85} />
            <MetricCard label="网络延迟"    value={device.networkLatency === 9999 ? 0 : device.networkLatency} unit="ms" warn={100} danger={200} />
            <MetricCard label="渲染帧率"    value={device.fps}    unit="fps" warn={30} danger={15} />
          </div>

          {/* Hardware modules */}
          <div className="bg-white rounded-xl border border-[rgba(174,174,174,0.45)] p-4"
               style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
            <div className="text-xs font-semibold text-[#6f7782] mb-3 uppercase tracking-wider">硬件模块状态</div>
            <div className="grid grid-cols-4 gap-2">
              {device.modules.map((m) => (
                <ModuleBadge key={m.name} module={m} />
              ))}
            </div>
          </div>

          {/* Related alerts */}
          <div className="bg-white rounded-xl border border-[rgba(174,174,174,0.45)] overflow-hidden"
               style={{ boxShadow: 'var(--ty-box-shadow-tertiary)' }}>
            <div className="px-4 py-3 border-b border-[rgba(174,174,174,0.45)] bg-[#FAFAFA]">
              <span className="text-xs font-semibold text-[#6f7782] uppercase tracking-wider">关联告警</span>
              <span className="ml-2 text-xs text-[#a7b1be]">({deviceAlerts.length} 条)</span>
            </div>
            {deviceAlerts.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-[#a7b1be]">无关联告警</div>
            ) : (
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-[#6f7782] border-b border-[rgba(174,174,174,0.45)] bg-[#FAFAFA]">
                    <th className="px-4 py-2 text-left font-medium">级别</th>
                    <th className="px-3 py-2 text-left font-medium">类型</th>
                    <th className="px-3 py-2 text-left font-medium">描述</th>
                    <th className="px-3 py-2 text-left font-medium">触发时间</th>
                    <th className="px-3 py-2 text-left font-medium">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {deviceAlerts.map((a) => (
                    <tr key={a.id} className="border-b border-[rgba(174,174,174,0.25)] hover:bg-[rgba(22,119,255,0.04)]">
                      <td className="px-4 py-2">
                        <span className={`font-bold px-1.5 py-0.5 rounded text-[11px] ${levelColor[a.level]}`}>{a.level}</span>
                      </td>
                      <td className="px-3 py-2 text-[#6f7782]">{a.type}</td>
                      <td className="px-3 py-2 text-[#172634] max-w-xs truncate">{a.description}</td>
                      <td className="px-3 py-2 text-[#6f7782] font-mono">{a.triggeredAt}</td>
                      <td className="px-3 py-2">
                        <span
                          className={
                            a.status === 'open'
                              ? 'text-red-500'
                              : a.status === 'processing'
                              ? 'text-orange-500'
                              : 'text-[#6f7782]'
                          }
                        >
                          {a.status === 'open' ? '待处理' : a.status === 'processing' ? '处理中' : '已关闭'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
