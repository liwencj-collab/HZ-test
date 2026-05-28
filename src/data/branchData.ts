// ─── 网点数据 ────────────────────────────────────────────────────────────────

export type BranchStatus = 'critical' | 'warning' | 'normal'

export interface Branch {
  id: string
  name: string
  status: BranchStatus
  cpuIssues: number
  memIssues: number
  lagIssues: number
  onlineDevices: number
  totalDevices: number
}

export const branches: Branch[] = [
  { id: 'xxzx', name: '信息中心',   status: 'warning', cpuIssues: 0, memIssues: 0, lagIssues: 1, onlineDevices: 4, totalDevices: 4 },
  { id: 'hb',   name: '环北支行',   status: 'normal',  cpuIssues: 0, memIssues: 0, lagIssues: 0, onlineDevices: 3, totalDevices: 3 },
]

// ─── 应用信息 ────────────────────────────────────────────────────────────────

export interface AppInfo {
  id: string
  name: string
  healthScore: number
  isAlert: boolean
  crashRate: number
  crashRateDelta: number
  networkTime: number
  networkTimeDelta: number
  errorRate: number
  errorRateDelta: number
  trend: number[]
}

export const apps: AppInfo[] = [
  {
    id: 'counter',
    name: '柜面交易系统',
    healthScore: 78,
    isAlert: false,
    crashRate: 0.18,
    crashRateDelta: 0.05,
    networkTime: 165,
    networkTimeDelta: 20,
    errorRate: 1.2,
    errorRateDelta: 0.3,
    trend: [82, 81, 80, 79, 79, 78, 78],
  },
]

// ─── 设备类型 ────────────────────────────────────────────────────────────────

export type DeviceType = 'counter' | 'kiosk' | 'mobile' | 'handheld'

export const deviceTypeLabel: Record<DeviceType, string> = {
  counter:  '柜面服务终端',
  kiosk:    '自助引导一体机',
  mobile:   '外勤平板',
  handheld: '手持移动展业',
}

// ─── 网点下的设备列表 ─────────────────────────────────────────────────────────

export interface BranchDevice {
  sn: string
  lastOnline: string
  uptimeHours: number
  cpuPercent: number
  isOnline: boolean
  deviceType: DeviceType
}

export const branchDeviceMap: Record<string, BranchDevice[]> = {
  xxzx: [
    { sn: 'OH-XXZX-001', lastOnline: '2026-04-29 08:00', uptimeHours: 168, cpuPercent: 42, isOnline: true,  deviceType: 'counter' },
    { sn: 'OH-XXZX-002', lastOnline: '2026-04-29 08:00', uptimeHours: 168, cpuPercent: 38, isOnline: true,  deviceType: 'counter' },
    { sn: 'OH-XXZX-003', lastOnline: '2026-04-29 08:00', uptimeHours: 72,  cpuPercent: 31, isOnline: true,  deviceType: 'kiosk'   },
    { sn: 'OH-XXZX-004', lastOnline: '2026-04-29 08:00', uptimeHours: 48,  cpuPercent: 28, isOnline: true,  deviceType: 'counter' },
  ],
  hb: [
    { sn: 'OH-HB-001', lastOnline: '2026-04-29 08:05', uptimeHours: 240, cpuPercent: 35, isOnline: true, deviceType: 'counter' },
    { sn: 'OH-HB-002', lastOnline: '2026-04-29 08:05', uptimeHours: 96,  cpuPercent: 55, isOnline: true, deviceType: 'counter' },
    { sn: 'OH-HB-003', lastOnline: '2026-04-29 08:05', uptimeHours: 48,  cpuPercent: 29, isOnline: true, deviceType: 'kiosk'   },
  ],
}

// ─── 应用层 + 系统层指标（per device SN）─────────────────────────────────────

export interface AppLayerMetrics {
  uptimeHours: number
  crashCount: number
  oomDurationMin: number
  requestTimeMs: number
  failureRate: number
  avgRate: number
  lagRate: number
  interactionTimeMs: number
  cpuUsage: number
  memUsage: number
  iowaitRatio: number
  rootDiskUsage: number
  saAliveCount: number
  binderP95Ms: number
  watchdogCount: number
}

