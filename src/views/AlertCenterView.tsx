import { motion } from 'framer-motion'
import { Card } from '@heroui/react/card'
import { Chip } from '@heroui/react/chip'
import { alerts, stats } from '../data/mockData'
import type { AlertLevel } from '../data/mockData'

interface Props {
  onDeviceSelect: (sn: string) => void
}

const levelConfig: Record<
  AlertLevel,
  { label: string; bg: string; border: string; badgeBg: string; badgeText: string; headerBg: string }
> = {
  P0: {
    label: 'P0 紧急',
    bg: 'bg-red-50',
    border: 'border-red-300',
    badgeBg: 'bg-red-100',
    badgeText: 'text-red-600',
    headerBg: 'bg-red-100/80',
  },
  P1: {
    label: 'P1 高危',
    bg: 'bg-orange-50',
    border: 'border-orange-300',
    badgeBg: 'bg-orange-100',
    badgeText: 'text-orange-600',
    headerBg: 'bg-orange-100/80',
  },
  P2: {
    label: 'P2 中危',
    bg: 'bg-yellow-50',
    border: 'border-yellow-300',
    badgeBg: 'bg-yellow-100',
    badgeText: 'text-yellow-700',
    headerBg: 'bg-yellow-100/80',
  },
  P3: {
    label: 'P3 低危',
    bg: 'bg-blue-50',
    border: 'border-blue-300',
    badgeBg: 'bg-blue-100',
    badgeText: 'text-[#1677ff]',
    headerBg: 'bg-blue-100/80',
  },
}

function formatDuration(min: number) {
  if (min < 60) return `${min}分钟`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m > 0 ? `${h}h ${m}m` : `${h}h`
}

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.28, ease: 'easeOut' as const } },
}

export default function AlertCenterView({ onDeviceSelect }: Props) {
  const levels: AlertLevel[] = ['P0', 'P1', 'P2', 'P3']
  const todayNew = alerts.length
  const todayClosed = alerts.filter((a) => a.status === 'closed').length
  const unhandled = alerts.filter((a) => a.status !== 'closed').length
  const avgMttrMin = Math.round(
    alerts.filter((a) => a.status === 'closed').reduce((s, a) => s + a.durationMin, 0) /
      Math.max(todayClosed, 1)
  )

  return (
    <motion.div
      className="p-6 space-y-5"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-xl font-bold text-[#172634]">告警中心</h1>
        <p className="text-sm text-[#6f7782] mt-0.5">按级别分栏展示，P0/P1 需在 SLA 时限内响应</p>
      </motion.div>

      {/* Stats */}
      <motion.div className="grid grid-cols-4 gap-4" variants={itemVariants}>
        <Card className="bg-white border border-[rgba(174,174,174,0.45)]">
          <Card.Content className="p-4">
            <div className="text-xs text-[#6f7782] mb-1">今日新增</div>
            <div className="text-3xl font-bold text-[#172634]">{todayNew}</div>
          </Card.Content>
        </Card>
        <Card className="bg-white border border-[rgba(174,174,174,0.45)]">
          <Card.Content className="p-4">
            <div className="text-xs text-[#6f7782] mb-1">今日已关闭</div>
            <div className="text-3xl font-bold text-green-500">{todayClosed}</div>
          </Card.Content>
        </Card>
        <Card className="bg-white border border-[rgba(174,174,174,0.45)]">
          <Card.Content className="p-4">
            <div className="text-xs text-[#6f7782] mb-1">未处理总数</div>
            <div className="text-3xl font-bold text-red-500">{unhandled}</div>
            <div className="text-xs text-[#a7b1be] mt-1">
              P0×{stats.p0Alerts} P1×{stats.p1Alerts}
            </div>
          </Card.Content>
        </Card>
        <Card className="bg-white border border-[rgba(174,174,174,0.45)]">
          <Card.Content className="p-4">
            <div className="text-xs text-[#6f7782] mb-1">平均 MTTR</div>
            <div className="text-3xl font-bold text-[#1677ff]">{formatDuration(avgMttrMin)}</div>
          </Card.Content>
        </Card>
      </motion.div>

      {/* Kanban */}
      <div className="grid grid-cols-4 gap-4">
        {levels.map((level, colIndex) => {
          const cfg = levelConfig[level]
          const levelAlerts = alerts.filter((a) => a.level === level)
          return (
            <motion.div
              key={level}
              variants={itemVariants}
              custom={colIndex}
              className={`rounded-xl border ${cfg.border} overflow-hidden flex flex-col`}
            >
              {/* Column header */}
              <div className={`px-4 py-2.5 ${cfg.headerBg} border-b ${cfg.border} flex items-center justify-between`}>
                <span className={`text-sm font-bold ${cfg.badgeText}`}>{cfg.label}</span>
                <span className={`text-xs font-bold ${cfg.badgeBg} ${cfg.badgeText} px-2 py-0.5 rounded-full`}>
                  {levelAlerts.length}
                </span>
              </div>

              {/* Cards */}
              <motion.div
                className={`flex-1 p-2 space-y-2 overflow-auto max-h-[60vh] bg-[#FAFAFA]`}
                variants={containerVariants}
              >
                {levelAlerts.length === 0 && (
                  <div className="text-center text-xs text-[#a7b1be] py-8">无告警</div>
                )}
                {levelAlerts.map((a) => (
                  <motion.div
                    key={a.id}
                    variants={itemVariants}
                    whileHover={{ scale: 1.01 }}
                    transition={{ duration: 0.15 }}
                    onClick={() => onDeviceSelect(a.deviceSn)}
                    className="cursor-pointer"
                  >
                    <Card className={`border ${cfg.border} ${cfg.bg}`}>
                      <Card.Content className="p-3">
                        {/* Type + status */}
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs font-semibold text-[#172634]">{a.type}</span>
                          <Chip
                            size="sm"
                            color={
                              a.status === 'open'
                                ? 'danger'
                                : a.status === 'processing'
                                ? 'warning'
                                : 'default'
                            }
                            variant="soft"
                          >
                            {a.status === 'open' ? '待处理' : a.status === 'processing' ? '处理中' : '已关闭'}
                          </Chip>
                        </div>

                        {/* Description */}
                        <p className="text-xs text-[#6f7782] leading-relaxed line-clamp-2 mb-2">{a.description}</p>

                        {/* Device */}
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <span className="font-mono text-xs text-[#1677ff]">{a.deviceSn}</span>
                          <span className="text-[rgba(174,174,174,0.45)]">·</span>
                          <span className="text-xs text-[#6f7782]">{a.branch}</span>
                        </div>

                        {/* Time + duration */}
                        <div className="flex items-center justify-between text-xs text-[#a7b1be]">
                          <span>{a.triggeredAt}</span>
                          <span className="text-orange-500/70">{formatDuration(a.durationMin)}</span>
                        </div>

                        {/* Assignee */}
                        {a.assignee && a.assignee !== '未分配' && (
                          <div className="mt-1.5 text-xs text-[#a7b1be]">
                            负责人：<span className="text-[#172634]">{a.assignee}</span>
                          </div>
                        )}
                        {a.assignee === '未分配' && (
                          <div className="mt-1.5 text-xs text-red-500/70">未分配负责人</div>
                        )}
                      </Card.Content>
                    </Card>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
