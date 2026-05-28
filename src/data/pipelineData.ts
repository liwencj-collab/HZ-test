// Mock data for the full data pipeline chain
// Architecture reference: §3.2 + §3.3 of 杭州银行OpenHarmony设备统一监控方案设计.md

export interface PipelineNode {
  id: string
  name: string
  nameEn: string
  layer: 'device' | 'collection' | 'transport' | 'process' | 'storage' | 'application'
  status: 'healthy' | 'degraded' | 'error'
  metrics: {
    label: string
    value: string
    unit?: string
    warn?: boolean
  }[]
  description: string
}

export interface PipelineEdge {
  from: string
  to: string
  throughput: string
  protocol: string
  latencyMs: number
  status: 'healthy' | 'degraded' | 'error'
}

export const pipelineNodes: PipelineNode[] = [
  // ① 设备层
  {
    id: 'oh-device',
    name: 'OpenHarmony 终端',
    nameEn: 'OH Terminal',
    layer: 'device',
    status: 'healthy',
    description:
      '杭州银行部署的 OpenHarmony 设备，涵盖柜面终端、自助设备、外勤平板及展业平板四类。设备内置 Tingyun Device Agent，负责采集系统性能、外设状态、帧率及业务埋点数据。',
    metrics: [
      { label: '受管设备', value: '156', unit: '台' },
      { label: '在线设备', value: '154', unit: '台' },
      { label: '设备类型', value: '4', unit: '类' },
      { label: '固件版本', value: 'OH 5.0' },
    ],
  },

  // ② 采集层
  {
    id: 'agent-sdk',
    name: 'Agent + RUM SDK',
    nameEn: 'Tingyun Agent & RUM',
    layer: 'collection',
    status: 'healthy',
    description:
      '双层采集体系：Tingyun Device Agent 负责系统级指标（CPU、内存、I/O、外设健康），RUM SDK 负责业务层埋点（页面加载、用户操作、JS 异常）。两者通过 IPC 机制协同，共享缓冲区后统一上报，避免重复建连。',
    metrics: [
      { label: '在线 Agent', value: '154', unit: '台' },
      { label: '采集周期', value: '30', unit: 's' },
      { label: 'SDK 版本', value: 'v3.2.1' },
      { label: '采集成功率', value: '99.98', unit: '%' },
    ],
  },

  // ③ 传输层 — 本地缓冲
  {
    id: 'local-buf',
    name: '本地缓冲',
    nameEn: 'Local Buffer',
    layer: 'transport',
    status: 'healthy',
    description:
      '设备本地磁盘缓冲区，实现断点续传保障。网络中断时数据落盘（最大保留 72h），恢复连接后按序补传，确保零数据丢失。写入采用 WAL 机制，支持掉电后数据恢复。',
    metrics: [
      { label: '当前缓冲', value: '12.4', unit: 'MB' },
      { label: '最大容量', value: '512', unit: 'MB' },
      { label: '断点保留', value: '72', unit: 'h' },
      { label: '补传成功率', value: '100', unit: '%' },
    ],
  },

  // ③ 传输层 — 接入网关
  {
    id: 'platform-gw',
    name: '听云接入网关',
    nameEn: 'Platform Gateway',
    layer: 'transport',
    status: 'healthy',
    description:
      '听云私有化平台的统一接入层，强制 mTLS 双向认证，设备证书由私有 CA 签发。支持 gRPC 流式上报与 HTTP/2 批量推送，内置流量整形与反压机制，防止突发流量冲击后端。',
    metrics: [
      { label: '接入吞吐', value: '18,400', unit: 'msg/s' },
      { label: '认证延迟', value: '3.2', unit: 'ms' },
      { label: 'mTLS 证书', value: '有效' },
      { label: '反压丢包', value: '0', unit: 'msg' },
    ],
  },

  // ④ 处理层 — 流式处理
  {
    id: 'stream',
    name: '流式处理与聚合',
    nameEn: 'Stream Processing',
    layer: 'process',
    status: 'degraded',
    description:
      '听云平台内置流处理引擎，执行指标聚合（分钟/小时粒度）、健康分计算、异常检测及数据清洗。当前 1 个处理节点内存使用率偏高（81%），写入延迟略有上升，已触发自动扩容。',
    metrics: [
      { label: '处理速率', value: '16,200', unit: 'msg/s' },
      { label: '处理延迟', value: '156', unit: 'ms', warn: true },
      { label: '处理节点', value: '3', unit: '个' },
      { label: '节点内存', value: '81', unit: '%', warn: true },
    ],
  },

  // ④ 处理层 — 告警引擎
  {
    id: 'alert-engine',
    name: '告警引擎',
    nameEn: 'Alert Engine',
    layer: 'process',
    status: 'healthy',
    description:
      '基于规则中心的告警处理模块，与流处理并行消费事件流。支持阈值告警、智能基线、聚合静默与告警升级策略。通过企业微信/短信/邮件三通道推送，并以 REST/Syslog 写入 SOC 和 ITSM 工单系统实现闭环。',
    metrics: [
      { label: '今日触发', value: '8', unit: '条' },
      { label: '规则评估', value: '240', unit: '次/s' },
      { label: '推送延迟', value: '3.2', unit: 's' },
      { label: 'ITSM 工单', value: '5', unit: '条' },
    ],
  },

  // ⑤ 存储层
  {
    id: 'storage',
    name: '时序 / 日志存储',
    nameEn: 'Storage (TSDB + Log)',
    layer: 'storage',
    status: 'healthy',
    description:
      '三库融合存储：TDengine 时序库存储设备性能指标（热数据 90 天/冷归档 3 年），Elasticsearch 存储结构化日志与告警事件（全文检索），PostgreSQL 存储 CMDB 元数据、规则配置与设备拓扑关系。',
    metrics: [
      { label: '写入速率', value: '15,800', unit: 'pts/s' },
      { label: '查询 P99', value: '48', unit: 'ms' },
      { label: '磁盘使用', value: '2.4', unit: 'TB' },
      { label: '时序压缩比', value: '12:1' },
    ],
  },

  // ⑥ 应用层 — 运维大屏
  {
    id: 'ops-console',
    name: '运维大屏 / 告警中心',
    nameEn: 'Ops Console',
    layer: 'application',
    status: 'healthy',
    description:
      '听云平台统一运维控制台，提供设备全景地图、分支健康看板、指标趋势图、告警列表与处置工作台。支持 WebSocket 实时推送，告警事件 < 10s 到屏。同时向 SOC 系统提供 REST API 供联动查询。',
    metrics: [
      { label: 'WebSocket 连接', value: '12' },
      { label: '响应 P95', value: '28', unit: 'ms' },
      { label: '告警到屏', value: '8.3', unit: 's' },
      { label: '错误率', value: '0.02', unit: '%' },
    ],
  },

  // ⑥ 应用层 — SOC/工单
  {
    id: 'soc',
    name: 'SOC / 工单系统',
    nameEn: 'SOC & ITSM',
    layer: 'application',
    status: 'healthy',
    description:
      '杭州银行 SOC 安全运营中心与 ITSM 工单系统。告警引擎通过 REST/Syslog 自动创建工单，处置结果回写听云平台实现闭环。支持与运维大屏双向同步告警状态，消除信息孤岛。',
    metrics: [
      { label: '今日工单', value: '5', unit: '条' },
      { label: '平均处置', value: '18', unit: 'min' },
      { label: '闭环率', value: '100', unit: '%' },
      { label: '接口延迟', value: '200', unit: 'ms' },
    ],
  },
]