export const appLayerMetricsMap: Record<string, AppLayerMetrics> = {
  'OH-XXZX-001': {
    uptimeHours: 168,
    crashCount: 0,
    oomDurationMin: 0,
    requestTimeMs: 165,
    failureRate: 1.2,
    avgRate: 98.8,
    lagRate: 2.3,
    interactionTimeMs: 480,
    cpuUsage: 42,
    memUsage: 61,
    iowaitRatio: 3.8,
    rootDiskUsage: 48,
    saAliveCount: 8,
    binderP95Ms: 92,
    watchdogCount: 0,
  },
  'OH-HB-001': {
    uptimeHours: 240,
    crashCount: 0,
    oomDurationMin: 0,
    requestTimeMs: 148,
    failureRate: 0.8,
    avgRate: 99.2,
    lagRate: 1.5,
    interactionTimeMs: 420,
    cpuUsage: 35,
    memUsage: 58,
    iowaitRatio: 2.4,
    rootDiskUsage: 42,
    saAliveCount: 8,
    binderP95Ms: 78,
    watchdogCount: 0,
  },
  'OH-HB-002': {
    uptimeHours: 96,
    crashCount: 1,
    oomDurationMin: 0,
    requestTimeMs: 210,
    failureRate: 1.8,
    avgRate: 98.2,
    lagRate: 3.1,
    interactionTimeMs: 560,
    cpuUsage: 55,
    memUsage: 67,
    iowaitRatio: 5.2,
    rootDiskUsage: 67,
    saAliveCount: 8,
    binderP95Ms: 118,
    watchdogCount: 0,
  },
}

// ─── 系统层进程（per device SN）──────────────────────────────────────────────

export interface ProcessInfo {
  pid: number
  name: string
  memoryMB: number
  cpuPercent: number
  pssTotal: number
  arktsHeap: number
  nativeHeap: number
  hasIssue: boolean
}

export const processListMap: Record<string, ProcessInfo[]> = {
  'OH-XXZX-001': [
    { pid: 1024, name: 'CounterApp',    memoryMB: 485, cpuPercent: 28, pssTotal: 460, arktsHeap: 195, nativeHeap: 138, hasIssue: false },
    { pid: 1150, name: 'DeviceManager', memoryMB: 178, cpuPercent: 8,  pssTotal: 168, arktsHeap: 58,  nativeHeap: 82,  hasIssue: false },
    { pid: 1298, name: 'LogService',    memoryMB: 88,  cpuPercent: 2,  pssTotal: 82,  arktsHeap: 22,  nativeHeap: 48,  hasIssue: false },
  ],
}

// ─── 系统基础信息 ─────────────────────────────────────────────────────────────

export interface SystemInfo {
  deviceName: string
  sn: string
  model: string
  osVersion: string
  uptime: string
}

export const systemInfoMap: Record<string, SystemInfo> = {
  'OH-XXZX-001': {
    deviceName: '信息中心-柜面终端-01',
    sn: 'OH-XXZX-001',
    model: 'HarmonyTerminal-A800',
    osVersion: 'OpenHarmony 4.1.2-release',
    uptime: '7天 0小时 12分钟',
  },
  'OH-XXZX-002': {
    deviceName: '信息中心-柜面终端-02',
    sn: 'OH-XXZX-002',
    model: 'HarmonyTerminal-A800',
    osVersion: 'OpenHarmony 4.1.2-release',
    uptime: '7天 0小时 10分钟',
  },
  'OH-XXZX-003': {
    deviceName: '信息中心-自助一体机-01',
    sn: 'OH-XXZX-003',
    model: 'HarmonyKiosk-K300',
    osVersion: 'OpenHarmony 4.1.0-release',
    uptime: '3天 0小时 5分钟',
  },
  'OH-XXZX-004': {
    deviceName: '信息中心-柜面终端-04',
    sn: 'OH-XXZX-004',
    model: 'HarmonyTerminal-A800',
    osVersion: 'OpenHarmony 4.1.2-release',
    uptime: '2天 0小时 3分钟',
  },
  'OH-HB-001': {
    deviceName: '环北支行-柜面终端-01',
    sn: 'OH-HB-001',
    model: 'HarmonyTerminal-A800',
    osVersion: 'OpenHarmony 4.1.2-release',
    uptime: '10天 0小时 22分钟',
  },
  'OH-HB-002': {
    deviceName: '环北支行-柜面终端-02',
    sn: 'OH-HB-002',
    model: 'HarmonyTerminal-A600',
    osVersion: 'OpenHarmony 4.1.1-release',
    uptime: '4天 0小时 8分钟',
  },
  'OH-HB-003': {
    deviceName: '环北支行-自助一体机-01',
    sn: 'OH-HB-003',
    model: 'HarmonyKiosk-K300',
    osVersion: 'OpenHarmony 4.1.0-release',
    uptime: '2天 0小时 15分钟',
  },
}

