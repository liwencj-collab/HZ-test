export type DeviceType = '柜面终端' | 'ATM' | '外勤平板'

export interface Module {
  name: string
  status: 'normal' | 'warning' | 'error' | 'unknown'
}

export interface Issue {
  desc: string
  severity: 'high' | 'medium' | 'low'
}

export interface Device {
  sn: string
  branch: string
  type: DeviceType
  model: string
  firmware: string
  healthScore: number
  isOnline: boolean
  uptimeHours: number
  cpu: number
  memory: number
  disk: number
  fps: number
  networkLatency: number
  modules: Module[]
  issues: Issue[]
}

export type AlertLevel = 'P0' | 'P1' | 'P2' | 'P3'
export type AlertStatus = 'open' | 'processing' | 'closed'

export interface Alert {
  id: string
  level: AlertLevel
  deviceSn: string
  branch: string
  deviceType: DeviceType
  type: string
  description: string
  triggeredAt: string
  durationMin: number
  status: AlertStatus
  assignee: string
}

export const devices: Device[] = [
  {
    sn: 'OH-WH-0012',
    branch: '西湖支行',
    type: '柜面终端',
    model: 'HarmonyTerminal-A800',
    firmware: 'OH-4.1.2-release',
    healthScore: 28,
    isOnline: true,
    uptimeHours: 3,
    cpu: 91,
    memory: 87,
    disk: 82,
    fps: 12,
    networkLatency: 340,
    modules: [
      { name: '指纹识别仪', status: 'error' },
      { name: '摄像头', status: 'warning' },
      { name: '身份证读卡器', status: 'normal' },
      { name: '热敏打印机', status: 'error' },
      { name: '触摸屏', status: 'normal' },
      { name: 'NFC模块', status: 'warning' },
      { name: '密码键盘', status: 'normal' },
      { name: '扫码枪', status: 'unknown' },
    ],
    issues: [
      { desc: 'CPU持续超过90%，疑似进程泄漏', severity: 'high' },
      { desc: '指纹模块驱动异常，返回码0xE003', severity: 'high' },
      { desc: '帧率低于15fps，UI响应卡顿', severity: 'medium' },
    ],
  },
  {
    sn: 'OH-BJ-0035',
    branch: '滨江支行',
    type: 'ATM',
    model: 'HarmonyATM-C600',
    firmware: 'OH-4.0.8-release',
    healthScore: 42,
    isOnline: true,
    uptimeHours: 72,
    cpu: 78,
    memory: 71,
    disk: 45,
    fps: 30,
    networkLatency: 180,
    modules: [
      { name: '点钞模块', status: 'warning' },
      { name: '存款口', status: 'normal' },
      { name: '取款口', status: 'warning' },
      { name: '读卡器', status: 'normal' },
      { name: '密码键盘', status: 'normal' },
      { name: '摄像头', status: 'normal' },
      { name: '凭条打印机', status: 'warning' },
      { name: 'UPS电源', status: 'normal' },
    ],
    issues: [
      { desc: '点钞模块识别率下降至91%，需清洁', severity: 'medium' },
      { desc: '取款口传感器偶发超时', severity: 'medium' },
    ],
  },
  {
    sn: 'OH-GS-0078',
    branch: '拱墅支行',
    type: '外勤平板',
    model: 'HarmonyPad-M300',
    firmware: 'OH-4.1.0-release',
    healthScore: 55,
    isOnline: true,
    uptimeHours: 18,
    cpu: 62,
    memory: 58,
    disk: 38,
    fps: 48,
    networkLatency: 95,
    modules: [
      { name: '摄像头', status: 'normal' },
      { name: '指纹识别仪', status: 'normal' },
      { name: 'NFC模块', status: 'warning' },
      { name: 'GPS模块', status: 'normal' },
      { name: '触摸屏', status: 'normal' },
      { name: '4G模块', status: 'normal' },
      { name: '蓝牙', status: 'normal' },
      { name: '电池', status: 'warning' },
    ],
    issues: [
      { desc: 'NFC模块偶发连接超时（P2已处理）', severity: 'low' },
      { desc: '电池健康度78%，建议计划更换', severity: 'low' },
    ],
  },
  {
    sn: 'OH-YH-0091',
    branch: '余杭支行',
    type: '柜面终端',
    model: 'HarmonyTerminal-A800',
    firmware: 'OH-4.1.2-release',
    healthScore: 62,
    isOnline: true,
    uptimeHours: 156,
    cpu: 45,
    memory: 52,
    disk: 67,
    fps: 55,
    networkLatency: 42,
    modules: [
      { name: '指纹识别仪', status: 'normal' },
      { name: '摄像头', status: 'normal' },
      { name: '身份证读卡器', status: 'normal' },
      { name: '热敏打印机', status: 'normal' },
      { name: '触摸屏', status: 'normal' },
      { name: 'NFC模块', status: 'normal' },
      { name: '密码键盘', status: 'normal' },
      { name: '扫码枪', status: 'normal' },
    ],
    issues: [
      { desc: '磁盘使用率67%，30天内需扩容评估', severity: 'low' },
    ],
  },
  {
    sn: 'OH-XS-0044',
    branch: '萧山支行',
    type: 'ATM',
    model: 'HarmonyATM-C600',
    firmware: 'OH-4.0.5-release',
    healthScore: 71,
    isOnline: false,
    uptimeHours: 0,
    cpu: 0,
    memory: 0,
    disk: 52,
    fps: 0,
    networkLatency: 9999,
    modules: [
      { name: '点钞模块', status: 'unknown' },
      { name: '存款口', status: 'unknown' },
      { name: '取款口', status: 'unknown' },
      { name: '读卡器', status: 'unknown' },
      { name: '密码键盘', status: 'unknown' },
      { name: '摄像头', status: 'unknown' },
      { name: '凭条打印机', status: 'unknown' },
      { name: 'UPS电源', status: 'unknown' },
    ],
    issues: [
      { desc: '设备离线，最后在线：2026-04-27 06:12', severity: 'high' },
    ],
  },
  {
    sn: 'OH-JG-0023',
    branch: '江干支行',
    type: '柜面终端',
    model: 'HarmonyTerminal-A600',
    firmware: 'OH-4.1.1-release',
    healthScore: 76,
    isOnline: true,
    uptimeHours: 312,
    cpu: 38,
    memory: 44,
    disk: 41,
    fps: 58,
    networkLatency: 28,
    modules: [
      { name: '指纹识别仪', status: 'normal' },
      { name: '摄像头', status: 'normal' },
      { name: '身份证读卡器', status: 'normal' },
      { name: '热敏打印机', status: 'normal' },
      { name: '触摸屏', status: 'normal' },
      { name: 'NFC模块', status: 'normal' },
      { name: '密码键盘', status: 'normal' },
      { name: '扫码枪', status: 'normal' },
    ],
    issues: [],
  },
]

