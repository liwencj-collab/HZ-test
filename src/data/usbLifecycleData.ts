// src/data/usbLifecycleData.ts
// 奔图激光打印机 USB 生命周期数据（3个会话）

export type PrinterLogLevel = 'info' | 'warn' | 'error'

export interface PrinterLogLine {
  time: string
  level: PrinterLogLevel
  message: string
  detail?: string
}

export interface PrinterLifecycleStage {
  id: string
  name: string
  status: 'ok' | 'error' | 'timeout'
  logs: PrinterLogLine[]
}

export interface PrinterSession {
  id: string
  label: string
  startTime: string
  endTime: string
  status: 'ok' | 'error'
  stages: PrinterLifecycleStage[]
}

export const printerSessions: PrinterSession[] = [
  // ── Session 001：初始启动，正常 ──────────────────────────────────────────
  {
    id: 'session-001',
    label: '会话 #001',
    startTime: '08:05:20',
    endTime: '08:07:45',
    status: 'ok',
    stages: [
      {
        id: 's001-usb-connect',
        name: 'USB 连接',
        status: 'ok',
        logs: [
          { time: '08:05:40', level: 'info', message: 'USB 设备插入检测', detail: 'port=USB-C1 idVendor=31A2 idProduct=3305' },
          { time: '08:05:40', level: 'info', message: '枚举设备描述符成功', detail: 'bcdUSB=2.00 bDeviceClass=0x00' },
          { time: '08:05:41', level: 'info', message: '分配设备地址 devnum=5', detail: 'busNum=1' },
          { time: '08:05:41', level: 'info', message: 'USB 连接建立完成', detail: 'speed=FullSpeed 12Mbps' },
        ],
      },
      {
        id: 's001-init',
        name: '初始化',
        status: 'ok',
        logs: [
          { time: '08:05:42', level: 'info', message: '加载打印机驱动', detail: 'driver=usblp version=V1.5.2' },
          { time: '08:05:42', level: 'info', message: '创建设备节点 /dev/usb/lp0' },
          { time: '08:05:43', level: 'info', message: '查询设备能力', detail: 'IEEE1284: Pentum P3305 Laser Printer' },
          { time: '08:05:43', level: 'info', message: '驱动初始化完成', detail: 'status=IDLE' },
        ],
      },
      {
        id: 's001-connect',
        name: '连接',
        status: 'ok',
        logs: [
          { time: '08:05:44', level: 'info', message: '打印服务握手请求', detail: 'service=PrinterAbility' },
          { time: '08:05:44', level: 'info', message: '打印机状态查询', detail: 'paperReady=true inkLevel=87%' },
          { time: '08:05:45', level: 'info', message: '连接建立成功', detail: 'sessionId=SVC-001' },
        ],
      },
      {
        id: 's001-operation',
        name: '操作',
        status: 'ok',
        logs: [
          { time: '08:06:12', level: 'info', message: '接收打印任务', detail: 'jobId=J001 pages=1 format=PCL' },
          { time: '08:06:13', level: 'info', message: '数据传输中', detail: 'bytes=48320 / 48320' },
          { time: '08:06:14', level: 'info', message: '打印执行成功', detail: 'jobId=J001 duration=1.2s' },
          { time: '08:07:20', level: 'info', message: '接收打印任务', detail: 'jobId=J002 pages=2 format=PCL' },
          { time: '08:07:21', level: 'info', message: '打印执行成功', detail: 'jobId=J002 duration=2.1s' },
        ],
      },
      {
        id: 's001-disconnect',
        name: '断开连接',
        status: 'ok',
        logs: [
          { time: '08:07:44', level: 'info', message: '会话正常关闭', detail: 'reason=idle_timeout' },
          { time: '08:07:45', level: 'info', message: '设备节点释放 /dev/usb/lp0' },
        ],
      },
      {
        id: 's001-end',
        name: '结束',
        status: 'ok',
        logs: [
          { time: '08:07:45', level: 'info', message: '会话结束', detail: 'totalJobs=2 status=success' },
        ],
      },
    ],
  },

  // ── Session 002：缺纸错误 ──────────────────────────────────────────────────
  {
    id: 'session-002',
    label: '会话 #002',
    startTime: '08:23:15',
    endTime: '08:41:52',
    status: 'error',
    stages: [
      {
        id: 's002-usb-connect',
        name: 'USB 连接',
        status: 'ok',
        logs: [
          { time: '08:23:15', level: 'info', message: 'USB 唤醒检测', detail: 'port=USB-C1 devnum=5' },
          { time: '08:23:15', level: 'info', message: '链路重连成功', detail: 'speed=FullSpeed 12Mbps' },
        ],
      },
      {
        id: 's002-init',
        name: '初始化',
        status: 'ok',
        logs: [
          { time: '08:23:16', level: 'info', message: '驱动复用已有实例', detail: 'driver=usblp' },
          { time: '08:23:16', level: 'info', message: '设备节点就绪 /dev/usb/lp0' },
          { time: '08:23:17', level: 'info', message: '驱动初始化完成', detail: 'status=IDLE' },
        ],
      },
      {
        id: 's002-connect',
        name: '连接',
        status: 'ok',
        logs: [
          { time: '08:23:18', level: 'info', message: '打印服务握手请求', detail: 'service=PrinterAbility' },
          { time: '08:23:18', level: 'info', message: '打印机状态查询', detail: 'paperReady=true inkLevel=85%' },
          { time: '08:23:19', level: 'info', message: '连接建立成功', detail: 'sessionId=SVC-002' },
        ],
      },
      {
        id: 's002-operation',
        name: '操作',
        status: 'error',
        logs: [
          { time: '08:24:05', level: 'info',  message: '接收打印任务', detail: 'jobId=J003 pages=3 format=PCL' },
          { time: '08:24:06', level: 'info',  message: '数据传输完成', detail: 'bytes=142080 / 142080' },
          { time: '08:24:07', level: 'info',  message: '打印机开始执行打印' },
          { time: '08:24:09', level: 'error', message: '错误码：缺纸 (MEDIA_EMPTY)', detail: 'errorCode=0x05 tray=MAIN status=OUT_OF_PAPER' },
          { time: '08:24:09', level: 'error', message: '打印任务中断', detail: 'jobId=J003 printedPages=0/3' },
          { time: '08:24:10', level: 'warn',  message: '上报外设故障告警', detail: 'alertId=ALT-002 level=P2' },
          { time: '08:24:11', level: 'warn',  message: '等待纸张补充，任务挂起', detail: 'jobId=J003 retryPolicy=wait_5min' },
        ],
      },
      {
        id: 's002-timeout',
        name: '超时',
        status: 'timeout',
        logs: [
          { time: '08:29:11', level: 'warn', message: '等待纸张超时（5分钟）', detail: 'jobId=J003 state=PAUSED' },
          { time: '08:34:11', level: 'warn', message: '二次超时重试（10分钟）', detail: 'retries=1/3' },
          { time: '08:39:11', level: 'warn', message: '三次超时（15分钟），准备放弃任务', detail: 'retries=3/3' },
          { time: '08:41:11', level: 'error', message: '任务最终超时，标记为失败', detail: 'jobId=J003 finalStatus=FAILED' },
        ],
      },
      {
        id: 's002-disconnect',
        name: '断开连接',
        status: 'ok',
        logs: [
          { time: '08:41:48', level: 'info', message: '关闭打印会话', detail: 'reason=job_failed_timeout' },
          { time: '08:41:50', level: 'info', message: '释放设备节点 /dev/usb/lp0' },
        ],
      },
      {
        id: 's002-end',
        name: '结束',
        status: 'error',
        logs: [
          { time: '08:41:52', level: 'error', message: '会话异常结束', detail: 'totalJobs=1 failedJobs=1 reason=OUT_OF_PAPER' },
        ],
      },
    ],
  },

  // ── Session 003：补纸后正常 ────────────────────────────────────────────────
  {
    id: 'session-003',
    label: '会话 #003',
    startTime: '09:03:40',
    endTime: '09:05:18',
    status: 'ok',
    stages: [
      {
        id: 's003-usb-connect',
        name: 'USB 连接',
        status: 'ok',
        logs: [
          { time: '09:03:40', level: 'info', message: 'USB 唤醒检测', detail: 'port=USB-C1 devnum=5' },
          { time: '09:03:41', level: 'info', message: '链路重连成功', detail: 'speed=FullSpeed 12Mbps' },
        ],
      },
      {
        id: 's003-init',
        name: '初始化',
        status: 'ok',
        logs: [
          { time: '09:03:42', level: 'info', message: '驱动复用已有实例', detail: 'driver=usblp' },
          { time: '09:03:42', level: 'info', message: '设备节点就绪 /dev/usb/lp0' },
          { time: '09:03:43', level: 'info', message: '驱动初始化完成', detail: 'status=IDLE' },
        ],
      },
      {
        id: 's003-connect',
        name: '连接',
        status: 'ok',
        logs: [
          { time: '09:03:44', level: 'info', message: '打印服务握手请求', detail: 'service=PrinterAbility' },
          { time: '09:03:44', level: 'info', message: '打印机状态查询', detail: 'paperReady=true inkLevel=85% (纸张已补充)' },
          { time: '09:03:45', level: 'info', message: '连接建立成功', detail: 'sessionId=SVC-003' },
        ],
      },
      {
        id: 's003-operation',
        name: '操作',
        status: 'ok',
        logs: [
          { time: '09:03:58', level: 'info', message: '重试挂起任务', detail: 'jobId=J003 pages=3 format=PCL' },
          { time: '09:03:59', level: 'info', message: '数据重新传输', detail: 'bytes=142080 / 142080' },
          { time: '09:04:03', level: 'info', message: '打印执行成功（补纸后重试）', detail: 'jobId=J003 duration=4.8s pages=3' },
          { time: '09:04:40', level: 'info', message: '接收打印任务', detail: 'jobId=J004 pages=1 format=PCL' },
          { time: '09:04:41', level: 'info', message: '打印执行成功', detail: 'jobId=J004 duration=1.3s' },
        ],
      },
      {
        id: 's003-disconnect',
        name: '断开连接',
        status: 'ok',
        logs: [
          { time: '09:05:16', level: 'info', message: '会话正常关闭', detail: 'reason=idle_timeout' },
          { time: '09:05:17', level: 'info', message: '释放设备节点 /dev/usb/lp0' },
        ],
      },
      {
        id: 's003-end',
        name: '结束',
        status: 'ok',
        logs: [
          { time: '09:05:18', level: 'info', message: '会话结束', detail: 'totalJobs=2 status=success' },
        ],
      },
    ],
  },
]