export const pipelineEdges: PipelineEdge[] = [
  // 设备层 → 采集层
  { from: 'oh-device', to: 'agent-sdk', throughput: '154 设备', protocol: 'IPC/系统调用', latencyMs: 2, status: 'healthy' },
  // 采集层 → 传输层（本地缓冲）
  { from: 'agent-sdk', to: 'local-buf', throughput: '18.4k msg/s', protocol: '本地落盘', latencyMs: 1, status: 'healthy' },
  // 传输层内（本地缓冲 → 接入网关）
  { from: 'local-buf', to: 'platform-gw', throughput: '18.4k msg/s', protocol: 'gRPC/mTLS', latencyMs: 20, status: 'healthy' },
  // 传输层 → 处理层（流式处理）
  { from: 'platform-gw', to: 'stream', throughput: '16.2k msg/s', protocol: '内部 RPC', latencyMs: 5, status: 'healthy' },
  // 处理层内（流式处理 → 告警引擎，并行分叉）
  { from: 'stream', to: 'alert-engine', throughput: '240 eval/s', protocol: '内部事件流', latencyMs: 5, status: 'healthy' },
  // 处理层 → 存储层
  { from: 'stream', to: 'storage', throughput: '15.8k pts/s', protocol: 'HTTP/2', latencyMs: 156, status: 'degraded' },
  // 存储层 → 应用层（运维大屏）
  { from: 'storage', to: 'ops-console', throughput: '380 QPS', protocol: 'REST/WS', latencyMs: 28, status: 'healthy' },
  // 处理层 → 应用层（告警引擎 → 运维大屏，WebSocket 实时推送）
  { from: 'alert-engine', to: 'ops-console', throughput: '告警事件', protocol: 'WebSocket', latencyMs: 8, status: 'healthy' },
  // 处理层 → 应用层（告警引擎 → SOC/工单）
  { from: 'alert-engine', to: 'soc', throughput: '5 工单/d', protocol: 'REST/Syslog', latencyMs: 500, status: 'healthy' },
  // 应用层内（运维大屏 → SOC/工单，闭环回写）
  { from: 'ops-console', to: 'soc', throughput: '状态同步', protocol: 'REST API', latencyMs: 200, status: 'healthy' },
]

export const pipelineStats = {
  e2eLatencyMs: 212,      // 主路径: IPC(2) + 落盘(1) + gRPC(20) + 内部RPC(5) + 流处理(156) + REST/WS(28)
  dataLossRate: 0.00,
  uptimePct: 99.94,
  dailyDataPoints: 2_340_000,
}
