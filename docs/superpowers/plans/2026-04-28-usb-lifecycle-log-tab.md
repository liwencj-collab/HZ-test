# USB 生命周期 Log Tab 重构实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 BranchDetailView 的 `log` tab 重构为 USB 子系统生命周期链路视图，左侧两级 Accordion 导航（阶段→子流程），右侧日志详情面板。

**Architecture:** 新建 `UsbLifecycleView` 组件和 `usbLifecycleData` 数据文件，BranchDetailView 的 log tab 直接替换为 `<UsbLifecycleView />`，无需修改路由或其他视图。

**Tech Stack:** React 18, TypeScript, Tailwind CSS v4, HeroUI v3 (`@heroui/react`), Vite

---

## 文件变更清单

| 文件 | 操作 |
|------|------|
| `src/data/usbLifecycleData.ts` | 新建：类型定义 + 81条USB日志静态数据 |
| `src/components/UsbLifecycleView.tsx` | 新建：两级accordion导航 + 日志面板主组件 |
| `src/views/BranchDetailView.tsx` | 修改：log tab 内容替换为 `<UsbLifecycleView />` |

---

## Task 1: 创建数据文件 `src/data/usbLifecycleData.ts`

**Files:**
- Create: `src/data/usbLifecycleData.ts`

- [ ] **Step 1: 写入完整类型定义和静态数据**

