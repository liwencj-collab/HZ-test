// src/data/displayLogData.ts

export type DisplayLogLevel = 'info' | 'warn' | 'error'

export interface DisplayLogEntry {
  time: string
  level: DisplayLogLevel
  component: string
  message: string
  detail?: string
}

export interface DisplayLogSection {
  id: string
  name: string
  status: 'ok' | 'error' | 'warn'
  cmd: string
  logs: DisplayLogEntry[]
  summary: string
}

export interface DisplaySystem {
  id: string
  label: string
  sections: DisplayLogSection[]
}

export const displaySystems: DisplaySystem[] = [
  {
    id: 'display-main',
    label: '显示子系统',
    sections: [
      {
        id: 'vop2',
        name: 'VOP2 控制器',
        status: 'ok',
        cmd: 'dmesg | grep -E "rockchip-vop2"',
        summary: 'VOP2 已加入 IOMMU，plane 分配完成，成功绑定到 DRM',
        logs: [
          { time: '08:00:11.982', level: 'info', component: 'rockchip-vop2', message: 'Adding to iommu group 14', detail: 'fdd90000.vop' },
          { time: '08:00:11.983', level: 'info', component: 'rockchip-vop2', message: 'vp0 assign plane mask: 0x5, primary plane phy id: 2', detail: '[drm:vop2_bind]' },
          { time: '08:00:11.983', level: 'info', component: 'rockchip-vop2', message: 'vp1 assign plane mask: 0xa, primary plane phy id: 3', detail: '[drm:vop2_bind]' },
          { time: '08:00:11.983', level: 'info', component: 'rockchip-drm',  message: 'bound fdd90000.vop (ops 0xffffffc0112b1ef0)', detail: 'display-subsystem' },
        ],
      },
      {
        id: 'display-mode',
        name: '显示模式配置',
        status: 'ok',
        cmd: 'dmesg | grep -E "Update mode to"',
        summary: '分辨率 1920×1080，刷新率 60Hz，像素时钟 148.5MHz，标准 1080P',
        logs: [
          { time: '08:00:14.626', level: 'info', component: 'rockchip-vop2', message: 'Update mode to 1920x1080p60, type: 11 for vp0 dclk: 148500000', detail: 'fdd90000.vop' },
        ],
      },
      {
        id: 'hdmi',
        name: 'HDMI 子系统',
        status: 'ok',
        cmd: 'dmesg | grep -E "hdptx phy init success|hdptx phy pll locked|phy lane locked"',
        summary: 'HDMI PHY 初始化成功，PLL 锁定，lane 锁定，硬件链路完全正常',
        logs: [
          { time: '08:00:11.982', level: 'info', component: 'rockchip-hdptx-phy-hdmi', message: 'hdptx phy init success', detail: 'fed70000.hdmiphy' },
          { time: '08:00:11.982', level: 'info', component: 'rockchip-drm', message: 'bound fdea0000.hdmi (ops 0xffffffc011182960)', detail: 'display-subsystem' },
          { time: '08:00:14.626', level: 'info', component: 'rockchip-hdptx-phy-hdmi', message: 'hdptx phy pll locked!', detail: 'fed70000.hdmiphy' },
          { time: '08:00:14.626', level: 'info', component: 'rockchip-hdptx-phy-hdmi', message: 'hdptx phy lane locked!', detail: 'fed70000.hdmiphy' },
        ],
      },
      {
        id: 'drm',
        name: 'DRM 子系统',
        status: 'ok',
        cmd: 'dmesg | grep -E "rockchip-drm"',
        summary: 'DRM 初始化完成，framebuffer 设备 /dev/fb0 已创建，图形输出链路打通',
        logs: [
          { time: '08:00:11.982', level: 'info', component: 'rockchip-drm', message: 'bound fdd90000.vop (ops 0xffffffc0112b1ef0)', detail: 'display-subsystem' },
          { time: '08:00:11.983', level: 'info', component: 'rockchip-drm', message: 'bound fdea0000.hdmi (ops 0xffffffc011182960)', detail: 'display-subsystem' },
          { time: '08:00:11.983', level: 'info', component: 'rockchip-drm', message: '[drm] fb0: rockchipdrmfb frame buffer device', detail: 'display-subsystem' },
        ],
      },
      {
        id: 'gpu',
        name: 'GPU 子系统',
        status: 'ok',
        cmd: 'dmesg | grep -E "fb000000.gpu"',
        summary: 'Mali GPU 驱动加载成功，固件 0x1010000 已加载，保护内存模式不可用（可选功能）',
        logs: [
          { time: '08:00:11.983', level: 'info', component: 'mali', message: 'Kernel DDK version g10p0-01eac0', detail: 'fb000000.gpu' },
          { time: '08:00:11.983', level: 'info', component: 'mali', message: 'GPU identified as 0x7 arch 10.8.6 r0p0 status 0', detail: 'fb000000.gpu' },
          { time: '08:00:15.460', level: 'info', component: 'mali', message: 'Loading Mali firmware 0x1010000', detail: 'fb000000.gpu' },
          { time: '08:00:11.983', level: 'warn', component: 'mali', message: 'Protected memory allocator not available', detail: 'fb000000.gpu' },
          { time: '08:00:11.983', level: 'warn', component: 'mali', message: "Couldn't find power_model DT node matching 'arm,mali-simple-power-model'", detail: 'fb000000.gpu' },
        ],
      },
      {
        id: 'touch',
        name: '触摸子系统',
        status: 'ok',
        cmd: 'dmesg | grep -E "Touch_Screen"',
        summary: '触摸设备已成功注册到 Input 子系统，可正常接收触摸事件',
        logs: [
          { time: '08:00:11.982', level: 'info', component: 'input', message: 'eGalax_Touch_Screen as /devices/virtual/input/input0', detail: 'kernel' },
        ],
      },
    ],
  },
]
