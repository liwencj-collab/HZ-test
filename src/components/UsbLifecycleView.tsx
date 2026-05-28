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
  defaultSelection?: Selection
}

// ─── 主组件 ───────────────────────────────────────────────────────────────────

export default function UsbLifecycleView({ defaultSessionId, defaultSelection }: Props) {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(['usb', 'display']))
  const [expandedDevices, setExpandedDevices] = useState<Set<string>>(new Set(['printer', 'display-main']))
  const [selection, setSelection] = useState<Selection>(
    defaultSelection ?? {
      type: 'usb',
      sessionId: defaultSessionId ?? printerSessions[0].id,
    }
  )
  const [expandedStages, setExpandedStages] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (defaultSelection) {
      setSelection(defaultSelection)
      return
    }
    if (defaultSessionId) {
      setSelection({ type: 'usb', sessionId: defaultSessionId })
    }
  }, [defaultSelection, defaultSessionId])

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

        {/* USB 系统 */}
        <div>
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

        {/* 显示器系统 */}
        <div>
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
            <div className="flex-shrink-0 px-4 py-2.5 border-b border-[rgba(174,174,174,0.45)] flex items-center gap-2 bg-white">
              <span className="text-xs font-semibold text-[#172634]">{currentDisplaySystem.label}</span>
              <span className="text-[#a7b1be] mx-0.5">›</span>
              <span className="text-xs text-[#6f7782]">{currentSection.name}</span>
              <span className={`ml-1 text-[9px] px-1.5 py-0.5 rounded-full font-medium ${sectionStatusBadge[currentSection.status]}`}>
                {sectionStatusLabel[currentSection.status]}
              </span>
            </div>
            <div className="flex-1 overflow-y-auto bg-[#f0f1f5]">
              <div className="mx-3 mt-3 mb-1.5 rounded-lg overflow-hidden border border-[rgba(174,174,174,0.45)] bg-white">
                <div className="px-4 py-2 border-b border-[rgba(174,174,174,0.35)] bg-[#1e2240] flex items-center gap-2">
                  <span className="text-[10px] text-[#a7b1be]">采集命令</span>
                  <code className="text-[10px] font-mono text-sky-300 flex-1">{currentSection.cmd}</code>
                </div>
                <div className="px-4 py-2 border-b border-[rgba(174,174,174,0.35)] bg-[#f0f5ff]">
                  <span className="text-[10px] text-[#1677ff]">📋 {currentSection.summary}</span>
                </div>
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