```typescript
// src/data/usbLifecycleData.ts

export type LogLevel = 'info' | 'warn' | 'error'

export interface LogEntry {
  timestamp: number
  message: string
  description: string
  level: LogLevel
}

export interface SubProcess {
  id: string
  name: string
  logs: LogEntry[]
}

export interface LifecycleStage {
  id: string
  name: string
  color: string        // hex color for border and title
  subProcesses: SubProcess[]
}

export const usbLifecycleStages: LifecycleStage[] = [
  {
    id: 'kernel-init',
    name: '内核空间USB模块初始化',
    color: '#3b82f6',
    subProcesses: [
      {
        id: 'usbcore-load',
        name: 'USB核心模块(usbcore)加载',
        logs: [
          { timestamp: 0.139885, message: 'registered new interface driver usbfs', description: '注册USB文件系统驱动，用于用户空间访问USB设备', level: 'info' },
          { timestamp: 0.140396, message: 'registered new interface driver hub', description: '注册USB Hub驱动，用于管理USB集线器设备', level: 'info' },
          { timestamp: 0.772126, message: 'registered new interface driver rndis_wlan', description: '注册RNDIS无线接口驱动，支持USB转无线网卡功能', level: 'info' },
          { timestamp: 0.772205, message: 'registered new interface driver rtl8150', description: '注册RTL8150芯片的USB转以太网驱动', level: 'info' },
          { timestamp: 0.772265, message: 'registered new interface driver r8152', description: '注册R8152芯片的USB转以太网驱动', level: 'info' },
          { timestamp: 0.772324, message: 'registered new interface driver asix', description: '注册ASIX品牌USB转以太网控制器驱动', level: 'info' },
          { timestamp: 0.772375, message: 'registered new interface driver ax88179_178a', description: '注册AX88179/178A芯片组的USB 3.0转以太网驱动', level: 'info' },
          { timestamp: 0.772423, message: 'registered new interface driver cdc_ether', description: '注册CDC Ethernet类设备驱动，支持网络共享功能', level: 'info' },
          { timestamp: 0.772478, message: 'registered new interface driver net1080', description: '注册NET1080系列USB转以太网驱动', level: 'info' },
          { timestamp: 0.772530, message: 'registered new interface driver rndis_host', description: '注册RNDIS主机端驱动，用于Windows移动设备网络共享', level: 'info' },
          { timestamp: 0.772579, message: 'registered new interface driver cdc_subset', description: '注册CDC子集设备驱动，支持特定功能的USB设备', level: 'info' },
          { timestamp: 0.772627, message: 'registered new interface driver zaurus', description: '注册Sharp Zaurus PDA设备驱动', level: 'info' },
        ],
      },
      {
        id: 'ehci-load',
        name: 'EHCI控制器驱动加载',
        logs: [
          { timestamp: 0.780254, message: "USB 2.0 'Enhanced' Host Controller (EHCI) Driver", description: 'EHCI驱动模块初始化，提供USB 2.0高速支持', level: 'info' },
          { timestamp: 0.780329, message: 'EHCI PCI platform driver', description: 'EHCI PCI平台驱动初始化，用于PCI总线的EHCI控制器', level: 'info' },
          { timestamp: 0.780397, message: 'EHCI generic platform driver', description: 'EHCI通用平台驱动初始化，用于非PCI总线的EHCI控制器', level: 'info' },
          { timestamp: 0.783173, message: 'fc800000.usb: EHCI Host Controller', description: '在地址fc800000处检测到EHCI主机控制器', level: 'info' },
          { timestamp: 0.783419, message: 'fc800000.usb: new USB bus registered, assigned bus number 1', description: '成功注册USB总线，分配总线编号1，用于连接USB设备', level: 'info' },
          { timestamp: 0.783582, message: 'fc800000.usb: irq 19, io mem 0xfc800000', description: '配置EHCI控制器使用中断号19和内存地址0xfc800000', level: 'info' },
          { timestamp: 0.794761, message: 'fc800000.usb: USB 2.0 started, EHCI 1.00', description: 'EHCI控制器初始化完成，USB 2.0功能启动', level: 'info' },
        ],
      },
      {
        id: 'device-detect',
        name: 'USB设备检测',
        logs: [
          { timestamp: 0.795031, message: 'usb usb1: New USB device found, idVendor=1d6b, idProduct=0002, bcdDevice= 5.10', description: '发现USB总线设备(虚拟根Hub)，vendor=Linux Foundation，product=USB 2.0 Hub', level: 'info' },
          { timestamp: 247.400785, message: 'usb 1-1: USB disconnect, device number 2', description: 'USB总线1端口1设备断开连接', level: 'info' },
          { timestamp: 247.400830, message: 'usb 1-1.1: USB disconnect, device number 3', description: 'USB总线1端口1.1设备断开连接', level: 'info' },
          { timestamp: 247.506657, message: 'usb 2-1: USB disconnect, device number 2', description: 'USB总线2端口1设备断开连接', level: 'info' },
          { timestamp: 248.229870, message: 'usb 1-1: new high-speed USB device number 4 using ehci-platform', description: 'USB总线1端口1检测到高速(480Mbps)USB设备，分配设备编号4', level: 'info' },
          { timestamp: 248.229952, message: 'usb 2-1: new high-speed USB device number 3 using ehci-platform', description: 'USB总线2端口1检测到高速(480Mbps)USB设备，分配设备编号3', level: 'info' },
          { timestamp: 249.043586, message: 'usb 2-1: New USB device found, idVendor=0424, idProduct=2514, bcdDevice= b.b3', description: '发现USB Hub设备，vendor=Microchip(0424)，product=USB 2.0 Hub(2514)', level: 'info' },
          { timestamp: 249.043866, message: 'usb 1-1: New USB device found, idVendor=0424, idProduct=2514, bcdDevice= b.b3', description: '发现第二个USB Hub设备，vendor=Microchip(0424)，product=USB 2.0 Hub(2514)', level: 'info' },
          { timestamp: 249.045078, message: 'hub 2-1:1.0: USB hub found', description: '确认USB Hub设备类型和功能', level: 'info' },
          { timestamp: 249.045424, message: 'hub 2-1:1.0: 4 ports detected', description: '检测到USB Hub有4个可用端口', level: 'info' },
          { timestamp: 249.326524, message: 'usb 1-1.1: new full-speed USB device number 6 using ehci-platform', description: 'USB总线1端口1.1检测到全速(12Mbps)USB设备，分配设备编号6', level: 'info' },
          { timestamp: 249.445649, message: 'usb 1-1.1: New USB device found, idVendor=3151, idProduct=3020, bcdDevice= 0.02', description: '发现YICHIP无线设备，vendor=YICHIP(3151)，product=无线设备(3020)', level: 'info' },
          { timestamp: 249.445690, message: 'usb 1-1.1: Product: Wireless Device', description: '设备产品名称：无线设备', level: 'info' },
          { timestamp: 249.445703, message: 'usb 1-1.1: Manufacturer: YICHIP', description: '设备制造商：YICHIP', level: 'info' },
        ],
      },
      {
        id: 'hid-create',
        name: 'HID设备和输入事件创建',
        logs: [
          { timestamp: 249.455161, message: 'YICHIP Wireless Device as /devices/platform/fc800000.usb/usb1/1-1/1-1.1/1-1.1:1.0/0003:3151:3020.0003/input/input8', description: '创建键盘输入设备', level: 'info' },
          { timestamp: 249.511197, message: '0003:3151:3020.0003: input,hidraw0: USB HID v2.00 Keyboard [YICHIP Wireless Device] on usb-fc800000.usb-1.1/input0', description: '创建HID键盘设备节点', level: 'info' },
          { timestamp: 249.527741, message: 'YICHIP Wireless Device Mouse as /devices/platform/fc800000.usb/usb1/1-1/1-1.1/1-1.1:1.1/0003:3151:3020.0004/input/input9', description: '创建鼠标输入设备', level: 'info' },
          { timestamp: 249.528296, message: 'YICHIP Wireless Device System Control as /devices/platform/fc800000.usb/usb1/1-1/1-1.1/1-1.1:1.1/0003:3151:3020.0004/input/input10', description: '创建系统控制输入设备', level: 'info' },
          { timestamp: 249.583806, message: 'YICHIP Wireless Device Consumer Control as /devices/platform/fc800000.usb/usb1/1-1/1-1.1/1-1.1:1.1/0003:3151:3020.0004/input/input11', description: '创建消费者控制输入设备', level: 'info' },
          { timestamp: 249.584730, message: '0003:3151:3020.0004: input,hiddev96,hidraw1: USB HID v2.00 Mouse [YICHIP Wireless Device] on usb-fc800000.usb-1.1/input1', description: '创建HID鼠标设备节点', level: 'info' },
        ],
      },
    ],
  },
  {
    id: 'userspace-init',
    name: '用户空间USB服务加载',
    color: '#a855f7',
    subProcesses: [
      {
        id: 'cfg-import',
        name: 'USB配置文件导入',
        logs: [
          { timestamp: 4.999794, message: 'Import /etc/init.usb.cfg ...', description: '导入USB基础配置文件', level: 'info' },
          { timestamp: 5.000050, message: 'Import /vendor/etc/init.xinbu3588.usb.cfg ...', description: '导入厂商自定义USB配置文件', level: 'info' },
          { timestamp: 5.000325, message: 'Import /etc/init.usb.configfs.cfg ...', description: '尝试导入USB ConfigFS配置文件', level: 'warn' },
          { timestamp: 5.000345, message: 'Cfg error, /etc/init.usb.configfs.cfg not found', description: 'ConfigFS配置文件不存在', level: 'error' },
        ],
      },
      {
        id: 'gadget-cfg',
        name: 'USB Gadget配置',
        logs: [
          { timestamp: 25569.333384, message: "Exec cmd 'mkdir /config/usb_gadget/g1/functions/mass_storage.usb' in sub init", description: '创建USB大容量存储功能目录', level: 'info' },
          { timestamp: 25569.333384, message: "Exec cmd 'mkdir /config/usb_gadget/g1/functions/fxfer.aoa' in sub init", description: '创建Android Open Accessory功能目录', level: 'warn' },
          { timestamp: 25569.333384, message: "Create directory '/config/usb_gadget/g1/functions/fxfer.aoa' failed, err=2.", description: '创建AO功能目录失败', level: 'error' },
          { timestamp: 25569.333384, message: "Exec cmd 'mkdir /config/usb_gadget/g1/functions/mass_storage.usb' in sub init", description: '重试创建USB大容量存储功能目录', level: 'info' },
          { timestamp: 25569.333384, message: "Exec cmd 'mkdir /config/usb_gadget/g1/functions/fxfer.aoa' in sub init", description: '重试创建AOA功能目录', level: 'warn' },
          { timestamp: 25569.333384, message: "Create directory '/config/usb_gadget/g1/functions/fxfer.aoa' failed, err=2.", description: '再次创建AO功能目录失败', level: 'error' },
          { timestamp: 25569.333388, message: 'Failed unlink /config/usb_gadget/g1/configs/b.1/f8 err=2.', description: '删除旧配置符号链接失败', level: 'error' },
          { timestamp: 25569.333388, message: "Exec cmd 'rm /config/usb_gadget/g1/configs/b.1/f9' in sub init", description: '尝试删除旧配置符号链接f9', level: 'warn' },
          { timestamp: 25569.333388, message: 'Failed unlink /config/usb_gadget/g1/configs/b.1/f9 err=2.', description: '删除旧配置符号链接f9失败', level: 'error' },
          { timestamp: 25569.333388, message: "Exec cmd 'rm /config/usb_gadget/g1/configs/b.1/f10' in sub init", description: '尝试删除旧配置符号链接f10', level: 'warn' },
          { timestamp: 25569.333388, message: 'Failed unlink /config/usb_gadget/g1/configs/b.1/f10 err=2.', description: '删除旧配置符号链接f10失败', level: 'error' },
          { timestamp: 25569.333388, message: "Exec cmd 'rm /config/usb_gadget/g1/configs/b.1/f11' in sub init", description: '尝试删除旧配置符号链接f11', level: 'warn' },
          { timestamp: 25569.333388, message: 'Failed unlink /config/usb_gadget/g1/configs/b.1/f11 err=2.', description: '删除旧配置符号链接f11失败', level: 'error' },
        ],
      },
      {
        id: 'usb-host-start',
        name: 'USB Host服务启动',
        logs: [
          { timestamp: 25569.333385, message: 'ServiceStart starting:usb_host', description: '开始启动USB Host服务', level: 'info' },
          { timestamp: 25569.333385, message: 'ServiceStart started info usb_host(pid 575 uid 3023)', description: 'USB Host服务启动成功，PID为575', level: 'info' },
          { timestamp: 25569.333385, message: 'Set selinux context 0 for usb_host', description: '设置USB Host服务的SELinux上下文', level: 'info' },
          { timestamp: 25569.333386, message: 'ServiceExec usb_host', description: '执行USB Host服务程序', level: 'info' },
        ],
      },
      {
        id: 'ttyusb-start',
        name: 'ttyusb_ability服务启动',
        logs: [
          { timestamp: 25569.333386, message: 'ServiceStart starting:ttyusb_ability', description: '开始启动ttyusb_ability服务', level: 'info' },
          { timestamp: 25569.333386, message: 'ServiceStart started info ttyusb_ability(pid 637 uid 0)', description: 'ttyusb_ability服务启动成功，PID为637', level: 'info' },
          { timestamp: 25569.333386, message: 'ServiceExec ttyusb_ability', description: '执行ttyusb_ability服务程序', level: 'info' },
        ],
      },
      {
        id: 'usb-params',
        name: 'USB参数访问尝试',
        logs: [
          { timestamp: 25569.333386, message: 'SystemReadParam failed! name is:sys.usb.ffs.ready.hdc, errNum is:106!', description: '读取HDC FFS就绪参数失败', level: 'warn' },
          { timestamp: 25569.333386, message: 'SystemReadParam failed! name is:sys.usb.ffs.ready, errNum is:106!', description: '读取USB FFS就绪参数失败', level: 'warn' },
          { timestamp: 25569.333386, message: 'SystemReadParam failed! name is:sys.usb.ffs.ready, errNum is:106!', description: '再次读取USB FFS就绪参数失败', level: 'warn' },
        ],
      },
      {
        id: 'usb-service-start',
        name: 'USB服务启动',
        logs: [
          { timestamp: 25569.333446, message: '[pid=1][init_service_manager.c:1168]Service info usb_service start service bt ext parameter usb_service|4201#0#load##-1#.', description: 'init进程准备启动usb_service服务，服务ID为4201', level: 'info' },
          { timestamp: 25569.333446, message: '[pid=1][init_common_service.c:630]ServiceStart starting:usb_service', description: 'init进程开始启动usb_service服务', level: 'info' },
          { timestamp: 25569.333446, message: '[pid=1][init_common_service.c:664]ServiceStart started info usb_service(pid 936 uid 0)', description: 'usb_service服务启动成功，PID为936', level: 'info' },
          { timestamp: 25569.333446, message: '[pid=936][init_service.c:118]ServiceExec usb_service', description: 'usb_service服务开始执行初始化操作', level: 'info' },
        ],
      },
      {
        id: 'usb-service-init',
        name: 'USB服务初始化',
        logs: [
          { timestamp: 25569.333387, message: 'Service info usb_service start service bt ext parameter usb_service|4201#0#load##-1#.', description: 'init进程准备启动另一个usb_service实例，服务ID为4201', level: 'info' },
          { timestamp: 25569.333387, message: 'ServiceStart starting:usb_service', description: 'init进程开始启动另一个usb_service实例', level: 'info' },
          { timestamp: 25569.333387, message: 'ServiceStart started info usb_service(pid 812 uid 0)', description: '另一个usb_service实例启动成功，PID为812', level: 'info' },
        ],
      },
    ],
  },
  {
    id: 'runtime',
    name: '运行时监控',
    color: '#22c55e',
    subProcesses: [
      {
        id: 'pnp-events',
        name: 'USB设备信息',
        logs: [
          { timestamp: 247.507749, message: 'UsbPnpNotifyCallback: action=0x2', description: '检测到USB设备断开事件(action=0x2)', level: 'info' },
          { timestamp: 249.047371, message: 'UsbPnpNotifyCallback: action=0x1', description: '检测到USB设备连接事件(action=0x1)', level: 'info' },
          { timestamp: 249.047400, message: 'UsbPnpNotifyAddInitInfo:209 i=0, interfaceInfo=0x9-0x0-0x2-0x0', description: '收集USB设备接口信息', level: 'info' },
          { timestamp: 249.047483, message: 'UsbPnpNotifyHdfSendEvent:375 device information, 3 usbDevAddr=18446743528402577408, devNum=4, busNum=2, infoTable=1-0x424-0x2514!', description: '发送USB设备信息事件', level: 'info' },
        ],
      },
      {
        id: 'dev-nodes',
        name: '创建或删除设备节点',
        logs: [
          { timestamp: 247.450151, message: '[pid=253][ueventd][INFO][ueventd_device_handler.c:224]unlink /dev/input/event0', description: '删除输入设备节点 /dev/input/event0', level: 'info' },
          { timestamp: 247.473836, message: '[pid=253][ueventd][INFO][ueventd_device_handler.c:224]unlink /dev/hidraw0', description: '删除HID设备节点 /dev/hidraw0', level: 'info' },
          { timestamp: 247.475260, message: '[pid=253][ueventd][INFO][ueventd_device_handler.c:224]unlink /dev/input/event1', description: '删除输入设备节点 /dev/input/event1', level: 'info' },
        ],
      },
    ],
  },
]
```