// ─── SA 服务状态 ──────────────────────────────────────────────────────────────

export interface SAService {
  id: string
  name: string
  status: 'running' | 'stopped' | 'restarting'
}

export const saServicesMap: Record<string, SAService[]> = {
  'OH-XXZX-001': [
    { id: 'foundation',      name: 'foundation',      status: 'running' },
    { id: 'netmanager',      name: 'netmanager',      status: 'running' },
    { id: 'usb_service',     name: 'usb_service',     status: 'running' },
    { id: 'devicemgr',       name: 'devicemgr',       status: 'running' },
    { id: 'hilogd',          name: 'hilogd',          status: 'running' },
    { id: 'mdm',             name: 'mdm',             status: 'running' },
    { id: 'softbus',         name: 'softbus',         status: 'running' },
    { id: 'camera_service',  name: 'camera_service',  status: 'running' },
  ],
  'OH-HB-002': [
    { id: 'foundation',      name: 'foundation',      status: 'running' },
    { id: 'netmanager',      name: 'netmanager',      status: 'running' },
    { id: 'usb_service',     name: 'usb_service',     status: 'running' },
    { id: 'devicemgr',       name: 'devicemgr',       status: 'running' },
    { id: 'hilogd',          name: 'hilogd',          status: 'restarting' },
    { id: 'mdm',             name: 'mdm',             status: 'running' },
    { id: 'softbus',         name: 'softbus',         status: 'running' },
    { id: 'camera_service',  name: 'camera_service',  status: 'running' },
  ],
}

// ─── 系统异常事件 ─────────────────────────────────────────────────────────────

export interface SystemEvent {
  time: string
  type: string
  desc: string
  durationMs: number
}

export const systemEventsMap: Record<string, SystemEvent[]> = {
  'OH-XXZX-001': [
    { time: '08:23:41', type: '卡顿', desc: '界面卡顿，主线程阻塞', durationMs: 2300 },
  ],
  'OH-HB-002': [
    { time: '07:45:22', type: '服务重启', desc: 'hilogd 频繁重启（5次/小时）', durationMs: 0 },
  ],
}

// ─── CPU / 内存趋势（12个点，每2小时一点，从06:00开始）─────────────────────

export const cpuTrendMap: Record<string, number[]> = {
  'OH-XXZX-001': [28, 31, 35, 42, 48, 44, 42, 40, 43, 41, 39, 42],
  'OH-XXZX-002': [22, 24, 28, 31, 35, 33, 30, 29, 32, 31, 28, 30],
  'OH-XXZX-003': [18, 20, 22, 25, 28, 26, 24, 23, 25, 24, 22, 24],
  'OH-XXZX-004': [20, 22, 25, 28, 30, 29, 27, 26, 28, 27, 25, 27],
  'OH-HB-001':   [25, 28, 32, 34, 36, 35, 33, 32, 34, 33, 31, 33],
  'OH-HB-002':   [42, 46, 52, 58, 62, 58, 55, 53, 57, 56, 53, 55],
  'OH-HB-003':   [15, 17, 20, 22, 25, 23, 21, 20, 22, 21, 19, 21],
}