export const alerts: Alert[] = [
  {
    id: 'ALT-001',
    level: 'P1',
    deviceSn: 'OH-XXZX-001',
    branch: '信息中心',
    deviceType: '柜面终端',
    type: '性能劣化',
    description: '帧率持续低于15fps，UI响应延迟超过3秒，影响业务操作效率',
    triggeredAt: '2026-04-29 08:23',
    durationMin: 42,
    status: 'processing',
    assignee: '张运维',
  },
  {
    id: 'ALT-002',
    level: 'P2',
    deviceSn: 'OH-XXZX-001',
    branch: '信息中心',
    deviceType: '柜面终端',
    type: '外设故障',
    description: '奔图激光打印机缺纸 (MEDIA_EMPTY)，port=USB-C1，影响凭条打印',
    triggeredAt: '2026-04-29 08:24',
    durationMin: 38,
    status: 'open',
    assignee: '未分配',
  },
  {
    id: 'ALT-003',
    level: 'P2',
    deviceSn: 'OH-HB-001',
    branch: '环北支行',
    deviceType: '柜面终端',
    type: '容量预警',
    description: '磁盘使用率达67%，按当前增速预计30天内触及85%阈值',
    triggeredAt: '2026-04-29 00:00',
    durationMin: 520,
    status: 'open',
    assignee: '未分配',
  },
  {
    id: 'ALT-004',
    level: 'P2',
    deviceSn: 'OH-HB-002',
    branch: '环北支行',
    deviceType: '柜面终端',
    type: '系统告警',
    description: 'hilogd 服务频繁重启（10分钟内5次），日志链路不稳定',
    triggeredAt: '2026-04-29 07:45',
    durationMin: 75,
    status: 'open',
    assignee: '未分配',
  },
]

export const stats = {
  totalDevices: 7,
  onlineDevices: 7,
  offlineDevices: 0,
  onlineRate: 100,
  abnormalDevices: 1,
  p0Alerts: 0,
  p1Alerts: 1,
  p2Alerts: 3,
  p3Alerts: 0,
  unhandledAlerts: 4,
}

// 24h 在线率趋势（每小时一个点，从0时开始）
export const trendData: number[] = [
  98.1, 98.3, 98.7, 98.7, 98.7, 98.7, 97.4, 97.4,
  98.1, 98.7, 98.7, 98.7, 98.7, 98.7, 98.7, 98.7,
  98.7, 98.7, 98.7, 98.7, 98.7, 98.7, 98.7, 98.7,
]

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