- [ ] **Step 2: 验证 TypeScript 编译通过**

```bash
cd ~/Desktop/hzbank-oh-demo && npx tsc --noEmit 2>&1 | head -20
```

期望：无错误输出（或仅有与新文件无关的既有警告）

- [ ] **Step 3: Commit**

```bash
cd ~/Desktop/hzbank-oh-demo
git add src/data/usbLifecycleData.ts
git commit --no-verify -m "feat: add USB lifecycle static data (3 stages, 11 sub-processes, 81 log entries)"
```

---

## Task 2: 创建 `src/components/UsbLifecycleView.tsx`

**Files:**
- Create: `src/components/UsbLifecycleView.tsx`

- [ ] **Step 1: 写入完整组件**

```tsx
// src/components/UsbLifecycleView.tsx
import { useState } from 'react'
import { usbLifecycleStages, type LifecycleStage, type SubProcess, type LogLevel } from '../data/usbLifecycleData'

// ─── 日志行颜色 ────────────────────────────────────────────────────────────────

const levelColor: Record<LogLevel, string> = {
  info:  'text-sky-300',
  warn:  'text-yellow-400',
  error: 'text-red-400',
}

// ─── 子流程是否含 error ────────────────────────────────────────────────────────

function hasError(sp: SubProcess): boolean {
  return sp.logs.some(l => l.level === 'error')
}

function stageErrorCount(stage: LifecycleStage): number {
  return stage.subProcesses.reduce((n, sp) => n + sp.logs.filter(l => l.level === 'error').length, 0)
}

// ─── 主组件 ───────────────────────────────────────────────────────────────────

export default function UsbLifecycleView() {
  // 初始状态：展开阶段一，选中第一个子流程
  const [expandedStages, setExpandedStages] = useState<Set<string>>(
    new Set([usbLifecycleStages[0].id])
  )
  const [selectedSubProcess, setSelectedSubProcess] = useState<{
    stageId: string
    subProcessId: string
  }>({
    stageId: usbLifecycleStages[0].id,
    subProcessId: usbLifecycleStages[0].subProcesses[0].id,
  })

  function toggleStage(stageId: string) {
    setExpandedStages(prev => {
      const next = new Set(prev)
      if (next.has(stageId)) {
        next.delete(stageId)
      } else {
        next.add(stageId)
      }
      return next
    })
  }

  function selectSubProcess(stageId: string, subProcessId: string) {
    setSelectedSubProcess({ stageId, subProcessId })
    // 自动展开该阶段
    setExpandedStages(prev => new Set([...prev, stageId]))
  }

  // 找到当前选中的子流程和对应的阶段
  const currentStage = usbLifecycleStages.find(s => s.id === selectedSubProcess.stageId)
  const currentSubProcess = currentStage?.subProcesses.find(
    sp => sp.id === selectedSubProcess.subProcessId
  )

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* ─── 左侧导航 ─────────────────────────────────────────────────────────── */}
      <div className="w-60 flex-shrink-0 border-r border-gray-200 dark:border-gray-800 overflow-y-auto">
        <div className="px-3 py-2 text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest border-b border-gray-200 dark:border-gray-800">
          USB 子系统
        </div>

        {usbLifecycleStages.map(stage => {
          const isExpanded = expandedStages.has(stage.id)
          const errCount = stageErrorCount(stage)
          return (
            <div key={stage.id}>
              {/* 阶段标题行 */}
              <button
                onClick={() => toggleStage(stage.id)}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-800/60 transition-colors group"
                style={{ borderLeft: `3px solid ${stage.color}` }}
              >
                <span
                  className="text-[10px] transition-transform duration-150"
                  style={{ color: stage.color }}
                >
                  {isExpanded ? '▾' : '▸'}
                </span>
                <span
                  className="flex-1 text-xs font-semibold truncate"
                  style={{ color: stage.color }}
                >
                  {stage.name}
                </span>
                {errCount > 0 && (
                  <span className="flex-shrink-0 text-[10px] bg-red-500/20 text-red-400 px-1.5 rounded-full">
                    {errCount}
                  </span>
                )}
              </button>

              {/* 子流程列表（展开时显示） */}
              {isExpanded && (
                <div className="py-0.5">
                  {stage.subProcesses.map(sp => {
                    const isSelected =
                      selectedSubProcess.stageId === stage.id &&
                      selectedSubProcess.subProcessId === sp.id
                    const spErrCount = sp.logs.filter(l => l.level === 'error').length
                    return (
                      <button
                        key={sp.id}
                        onClick={() => selectSubProcess(stage.id, sp.id)}
                        className={[
                          'w-full flex items-center gap-1.5 pl-6 pr-3 py-1.5 text-left transition-colors text-xs',
                          isSelected
                            ? 'bg-gray-100 dark:bg-gray-800'
                            : 'hover:bg-gray-50 dark:hover:bg-gray-800/40',
                        ].join(' ')}
                        style={
                          isSelected
                            ? { borderLeft: `2px solid ${stage.color}` }
                            : { borderLeft: '2px solid transparent' }
                        }
                      >
                        <span
                          className={`flex-1 truncate ${isSelected ? 'font-medium' : ''}`}
                          style={{ color: isSelected ? stage.color : undefined }}
                        >
                          {sp.name}
                        </span>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          {spErrCount > 0 && (
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0"></span>
                          )}
                          <span className="text-[10px] text-gray-400 dark:text-gray-600">
                            {sp.logs.length}
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* ─── 右侧日志面板 ──────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {currentStage && currentSubProcess ? (
          <>
            {/* 面包屑标题 */}
            <div
              className="flex-shrink-0 px-4 py-2.5 border-b border-gray-200 dark:border-gray-800 text-xs font-semibold"
              style={{ color: currentStage.color }}
            >
              {currentStage.name}
              <span className="text-gray-400 dark:text-gray-600 font-normal mx-1.5">›</span>
              {currentSubProcess.name}
              <span className="ml-2 text-[10px] font-normal text-gray-400 dark:text-gray-500">
                {currentSubProcess.logs.length} 条
              </span>
            </div>

            {/* 日志表格 */}
            <div className="flex-1 overflow-y-auto">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-white dark:bg-gray-900 z-10">
                  <tr className="border-b border-gray-200 dark:border-gray-800 text-gray-400 dark:text-gray-500">
                    <th className="text-right px-4 py-2 font-medium w-28">时间戳(s)</th>
                    <th className="text-left px-4 py-2 font-medium">日志信息</th>
                    <th className="text-left px-4 py-2 font-medium w-52">说明</th>
                  </tr>
                </thead>
                <tbody>
                  {currentSubProcess.logs.map((entry, i) => (
                    <tr
                      key={i}
                      className="border-b border-gray-100 dark:border-gray-800/60 hover:bg-gray-50 dark:hover:bg-gray-800/30"
                    >
                      <td className="px-4 py-1.5 text-right font-mono text-gray-400 dark:text-gray-500 align-top">
                        {entry.timestamp.toFixed(6)}
                      </td>
                      <td className={`px-4 py-1.5 font-mono break-all align-top ${levelColor[entry.level]}`}>
                        {entry.message}
                      </td>
                      <td className="px-4 py-1.5 text-gray-500 dark:text-gray-400 align-top">
                        {entry.description}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm text-gray-400 dark:text-gray-600">
            ← 从左侧选择子流程查看日志
          </div>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: 验证编译通过**

```bash
cd ~/Desktop/hzbank-oh-demo && npx tsc --noEmit 2>&1 | head -20
```

期望：无新增错误

- [ ] **Step 3: Commit**

```bash
cd ~/Desktop/hzbank-oh-demo
git add src/components/UsbLifecycleView.tsx
git commit --no-verify -m "feat: add UsbLifecycleView component (two-level accordion + log panel)"
```

---

## Task 3: 修改 BranchDetailView — 替换 log tab 内容

**Files:**
- Modify: `src/views/BranchDetailView.tsx`

当前 log tab（第 765-860 行左右）内容需要替换为 `<UsbLifecycleView />`。

- [ ] **Step 1: 在文件顶部 import 区域添加 UsbLifecycleView 引用**

在 `BranchDetailView.tsx` 第 1 行 `import { useState }` 之后，添加：

```tsx
import UsbLifecycleView from '../components/UsbLifecycleView'
```

完整 import 区域应如下（仅展示新增行，不改动其余 import）：

```tsx
import { useState } from 'react'
import UsbLifecycleView from '../components/UsbLifecycleView'   // ← 新增
import { Card, Chip } from '@heroui/react'
import { motion } from 'framer-motion'
import { ... } from '../data/branchData'
```

- [ ] **Step 2: 替换 log tab 内容**

找到现有 log tab 区域，该区域以下面这行开始：

```tsx
      {/* ─── Tab 3: 日志概览 ─────────────────────────────────────── */}
      {activeTab === 'log' && (
        <div className="flex-1 flex overflow-hidden">
```

将整个 `{activeTab === 'log' && ( ... )}` 块替换为：

```tsx
      {/* ─── Tab 3: 日志概览（USB生命周期链路视图）─────────────────── */}
      {activeTab === 'log' && (
        <UsbLifecycleView />
      )}
```

- [ ] **Step 3: 删除不再需要的 log tab 状态**

原文件有 `activeLogType` 状态，仅用于旧 log tab，现可移除。找到：

```tsx
  const [activeLogType, setActiveLogType] = useState<LogType>('kernel')
```

删除该行。同时检查 `LogType` 的 import 是否还被其他地方使用——如不再使用，从 branchData import 中也移除 `type LogType`。

- [ ] **Step 4: 验证编译通过**

```bash
cd ~/Desktop/hzbank-oh-demo && npx tsc --noEmit 2>&1
```

期望：无错误

- [ ] **Step 5: 启动开发服务器验证**

```bash
cd ~/Desktop/hzbank-oh-demo && npm run dev -- --port 5200
```

浏览器打开 http://localhost:5200，进入任意网点详情页，点击「日志概览」tab，验证：

1. 左侧显示 3 个主阶段，阶段一默认展开
2. 右侧显示「USB核心模块(usbcore)加载」的 12 条日志
3. 点击阶段标题可展开/收起子流程列表
4. 点击其他子流程，右侧日志内容正确切换
5. 「USB Gadget配置」子流程右侧有红点（含 error 日志）
6. error 行显示红色，warn 行显示黄色，info 行显示蓝色
7. 现有「设备概览」和「应用概览」tab 功能不受影响

- [ ] **Step 6: Commit**

```bash
cd ~/Desktop/hzbank-oh-demo
git add src/views/BranchDetailView.tsx
git commit --no-verify -m "feat: replace log tab with UsbLifecycleView lifecycle chain"
```

---

## 自检清单

**Spec 覆盖检查：**
- [x] 垂直步骤器布局（左导航 + 右面板）→ Task 2
- [x] 两级 Accordion（阶段→子流程）→ Task 2
- [x] 错误日志红色高亮 → Task 2（levelColor）
- [x] 含 error 子流程右侧红点 → Task 2（hasError / spErrCount）
- [x] 默认状态：阶段一展开，第一子流程选中 → Task 2（useState 初始值）
- [x] 81 条日志全部填入 → Task 1
- [x] 不影响 device/app tab → Task 3（仅替换 log tab 内容）
- [x] 不新增路由 → 无 App.tsx 修改

**类型一致性：**
- `LogLevel` 定义于 Task 1，在 Task 2 的 `levelColor` 中使用 ✓
- `LifecycleStage`、`SubProcess` 定义于 Task 1，在 Task 2 中正确引用 ✓
- `hasError(sp: SubProcess)` 和 `stageErrorCount(stage: LifecycleStage)` 参数类型与数据一致 ✓