export const memTrendMap: Record<string, number[]> = {
  'OH-XXZX-001': [55, 56, 58, 61, 63, 62, 61, 60, 62, 61, 60, 61],
  'OH-XXZX-002': [48, 49, 51, 53, 55, 54, 53, 52, 54, 53, 52, 53],
  'OH-XXZX-003': [42, 43, 45, 47, 48, 47, 46, 46, 47, 46, 45, 46],
  'OH-XXZX-004': [44, 45, 47, 49, 51, 50, 49, 48, 50, 49, 48, 49],
  'OH-HB-001':   [52, 53, 55, 57, 59, 58, 57, 56, 58, 57, 56, 57],
  'OH-HB-002':   [60, 62, 64, 67, 70, 68, 67, 66, 68, 67, 66, 67],
  'OH-HB-003':   [38, 39, 41, 43, 44, 43, 42, 42, 43, 42, 41, 42],
}

// ─── 硬件层 ───────────────────────────────────────────────────────────────────

export type TempStatus     = 'normal' | 'warm' | 'hot'
export type CoolingStatus  = 'active' | 'passive' | 'throttle'
export type NetworkStatus  = 'connected' | 'degraded' | 'disconnected'
export type UsbStatus      = 'bound' | 'unbound' | 'error'

export interface UsbDevice {
  port: string
  deviceName: string
  vendor: string
  pidvid: string
  version: string
  connectedAt: string
  status: UsbStatus
  errorMsg?: string
}

export interface HardwareDetail {
  cpuTempC: number
  cpuTempStatus: TempStatus
  coolingStatus: CoolingStatus
  ethLinkUp: boolean
  ethSpeedMbps: number
  ethDuplex: 'full' | 'half'
  packetLossRate: number
  tcpRetransRate: number
  dnsLatencyMs: number
  gatewayReachable: boolean
  networkStatus: NetworkStatus
  networkSpeedMbps: number
  usbDevices: UsbDevice[]
  emmcLifeA: number
  emmcLifeB: number
  emmcPreEol: 1 | 2 | 3
  emmcReadWriteErrors: number
  batteryPercent?: number
  batteryTemp?: number
  batteryStatus?: 'charging' | 'discharging' | 'full'
  batteryHealth?: 'good' | 'overheat' | 'dead'
  rtcTimeDeltaSec: number
  screenPowerState: 'on' | 'off' | 'sleep'
  screenBrightness: number
  screenResolution: string
  screenOrientation: 'landscape' | 'portrait'
  wifiConnected?: boolean
  wifiRSSI?: number
  wifiSSID?: string
  audioReady: boolean
  speakerAvailable: boolean
  micAvailable: boolean
  audioDriverErrors: number
  touchConnected: boolean
  touchResponseMs: number
  touchPoints: number
  touchCalibrated: boolean
  touchDriftCount: number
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
}

