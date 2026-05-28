import { useState } from 'react'
import { Card } from '@heroui/react/card'
import { appSessionsData, hardwareDetailMap, systemEventsMap } from '../data/branchData'
import { printerSessions } from '../data/usbLifecycleData'
import UsbLifecycleView from './UsbLifecycleView'

interface Props {
  branchName: string
  deviceSn: string
}

type StepStatus = 'ok' | 'warn' | 'error'
type LogTarget = 'app' | 'system' | 'hardware'

const steps: {
  id: string
  name: string
  layer: '应用层' | '系统层' | '硬件层'
  render: string
  stay: string
  conversion?: string
  status: StepStatus
  note: string
}[] = [
  { id: 'identity', name: '身份证获取', layer: '应用层', render: '155 ms', stay: '1.3 s', conversion: '100%', status: 'ok', note: '读卡器调用正常' },
  { id: 'protocol', name: '阅读协议', layer: '应用层', render: '98 ms', stay: '21.2 s', conversion: '98%', status: 'ok', note: '页面渲染正常' },
  { id: 'form', name: '资料填写', layer: '应用层', render: '528 ms', stay: '69.2 s', conversion: '85%', status: 'warn', note: '停留偏高但未中断' },
  { id: 'confirm', name: '信息确认', layer: '应用层', render: '828 ms', stay: '1.2 s', conversion: '78%', status: 'ok', note: '确认链路正常' },
  { id: 'sign', name: '电子签名', layer: '应用层', render: '1228 ms', stay: '3.7 s', conversion: '74%', status: 'ok', note: '签名完成' },
  { id: 'audit', name: '业务审核', layer: '系统层', render: '5228 ms', stay: '9.7 s', conversion: '71%', status: 'warn', note: '等待打印回执导致审核闭环延迟' },
  { id: 'delivery', name: '实物交付', layer: '应用层', render: '1729 ms', stay: '14.3 s', conversion: '70%', status: 'ok', note: '柜面交付完成' },
  { id: 'print', name: '凭条打印', layer: '硬件层', render: '2381 ms', stay: '1.7 s', status: 'error', note: 'USB-C1 奔图激光打印机缺纸，任务超时失败' },
]

const businessFlow: { step: (typeof steps)[number]; nextRate?: string }[] = [
  { step: steps[0], nextRate: '100%' },
  { step: steps[1], nextRate: '98%' },
  { step: steps[2], nextRate: '85%' },
  { step: steps[3], nextRate: '78%' },
  { step: steps[4], nextRate: '74%' },
  { step: steps[5], nextRate: '71%' },
  { step: steps[7], nextRate: '70%' },
  { step: steps[6] },
]

const statusStyle: Record<StepStatus, { border: string; text: string; icon: string; bg: string }> = {
  ok: {
    border: 'border-emerald-200',
    text: 'text-emerald-600',
    icon: '正常',
    bg: 'bg-[#eef4ff]',
  },
  warn: {
    border: 'border-amber-300',
    text: 'text-amber-600',
    icon: '关注',
    bg: 'bg-amber-50',
  },
  error: {
    border: 'border-red-300',
    text: 'text-red-500',
    icon: '故障',
    bg: 'bg-red-50',
  },
}

function FlowStepCard({
  step,
  selected,
  onSelect,
}: {
  step: (typeof steps)[number]
  selected: boolean
  onSelect: () => void
}) {
  const style = statusStyle[step.status]
  const selectedClass = selected ? 'ring-2 ring-[#1677ff] ring-offset-2' : 'hover:-translate-y-0.5 hover:shadow-md'

  return (
    <button
      type="button"
      onClick={onSelect}
      className={[
        'min-h-[132px] w-[176px] flex-shrink-0 rounded-md border px-3 py-2 text-left transition-all',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1677ff]',
        style.border,
        style.bg,
        selectedClass,
      ].join(' ')}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-xs font-bold text-[#172634]">{step.name}</div>
          <div className="mt-1 text-[10px] font-medium text-[#6f7782]">{step.layer}</div>
        </div>
        <span className={`rounded-full bg-white px-1.5 py-0.5 text-[10px] font-semibold ${style.text}`}>{style.icon}</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] text-[#6f7782]">
        <span className="rounded border border-[#cbd5e1] bg-white/70 px-1.5 py-0.5">渲染 {step.render}</span>
        <span className="rounded border border-[#cbd5e1] bg-white/70 px-1.5 py-0.5">停留 {step.stay}</span>
      </div>
      <div className={`mt-2 text-[10px] leading-relaxed ${step.status === 'error' ? 'text-red-500' : 'text-[#6f7782]'}`}>
        {step.note}
      </div>
      <div className="mt-2 text-[10px] font-semibold text-[#1677ff]">
        点击查看证据
      </div>
    </button>
  )
}

function FlowConnector({ rate }: { rate?: string }) {
  return (
    <div className="flex w-[70px] flex-shrink-0 flex-col items-center justify-center text-[10px] text-[#6f7782]">
      <span>转化率</span>
      <span>{rate}</span>
      <span className="mt-1 h-px w-12 bg-[#a7b1be]" />
      <span className="-mt-2 ml-10 text-sm">›</span>
    </div>
  )
}