export const hardwareDetailMap: Record<string, HardwareDetail> = {
  'OH-XXZX-001': {
    cpuTempC: 52,
    cpuTempStatus: 'normal',
    coolingStatus: 'passive',
    ethLinkUp: true,
    ethSpeedMbps: 100,
    ethDuplex: 'full',
    packetLossRate: 0.05,
    tcpRetransRate: 0.2,
    dnsLatencyMs: 8,
    gatewayReachable: true,
    networkStatus: 'connected',
    networkSpeedMbps: 100,
    usbDevices: [
      { port: 'USB-A1', deviceName: '海康机构光摄像头', vendor: '海康威视', pidvid: '2CD2:1935', version: 'V5.8.1', connectedAt: '08:05:22', status: 'bound'  },
      { port: 'USB-A2', deviceName: '海康广角摄像头',   vendor: '海康威视', pidvid: '2CD2:8720', version: 'V5.6.2', connectedAt: '08:05:24', status: 'bound'  },
      { port: 'USB-B1', deviceName: '良田高拍仪',       vendor: '良田',     pidvid: '08BB:B720', version: 'V3.2.0', connectedAt: '08:05:30', status: 'bound'  },
      { port: 'USB-B2', deviceName: '长城读卡器',       vendor: '长城网安', pidvid: '073A:1002', version: 'V2.1.5', connectedAt: '08:05:35', status: 'bound'  },
      { port: 'USB-C1', deviceName: '奔图激光打印机',   vendor: '奔图',     pidvid: '31A2:3305', version: 'V1.5.2', connectedAt: '08:05:40', status: 'error', errorMsg: '缺纸 (MEDIA_EMPTY)' },
    ],
    emmcLifeA: 3,
    emmcLifeB: 3,
    emmcPreEol: 1,
    emmcReadWriteErrors: 0,
    rtcTimeDeltaSec: 0.1,
    screenPowerState: 'on',
    screenBrightness: 200,
    screenResolution: '1920x1080',
    screenOrientation: 'landscape',
    audioReady: true,
    speakerAvailable: true,
    micAvailable: false,
    audioDriverErrors: 0,
    touchConnected: true,
    touchResponseMs: 18,
    touchPoints: 10,
    touchCalibrated: true,
    touchDriftCount: 0,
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
  },

  'OH-XXZX-002': {
    cpuTempC: 49,
    cpuTempStatus: 'normal',
    coolingStatus: 'passive',
    ethLinkUp: true,
    ethSpeedMbps: 100,
    ethDuplex: 'full',
    packetLossRate: 0.03,
    tcpRetransRate: 0.1,
    dnsLatencyMs: 7,
    gatewayReachable: true,
    networkStatus: 'connected',
    networkSpeedMbps: 100,
    usbDevices: [
      { port: 'USB-A1', deviceName: '海康机构光摄像头', vendor: '海康威视', pidvid: '2CD2:1935', version: 'V5.8.1', connectedAt: '08:05:22', status: 'bound' },
      { port: 'USB-A2', deviceName: '良田高拍仪',       vendor: '良田',     pidvid: '08BB:B720', version: 'V3.2.0', connectedAt: '08:05:28', status: 'bound' },
      { port: 'USB-B1', deviceName: '长城读卡器',       vendor: '长城网安', pidvid: '073A:1002', version: 'V2.1.5', connectedAt: '08:05:32', status: 'bound' },
      { port: 'USB-B2', deviceName: '奔图激光打印机',   vendor: '奔图',     pidvid: '31A2:3305', version: 'V1.5.2', connectedAt: '08:05:38', status: 'bound' },
    ],
    emmcLifeA: 3,
    emmcLifeB: 3,
    emmcPreEol: 1,
    emmcReadWriteErrors: 0,
    rtcTimeDeltaSec: 0.1,
    screenPowerState: 'on',
    screenBrightness: 195,
    screenResolution: '1920x1080',
    screenOrientation: 'landscape',
    audioReady: true,
    speakerAvailable: true,
    micAvailable: false,
    audioDriverErrors: 0,
    touchConnected: false,
    touchResponseMs: 0,
    touchPoints: 0,
    touchCalibrated: false,
    touchDriftCount: 0,
  },

  'OH-HB-001': {
    cpuTempC: 50,
    cpuTempStatus: 'normal',
    coolingStatus: 'passive',
    ethLinkUp: true,
    ethSpeedMbps: 100,
    ethDuplex: 'full',
    packetLossRate: 0.04,
    tcpRetransRate: 0.15,
    dnsLatencyMs: 9,
    gatewayReachable: true,
    networkStatus: 'connected',
    networkSpeedMbps: 100,
    usbDevices: [
      { port: 'USB-A1', deviceName: '海康机构光摄像头', vendor: '海康威视', pidvid: '2CD2:1935', version: 'V5.8.1', connectedAt: '08:05:10', status: 'bound' },
      { port: 'USB-A2', deviceName: '良田高拍仪',       vendor: '良田',     pidvid: '08BB:B720', version: 'V3.2.0', connectedAt: '08:05:15', status: 'bound' },
      { port: 'USB-B1', deviceName: '长城读卡器',       vendor: '长城网安', pidvid: '073A:1002', version: 'V2.1.5', connectedAt: '08:05:20', status: 'bound' },
      { port: 'USB-B2', deviceName: '奔图激光打印机',   vendor: '奔图',     pidvid: '31A2:3305', version: 'V1.5.2', connectedAt: '08:05:25', status: 'bound' },
    ],
    emmcLifeA: 4,
    emmcLifeB: 4,
    emmcPreEol: 1,
    emmcReadWriteErrors: 0,
    rtcTimeDeltaSec: 0.2,
    screenPowerState: 'on',
    screenBrightness: 200,
    screenResolution: '1920x1080',
    screenOrientation: 'landscape',
    audioReady: true,
    speakerAvailable: true,
    micAvailable: false,
    audioDriverErrors: 0,
    touchConnected: false,
    touchResponseMs: 0,
    touchPoints: 0,
    touchCalibrated: false,
    touchDriftCount: 0,
  },

  'OH-HB-002': {
    cpuTempC: 58,
    cpuTempStatus: 'warm',
    coolingStatus: 'active',
    ethLinkUp: true,
    ethSpeedMbps: 100,
    ethDuplex: 'full',
    packetLossRate: 0.2,
    tcpRetransRate: 0.5,
    dnsLatencyMs: 15,
    gatewayReachable: true,
    networkStatus: 'connected',
    networkSpeedMbps: 100,
    usbDevices: [
      { port: 'USB-A1', deviceName: '海康机构光摄像头', vendor: '海康威视', pidvid: '2CD2:1935', version: 'V5.8.1', connectedAt: '08:05:12', status: 'bound' },
      { port: 'USB-A2', deviceName: '良田高拍仪',       vendor: '良田',     pidvid: '08BB:B720', version: 'V3.2.0', connectedAt: '08:05:18', status: 'bound' },
      { port: 'USB-B1', deviceName: '长城读卡器',       vendor: '长城网安', pidvid: '073A:1002', version: 'V2.1.5', connectedAt: '08:05:22', status: 'bound' },
      { port: 'USB-B2', deviceName: '奔图激光打印机',   vendor: '奔图',     pidvid: '31A2:3305', version: 'V1.5.2', connectedAt: '08:05:28', status: 'bound' },
    ],
    emmcLifeA: 5,
    emmcLifeB: 5,
    emmcPreEol: 1,
    emmcReadWriteErrors: 0,
    rtcTimeDeltaSec: 0.3,
    screenPowerState: 'on',
    screenBrightness: 210,
    screenResolution: '1920x1080',
    screenOrientation: 'landscape',
    audioReady: true,
    speakerAvailable: true,
    micAvailable: false,
    audioDriverErrors: 0,
    touchConnected: false,
    touchResponseMs: 0,
    touchPoints: 0,
    touchCalibrated: false,
    touchDriftCount: 0,
  },
}

// ─── 应用概览（业务流程，保留以兼容旧代码）──────────────────────────────────

export interface BusinessFlow {
  id: string
  name: string
  score: number
  sessions: number
  activeUsers: number
  crashRate: number
  createdAt: string
  createdBy: string
}

export const businessFlows: BusinessFlow[] = [
  { id: 'bf1', name: '开户注册流程', score: 82, sessions: 240,  activeUsers: 186, crashRate: 0.42, createdAt: '2026-01-15', createdBy: '张产品' },
  { id: 'bf2', name: '贷款申卡流程', score: 71, sessions: 180,  activeUsers: 142, crashRate: 1.11, createdAt: '2026-02-01', createdBy: '李产品' },
]

// ─── 应用会话 Trace（应用概览 Tab 用）──────────────────────────────────────

export interface TraceSpan {
  id: string
  name: string
  startMs: number
  durationMs: number
  status: 'ok' | 'error'
  errorMsg?: string
}

export interface AppSession {
  id: string
  label: string
  time: string
  status: 'success' | 'fail'
  spans: TraceSpan[]
}

export const appSessionsData: AppSession[] = [
  {
    id: 'S001',
    label: 'S001',
    time: '09:10:22',
    status: 'success',
    spans: [
      { id: 'S001-1', name: '身份核验',   startMs: 0,   durationMs: 320,  status: 'ok' },
      { id: 'S001-2', name: '业务录入',   startMs: 320, durationMs: 850,  status: 'ok' },
      { id: 'S001-3', name: '打印凭条',   startMs: 1170,durationMs: 1250, status: 'ok' },
      { id: 'S001-4', name: '会话结束',   startMs: 2420,durationMs: 80,   status: 'ok' },
    ],
  },
  {
    id: 'S002',
    label: 'S002',
    time: '09:15:44',
    status: 'success',
    spans: [
      { id: 'S002-1', name: '身份核验',   startMs: 0,   durationMs: 295,  status: 'ok' },
      { id: 'S002-2', name: '业务录入',   startMs: 295, durationMs: 920,  status: 'ok' },
      { id: 'S002-3', name: '打印凭条',   startMs: 1215,durationMs: 1180, status: 'ok' },
      { id: 'S002-4', name: '会话结束',   startMs: 2395,durationMs: 72,   status: 'ok' },
    ],
  },
  {
    id: 'S003',
    label: 'S003',
    time: '09:23:18',
    status: 'fail',
    spans: [
      { id: 'S003-1', name: '身份核验',   startMs: 0,    durationMs: 310,  status: 'ok' },
      { id: 'S003-2', name: '业务录入',   startMs: 310,  durationMs: 880,  status: 'ok' },
      { id: 'S003-3', name: '打印凭条',   startMs: 1190, durationMs: 18520, status: 'error', errorMsg: '打印机缺纸 (MEDIA_EMPTY)，任务超时失败' },
      { id: 'S003-4', name: '会话结束',   startMs: 19710,durationMs: 95,   status: 'ok' },
    ],
  },
  {
    id: 'S004',
    label: 'S004',
    time: '09:31:05',
    status: 'success',
    spans: [
      { id: 'S004-1', name: '身份核验',   startMs: 0,   durationMs: 302,  status: 'ok' },
      { id: 'S004-2', name: '业务录入',   startMs: 302, durationMs: 860,  status: 'ok' },
      { id: 'S004-3', name: '打印凭条',   startMs: 1162,durationMs: 1340, status: 'ok' },
      { id: 'S004-4', name: '会话结束',   startMs: 2502,durationMs: 68,   status: 'ok' },
    ],
  },
]