export default function ProblemTraceView({ branchName, deviceSn }: Props) {
  const [mode, setMode] = useState<'trace' | 'logs'>('trace')
  const [selectedStepId, setSelectedStepId] = useState<string>('print')
  const [logTarget, setLogTarget] = useState<LogTarget>('hardware')
  const failedSession = appSessionsData.find(session => session.status === 'fail')
  const hardware = hardwareDetailMap[deviceSn]
  const usbFault = hardware?.usbDevices.find(device => device.status === 'error')
  const systemEvents = systemEventsMap[deviceSn] ?? []
  const failedPrinterSession = printerSessions.find(session => session.status === 'error')
  const selectedStep = businessFlow.find(item => item.step.id === selectedStepId)?.step ?? steps[7]
  const selectedEvidence =
    selectedStep.id === 'print'
      ? [
          '应用会话 S003 的打印 Span 持续 18.52s 后失败',
          `${usbFault?.port ?? 'USB-C1'} ${usbFault?.deviceName ?? '奔图激光打印机'} ${usbFault?.errorMsg ?? '缺纸'}`,
          `日志会话 ${failedPrinterSession?.label ?? '异常打印会话'} 已可下钻核查`,
        ]
        : selectedStep.status === 'warn'
        ? ['该节点存在等待或停留偏高现象，但未直接中断业务流程', selectedStep.note, '建议结合相邻节点耗时确认是否为故障扩散影响']
        : ['该节点链路完成，暂未发现阻断证据', selectedStep.note, '可继续点击后续节点查看故障传播路径']
  const logTargetLabel: Record<LogTarget, string> = {
    app: '应用层 / 打印 Span 日志',
    system: '系统层 / 图形与窗口链路日志',
    hardware: '硬件层 / USB 打印机日志',
  }
  const logSelection =
    logTarget === 'system'
      ? { type: 'display' as const, systemId: 'display-main', sectionId: 'gpu' }
      : { type: 'usb' as const, sessionId: failedPrinterSession?.id ?? printerSessions[0].id }
  const traceRows: {
    target: LogTarget
    layer: string
    checkpoint: string
    status: string
    desc: string
  }[] = [
    {
      target: 'app',
      layer: '应用层',
      checkpoint: '业务流程 Span',
      status: '失败',
      desc: `${failedSession?.label ?? 'S003'} 打印凭条节点超时，业务闭环中断`,
    },
    {
      target: 'system',
      layer: '系统层',
      checkpoint: '窗口 / 服务事件',
      status: systemEvents.length ? '需关注' : '正常',
      desc: systemEvents[0]?.desc ?? '界面卡顿，主线程阻塞',
    },
    {
      target: 'hardware',
      layer: '硬件层',
      checkpoint: 'USB 打印机',
      status: usbFault ? '故障' : '正常',
      desc: usbFault ? `${usbFault.port} ${usbFault.deviceName} ${usbFault.errorMsg}` : '外设连接正常',
    },
  ]

  function drillToLogs(target: LogTarget) {
    setLogTarget(target)
    setMode('logs')
  }

  if (mode === 'logs') {
    return (
      <div className="flex flex-1 flex-col overflow-hidden bg-[#f0f1f5]">
        <div className="flex-shrink-0 border-b border-[rgba(174,174,174,0.45)] bg-white px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <button
                onClick={() => setMode('trace')}
                className="mb-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#1677ff] hover:underline"
              >
                ← 返回问题追踪
              </button>
              <div className="text-sm font-bold text-[#172634]">底层日志下钻</div>
              <div className="mt-0.5 text-[11px] text-[#6f7782]">
                {branchName} · {deviceSn} · {logTargetLabel[logTarget]}
              </div>
            </div>
            <div className="rounded border border-red-200 bg-red-50 px-3 py-1.5 text-[11px] font-semibold text-red-500">
              日志入口：{logTargetLabel[logTarget]}
            </div>
          </div>
        </div>
        <UsbLifecycleView defaultSelection={logSelection} />
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto bg-[#f0f1f5] p-4">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-[#172634]">问题追踪</h2>
          <p className="mt-0.5 text-[11px] text-[#6f7782]">
            {branchName} · {deviceSn} · 从业务流程、应用会话、系统事件到硬件外设定位故障环节
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => drillToLogs('hardware')}
            className="rounded border border-[#1677ff] bg-[#1677ff] px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-[#0f65d8]"
          >
            查看底层日志
          </button>
          <div className="rounded border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-500">
            定位结论：硬件层 / 打印外设
          </div>
        </div>
      </div>

      <Card className="mb-4 rounded border border-[rgba(174,174,174,0.45)] bg-white shadow-none">
        <Card.Content className="p-0">
          <div className="flex items-center justify-between border-b border-[rgba(174,174,174,0.28)] px-4 py-3">
            <div>
              <div className="text-xs font-bold text-[#172634]">业务流程故障链路拓扑</div>
              <div className="mt-0.5 text-[10px] text-[#a7b1be]">点击业务节点查看应用、系统、硬件证据；红色节点可继续下钻到底层日志。</div>
            </div>
            <div className="rounded-full bg-[#f5f7fb] px-2 py-1 text-[10px] font-semibold text-[#6f7782]">
              当前节点：{selectedStep.name}
            </div>
          </div>
          <div className="p-4">
            <div className="overflow-x-auto rounded border border-[rgba(174,174,174,0.24)] bg-[#fbfcfe] p-4">
              <div className="flex min-w-[1860px] items-stretch">
                {businessFlow.map((item, index) => (
                  <div key={item.step.id} className="flex items-stretch">
                    <FlowStepCard
                      step={item.step}
                      selected={selectedStep.id === item.step.id}
                      onSelect={() => setSelectedStepId(item.step.id)}
                    />
                    {index < businessFlow.length - 1 && <FlowConnector rate={item.nextRate} />}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-[1fr_260px] gap-4">
              <div className={[
                'rounded border p-4',
                selectedStep.status === 'error'
                  ? 'border-red-200 bg-red-50'
                  : selectedStep.status === 'warn'
                    ? 'border-amber-200 bg-amber-50'
                    : 'border-emerald-200 bg-emerald-50',
              ].join(' ')}>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-[#172634]">{selectedStep.name} · 节点诊断</div>
                    <div className="mt-1 text-[11px] text-[#6f7782]">{selectedStep.layer} · 渲染 {selectedStep.render} · 停留 {selectedStep.stay}</div>
                  </div>
                  <span className={`rounded-full bg-white px-2 py-1 text-[10px] font-semibold ${statusStyle[selectedStep.status].text}`}>
                    {statusStyle[selectedStep.status].icon}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {selectedEvidence.map(evidence => (
                    <div key={evidence} className="rounded bg-white/70 px-3 py-2 text-[11px] leading-relaxed text-[#6f7782]">
                      {evidence}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded border border-[rgba(174,174,174,0.32)] bg-white p-4">
                <div className="text-xs font-bold text-[#172634]">交互操作</div>
                <div className="mt-2 text-[11px] leading-relaxed text-[#6f7782]">
                  选择任一节点可切换诊断证据；选择故障节点后可进入原始 USB 生命周期日志。
                </div>
                <button
                  onClick={() => drillToLogs('hardware')}
                  disabled={selectedStep.id !== 'print'}
                  className={[
                    'mt-4 w-full rounded px-3 py-2 text-[11px] font-semibold transition-colors',
                    selectedStep.id === 'print'
                      ? 'border border-red-200 bg-red-50 text-red-500 hover:bg-red-100'
                      : 'cursor-not-allowed border border-[rgba(174,174,174,0.28)] bg-[#f5f7fb] text-[#a7b1be]',
                  ].join(' ')}
                >
                  下钻查看底层日志
                </button>
              </div>
            </div>
          </div>
        </Card.Content>
      </Card>

      <Card className="rounded border border-[rgba(174,174,174,0.45)] bg-white shadow-none">
        <Card.Content className="p-0">
          <div className="flex items-center justify-between border-b border-[rgba(174,174,174,0.28)] px-4 py-3">
            <div>
              <div className="text-xs font-bold text-[#172634]">追踪明细</div>
              <div className="mt-0.5 text-[10px] text-[#a7b1be]">点击任一检查点下钻到对应日志。</div>
            </div>
            <span className="text-[10px] font-semibold text-[#1677ff]">可点击下钻</span>
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-[#fafafa] text-[#6f7782]">
                <th className="px-4 py-2 text-left font-medium">层级</th>
                <th className="px-4 py-2 text-left font-medium">检查点</th>
                <th className="px-4 py-2 text-left font-medium">状态</th>
                <th className="px-4 py-2 text-left font-medium">诊断说明</th>
                <th className="px-4 py-2 text-right font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {traceRows.map(row => (
                <tr
                  key={row.target}
                  onClick={() => drillToLogs(row.target)}
                  className="cursor-pointer border-t border-[rgba(174,174,174,0.18)] transition-colors hover:bg-[#f7fbff]"
                >
                  <td className="px-4 py-3 font-medium text-[#172634]">{row.layer}</td>
                  <td className="px-4 py-3 text-[#6f7782]">{row.checkpoint}</td>
                  <td className={`px-4 py-3 font-semibold ${row.status === '故障' || row.status === '失败' ? 'text-red-500' : row.status === '需关注' ? 'text-amber-500' : 'text-emerald-500'}`}>
                    {row.status}
                  </td>
                  <td className="px-4 py-3 text-[#6f7782]">{row.desc}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={(event) => {
                        event.stopPropagation()
                        drillToLogs(row.target)
                      }}
                      className="rounded border border-[#1677ff] px-2.5 py-1 text-[10px] font-semibold text-[#1677ff] hover:bg-[#f0f7ff]"
                    >
                      查看日志
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card.Content>
      </Card>
    </div>
  )
}