// ─── 日志数据 ─────────────────────────────────────────────────────────────────

export type LogType =
  | 'kernel'
  | 'system'
  | 'app'
  | 'security'

export type LogLevel = 'error' | 'warn' | 'info'

export interface LogEntry {
  id: string
  time: string
  type: LogType
  level: LogLevel
  eventId: string
  eventName: string
  content: string
}

export const logTypeLabels: Record<LogType, string> = {
  kernel:   '内核日志',
  system:   '系统服务日志',
  app:      '业务应用日志',
  security: '安全审计日志',
}

export const logEntries: LogEntry[] = [
  {
    id: 'L001', time: '08:23:41', type: 'system', level: 'warn',
    eventId: 'OH-LOG-026', eventName: 'wms.window_freeze',
    content: '[WMS] 窗口渲染冻结 window=CounterApp.main 持续 2300ms，已强制刷新',
  },
  {
    id: 'L002', time: '08:24:09', type: 'system', level: 'error',
    eventId: 'OH-LOG-031', eventName: 'usb.printer_error',
    content: '[USB] 打印机缺纸 port=USB-C1 errorCode=0x05 tray=MAIN status=OUT_OF_PAPER，已触发 P2 告警',
  },
  {
    id: 'L003', time: '08:05:22', type: 'kernel', level: 'info',
    eventId: 'OH-LOG-010', eventName: 'usb.device_connect',
    content: '[USB] 设备连接 port=USB-A1 idVendor=2CD2 idProduct=1935 海康机构光摄像头',
  },
  {
    id: 'L004', time: '08:05:40', type: 'kernel', level: 'info',
    eventId: 'OH-LOG-010', eventName: 'usb.device_connect',
    content: '[USB] 设备连接 port=USB-C1 idVendor=31A2 idProduct=3305 奔图激光打印机',
  },
  {
    id: 'L005', time: '07:58:10', type: 'security', level: 'info',
    eventId: 'OH-LOG-062', eventName: 'security.hdc_disabled',
    content: '[Security] HDC 调试接口已关闭 operator=system，符合金融安全规范要求',
  },
]
