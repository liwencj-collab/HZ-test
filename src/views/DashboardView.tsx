import { Card } from '@heroui/react/card'
import type { ReactNode } from 'react'
import {
  hardwareDetailMap,
  cpuTrendMap,
  memTrendMap,
} from '../data/branchData'
import {
  stats,
  dashboardKPIs,
  fleetCpuTrend,
  fleetMemTrend,
} from '../data/mockData'
import ChinaLatencyMap from '../components/ChinaLatencyMap'
import EChart from '../components/EChart'

type Tone = 'normal' | 'success' | 'warning' | 'danger'

const toneText: Record<Tone, string> = {
  normal: 'text-[#172634]',
  success: 'text-[#5ecb48]',
  warning: 'text-[#f5b832]',
  danger: 'text-[#ff4d57]',
}

const timeLabels = ['08-29', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00']

function SectionShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-md border border-[rgba(174,174,174,0.38)] bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
      <div className="flex items-center gap-2 border-b border-[rgba(174,174,174,0.32)] px-4 py-3">
        <span className="text-[#6f7782] text-xs">⌄</span>
        <h2 className="text-sm font-bold text-[#172634]">{title}</h2>
      </div>
      <div className="p-3">{children}</div>
    </section>
  )
}

function ModuleHeader({
  title,
  subtitle,
  color,
}: {
  title: string
  subtitle: string
  color: string
}) {
  return (
    <div className="mb-3 flex items-center justify-between rounded-md border border-[rgba(174,174,174,0.36)] bg-[#fbfcfe] px-3 py-2">
      <div className="flex items-center gap-2">
        <span className="h-6 w-1 rounded-full" style={{ backgroundColor: color }} />
        <div>
          <div className="text-sm font-bold text-[#172634]">{title}</div>
          <div className="text-[10px] text-[#6f7782]">{subtitle}</div>
        </div>
      </div>
      <span className="rounded-full border border-[rgba(174,174,174,0.42)] bg-white px-2.5 py-1 text-[10px] font-medium text-[#6f7782]">
        模块视图
      </span>
    </div>
  )
}

function MetricCard({
  title,
  value,
  unit,
  tone = 'normal',
  action,
}: {
  title: string
  value: string
  unit?: string
  tone?: Tone
  action?: boolean
}) {
  return (
    <Card className="min-h-[88px] rounded border border-[rgba(174,174,174,0.42)] bg-white shadow-none">
      <Card.Content className="p-0">
        <div className="flex h-9 items-center justify-between border-b border-[rgba(174,174,174,0.26)] px-3">
          <span className="text-[11px] font-semibold text-[#172634]">{title}</span>
          {action && (
            <span className="rounded border border-[rgba(174,174,174,0.44)] px-1.5 py-0.5 text-[10px] text-[#6f7782]">...</span>
          )}
        </div>
        <div className="flex h-[64px] items-center justify-center">
          <span className={`text-[34px] leading-none ${toneText[tone]}`}>{value}</span>
          {unit && <span className={`ml-1 text-lg leading-none ${tone === 'normal' ? 'text-[#172634]' : toneText[tone]}`}>{unit}</span>}
        </div>
      </Card.Content>
    </Card>
  )
}

function HealthRadar({ score }: { score: number }) {
  return (
    <Card className="h-full rounded border border-[rgba(174,174,174,0.42)] bg-white shadow-none">
      <Card.Content className="p-0">
        <div className="border-b border-[rgba(174,174,174,0.26)] px-3 py-3 text-[11px] font-semibold text-[#172634]">
          机器设备评分
        </div>
        <div className="flex h-[144px] items-center justify-center">
          <EChart
            className="h-[138px] w-full"
            option={{
              tooltip: { formatter: '设备评分<br/>{b}: {c}' },
              series: [
                {
                  type: 'gauge',
                  startAngle: 210,
                  endAngle: -30,
                  min: 0,
                  max: 100,
                  radius: '96%',
                  center: ['50%', '58%'],
                  progress: { show: true, width: 11, itemStyle: { color: '#00b578' } },
                  axisLine: { lineStyle: { width: 11, color: [[1, '#eef2f7']] } },
                  axisTick: { show: false },
                  splitLine: { show: false },
                  axisLabel: { show: false },
                  pointer: { show: false },
                  title: { offsetCenter: [0, '42%'], color: '#6f7782', fontSize: 11 },
                  detail: {
                    valueAnimation: true,
                    offsetCenter: [0, '8%'],
                    color: '#00b578',
                    fontSize: 28,
                    fontWeight: 700,
                    formatter: '{value}',
                  },
                  data: [{ value: score, name: '健康评分' }],
                },
              ],
            }}
          />
        </div>
      </Card.Content>
    </Card>
  )
}

function ChartCard({
  title,
  stat,
  children,
  wide,
}: {
  title: string
  stat?: string
  children: ReactNode
  wide?: boolean
}) {
  return (
    <Card className={`rounded border border-[rgba(174,174,174,0.42)] bg-white shadow-none ${wide ? 'col-span-2' : ''}`}>
      <Card.Content className="p-0">
        <div className="flex h-9 items-center justify-between border-b border-[rgba(174,174,174,0.26)] px-3">
          <span className="text-[11px] font-semibold text-[#172634]">{title}</span>
          {stat && <span className="text-[10px] font-medium text-[#6f7782]">{stat}</span>}
        </div>
        <div className="p-3">{children}</div>
      </Card.Content>
    </Card>
  )
}

function TinyLineChart({
  series,
  height = 140,
  yLabels,
}: {
  series: { label: string; color: string; data: number[]; fill?: boolean }[]
  height?: number
  yLabels?: string[]
}) {
  return (
    <EChart
      className={height >= 170 ? 'h-[194px] w-full' : 'h-[164px] w-full'}
      option={{
        color: series.map(item => item.color),
        tooltip: { trigger: 'axis' },
        legend: {
          bottom: 0,
          itemWidth: 8,
          itemHeight: 8,
          textStyle: { color: '#6f7782', fontSize: 10 },
        },
        grid: { top: 12, right: 12, bottom: 34, left: 40 },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: timeLabels,
          axisTick: { show: false },
          axisLine: { lineStyle: { color: '#d8e4f5' } },
          axisLabel: { color: '#6f7782', fontSize: 10 },
        },
        yAxis: {
          type: 'value',
          splitNumber: Math.max((yLabels?.length ?? 4) - 1, 3),
          axisLabel: yLabels
            ? {
                color: '#6f7782',
                fontSize: 10,
                formatter: (_value: number, index: number) => yLabels[index] ?? '',
              }
            : { color: '#6f7782', fontSize: 10 },
          splitLine: { lineStyle: { color: '#d8e4f5', type: 'dashed' } },
        },
        series: series.map(item => ({
          name: item.label,
          type: 'line',
          smooth: true,
          showSymbol: false,
          data: item.data,
          lineStyle: { width: 1.8 },
          areaStyle: item.fill ? { opacity: 0.18 } : undefined,
        })),
      }}
    />
  )
}

function BarLineChart({
  bars = [9, 8, 10, 7, 8, 11, 9, 8, 7, 9, 10, 8, 9, 7, 8, 10, 9, 8, 7, 9, 10, 8, 9, 7],
  line = [2, 2, 9, 3, 3, 10, 3, 3, 9, 2, 2, 10, 3, 2, 2, 2, 3, 2, 2, 3, 2, 2, 3, 2],
  barName = '请求量',
  lineName = '错误率',
}: {
  bars?: number[]
  line?: number[]
  barName?: string
  lineName?: string
}) {
  return (
    <EChart
      className="h-[150px] w-full"
      option={{
        color: ['#62d9b0', '#5b8ff9'],
        tooltip: { trigger: 'axis' },
        grid: { top: 14, right: 12, bottom: 24, left: 34 },
        xAxis: {
          type: 'category',
          data: bars.map((_, index) => (index === 0 ? '08-29' : index === bars.length - 1 ? '14:00' : '')),
          axisTick: { show: false },
          axisLine: { show: false },
          axisLabel: { color: '#6f7782', fontSize: 10 },
        },
        yAxis: {
          type: 'value',
          axisLabel: { show: false },
          splitLine: { lineStyle: { color: '#d8e4f5', type: 'dashed' } },
        },
        series: [
          { name: barName, type: 'bar', data: bars, barWidth: 12, itemStyle: { opacity: 0.78 } },
          { name: lineName, type: 'line', data: line, smooth: true, showSymbol: false, lineStyle: { width: 2 } },
        ],
      }}
    />
  )
}

function HorizontalBarChart({
  data,
}: {
  data: { label: string; value: number; color: string }[]
}) {
  return (
    <EChart
      className="h-[150px] w-full"
      option={{
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          formatter: (params: { name: string; value: number }[]) => {
            const item = params[0]
            return `${item.name}<br/>耗时：${item.value.toFixed(2)}s`
          },
        },
        grid: { top: 18, right: 48, bottom: 18, left: 86 },
        xAxis: {
          type: 'value',
          max: 1,
          axisLabel: { show: false },
          splitLine: { show: false },
        },
        yAxis: {
          type: 'category',
          data: data.map(item => item.label),
          axisTick: { show: false },
          axisLine: { show: false },
          axisLabel: { color: '#6f7782', fontSize: 11 },
        },
        series: [
          {
            type: 'bar',
            data: data.map(item => ({
              value: item.value,
              itemStyle: { color: item.color, borderRadius: 3 },
            })),
            barWidth: 24,
            label: {
              show: true,
              position: 'right',
              color: '#6f7782',
              fontSize: 11,
              formatter: ({ value }: { value: number }) => `${value.toFixed(2)}s`,
            },
            backgroundStyle: { color: '#edf0f5', borderRadius: 3 },
            showBackground: true,
          },
        ],
      }}
    />
  )
}

function DataTable({
  title,
  columns,
  rows,
}: {
  title: string
  columns: string[]
  rows: string[][]
}) {
  return (
    <Card className="rounded border border-[rgba(174,174,174,0.42)] bg-white shadow-none">
      <Card.Content className="p-0">
        <div className="border-b border-[rgba(174,174,174,0.26)] px-3 py-3 text-[11px] font-semibold text-[#172634]">{title}</div>
        <table className="w-full text-[11px]">
          <thead>
            <tr className="bg-[#fafafa] text-[#172634]">
              {columns.map(col => (
                <th key={col} className="border-b border-[rgba(174,174,174,0.24)] px-3 py-2 text-left font-semibold">
                  {col} <span className="text-[#a7b1be]">↕</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={row.join('-')} className={rowIndex % 2 === 1 ? 'bg-[#fcfcfd]' : ''}>
                {row.map((cell, cellIndex) => (
                  <td key={`${cell}-${cellIndex}`} className="border-b border-[rgba(174,174,174,0.18)] px-3 py-2 text-[#172634]">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Card.Content>
    </Card>
  )
}

function BusinessFlowMini() {
  const nodes = [
    { name: '身份获取', render: '155 ms', stay: '1.3 s', status: 'ok' },
    { name: '阅读协议', render: '98 ms', stay: '21.2 s', status: 'ok' },
    { name: '资料填写', render: '528 ms', stay: '69.2 s', status: 'warn' },
    { name: '信息确认', render: '828 ms', stay: '1.2 s', status: 'ok' },
    { name: '电子签名', render: '1228 ms', stay: '3.7 s', status: 'ok' },
  ]
  return (
    <div className="flex items-center gap-3 overflow-hidden py-2">
      {nodes.map((node, index) => (
        <div key={node.name} className="flex flex-1 items-center gap-3">
          <div className="min-w-[130px] flex-1 rounded-md bg-[#eef4ff] px-3 py-2">
            <div className="text-xs font-bold text-[#172634]">{node.name}</div>
            <div className="mt-1 flex gap-2 text-[10px] text-[#6f7782]">
              <span className="rounded border border-[#cbd5e1] px-1">渲染 {node.render}</span>
              <span className="rounded border border-[#cbd5e1] px-1">停留 {node.stay}</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-[10px] text-[#a7b1be]">
              <span>页面</span>
              <span className={node.status === 'warn' ? 'text-red-400' : 'text-emerald-500'}>{node.status === 'warn' ? '异常' : '正常'}</span>
            </div>
          </div>
          {index < nodes.length - 1 && (
            <div className="w-16 text-center text-[10px] text-[#6f7782]">
              <div className="mb-1">转化率</div>
              <div>{index === 0 ? '100%' : index === 1 ? '98%' : index === 2 ? '85%' : '78%'}</div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default function DashboardView() {
  const allCpuSns = Object.keys(cpuTrendMap)
  const avgCpu = Math.round(
    allCpuSns.reduce((sum, sn) => {
      const points = cpuTrendMap[sn] ?? []
      return sum + (points[points.length - 1] ?? 0)
    }, 0) / Math.max(allCpuSns.length, 1)
  )
  const avgMem = Math.round(
    Object.values(memTrendMap).reduce((sum, points) => sum + (points[points.length - 1] ?? 0), 0) /
      Math.max(Object.values(memTrendMap).length, 1)
  )
  const hardwareList = Object.values(hardwareDetailMap)
  const avgTemp = hardwareList.length
    ? (hardwareList.reduce((sum, item) => sum + item.cpuTempC, 0) / hardwareList.length).toFixed(2)
    : '0'
  const usbRows = Object.entries(hardwareDetailMap).flatMap(([sn, hw]) =>
    hw.usbDevices.slice(0, 2).map(usb => [sn, usb.deviceName, '480', usb.status === 'error' ? '0' : '1'])
  )
  const networkRows = Object.entries(hardwareDetailMap).slice(0, 3).map(([sn, hw]) => [
    sn,
    hw.ethLinkUp ? 'eth0' : '-',
    hw.ethLinkUp ? '1' : '0',
    hw.networkStatus === 'connected' ? '1' : '0',
  ])
  return (
    <div className="min-h-full space-y-4 bg-[#f2f3f6] p-3 text-[#172634]">
      <SectionShell title="数据概览">
        <div className="grid grid-cols-[1.35fr_1fr_1fr_1fr_1fr_1fr] gap-3">
          <div className="row-span-2">
            <HealthRadar score={82} />
          </div>
          <MetricCard title="启动次数" value="1,570" />
          <MetricCard title="应用启动耗时" value="776.64" unit="ms" tone="danger" />
          <MetricCard title="系统卡死" value="7.83" unit="%" tone="danger" />
          <MetricCard title="系统 CPU 使用率" value="0.09" />
          <MetricCard title="进程 CPU 使用率" value="0.04" unit="%" />
          <MetricCard title="在线设备数" value={`${stats.onlineDevices}`} />
          <MetricCard title="应用崩溃率" value="2.04" unit="%" tone="warning" />
          <MetricCard title="物理内存峰值（PSS）" value="105.59" unit="MiB" />
          <MetricCard title="系统可用内存" value="3.24" unit="GiB" action />
          <MetricCard title="FPS" value="49.3" unit="FPS" tone="danger" />
        </div>
      </SectionShell>

      <SectionShell title="监控概览">
        <div className="space-y-5">
          <div>
            <ModuleHeader title="硬件系统" subtitle="设备温度、屏幕显示、存储寿命和硬件状态集中展示" color="#5ecb48" />
            <div className="grid grid-cols-6 gap-3">
              <MetricCard title="CPU 温度" value={avgTemp} tone="success" />
              <MetricCard title="NPU 温度" value="42.5" tone="success" />
              <MetricCard title="GPU 温度" value="43" tone="success" />
              <div className="col-span-3">
                <DataTable
                  title="DRM 设备状态"
                  columns={['设备名称', 'DRM设备名称', '显示设备连接状态']}
                  rows={[['default', 'card0-HDMI-A-1', '1']]}
                />
              </div>
              <div className="col-span-3">
                <ChartCard title="传感器温度">
                  <TinyLineChart
                    height={170}
                    yLabels={['60', '50', '40', '35']}
                    series={[
                      { label: 'soc-thermal', color: '#5b8ff9', data: [42, 44, 43, 45, 42, 47, 43, 44] },
                      { label: 'npu-thermal', color: '#5ad8a6', data: [41, 43, 44, 42, 43, 45, 42, 43] },
                      { label: 'gpu-thermal', color: '#9254de', data: [43, 43, 50, 41, 44, 56, 43, 45] },
                      { label: 'bigcore1-thermal', color: '#1f9a9d', data: [39, 47, 41, 57, 40, 55, 42, 45] },
                      { label: 'littlecore-thermal', color: '#ff85c0', data: [42, 50, 36, 49, 35, 50, 36, 43] },
                    ]}
                  />
                </ChartCard>
              </div>
              <div className="col-span-3 space-y-3">
                <DataTable
                  title="存储与时钟状态"
                  columns={['设备名称', 'eMMC寿命', '读写错误', 'RTC偏差']}
                  rows={[
                    ['OH-XXZX-001', 'Level 3/10', '0', '0.1s'],
                    ['OH-HB-002', 'Level 5/10', '0', '0.3s'],
                    ['OH-HB-001', 'Level 4/10', '0', '0.2s'],
                  ]}
                />
              </div>
            </div>
          </div>

          <div>
            <ModuleHeader title="系统服务与启动链路" subtitle="系统服务、启动闭环、CPU、内存、卡顿和进程指标聚合" color="#5b8ff9" />
            <div className="grid grid-cols-3 gap-3">
              <DataTable
                title="系统服务"
                columns={['服务名称', '当前状态', '关联风险']}
                rows={[
                  ['foundation', '运行', '无'],
                  ['usb_service', '运行', '外设事件接入正常'],
                  ['hilogd', '重启中', '日志链路不稳定'],
                  ['softbus', '运行', '无'],
                ]}
              />
              <DataTable
                title="启动链路"
                columns={['阶段', '耗时', '状态']}
                rows={[
                  ['系统拉起', '1.8s', '正常'],
                  ['SA服务注册', '2.6s', '正常'],
                  ['设备外设枚举', '3.4s', '正常'],
                  ['业务应用首屏', '780ms', '关注'],
                ]}
              />
              <ChartCard title="CPU 使用率" stat={`平均值：${(avgCpu / 1000).toFixed(3)} 环比：45.76% ↗`}>
                <TinyLineChart
                  yLabels={['0.25', '0.15', '0.05', '0']}
                  series={[
                    { label: '系统CPU使用率', color: '#5b8ff9', data: fleetCpuTrend.map(v => v / 400), fill: true },
                    { label: 'CPU使用率', color: '#5ad8a6', data: fleetCpuTrend.map(v => v / 650), fill: true },
                  ]}
                />
              </ChartCard>
              <ChartCard title="系统内存" stat={`平均值：${avgMem * 52.7} MiB 环比：11.74% ↘`}>
                <TinyLineChart
                  yLabels={['10GiB', '6GiB', '3GiB', '0GiB']}
                  series={[
                    { label: '系统可用的内存', color: '#5b8ff9', data: fleetMemTrend.map(v => v / 10), fill: true },
                    { label: '系统空闲的内存', color: '#5ad8a6', data: fleetMemTrend.map(v => v / 18), fill: true },
                    { label: '系统总的内存', color: '#5d7092', data: fleetMemTrend.map((v, i) => v / 8 + (i % 4 === 0 ? 4 : 0)) },
                  ]}
                />
              </ChartCard>
              <ChartCard title="内存占用峰值" stat="最大值：195.18 MiB 环比：0.03% ↘">
                <TinyLineChart
                  yLabels={['5GiB', '3GiB', '1GiB', '0GiB']}
                  series={[
                    { label: '物理内存峰值', color: '#5b8ff9', data: [0.2, 0.22, 0.18, 0.2, 0.23, 0.19, 0.21, 0.2], fill: true },
                    { label: '虚拟内存峰值', color: '#5ad8a6', data: [4.2, 4.4, 4.1, 4.3, 4.2, 4.5, 4.3, 4.4], fill: true },
                  ]}
                />
              </ChartCard>
              <ChartCard title="进程内存分析" stat="平均值：34981.38 环比：342.49% ↗">
                <TinyLineChart
                  yLabels={['100KiGiB', '60KiGiB', '20KiGiB', '0GiB']}
                  series={[
                    { label: '进程堆内存', color: '#5b8ff9', data: [35, 42, 80, 38, 36, 68, 39, 41] },
                    { label: '缓存内存', color: '#5ad8a6', data: [38, 36, 34, 72, 35, 33, 70, 37] },
                    { label: '内存', color: '#5d7092', data: [34, 0, 36, 34, 0, 35, 34, 33] },
                  ]}
                />
              </ChartCard>
              <ChartCard title="Dirty 内存分析" stat="平均值：19689.64 环比：21.32% ↘">
                <TinyLineChart
                  yLabels={['100k', '60k', '20k', '0']}
                  series={[
                    { label: '私有脏内存', color: '#5b8ff9', data: [20, 21, 19, 22, 18, 21, 20, 22] },
                    { label: '共享脏内存', color: '#5ad8a6', data: [22, 48, 18, 54, 20, 50, 19, 44] },
                  ]}
                />
              </ChartCard>
              <ChartCard title="系统卡死趋势图" stat={`计算值：${dashboardKPIs.alertRatePct + 1.03}% 环比：3.98% ↗`}>
                <TinyLineChart
                  yLabels={['35%', '25%', '15%', '10%']}
                  series={[
                    { label: '卡顿率', color: '#5b8ff9', data: [15, 33, 14, 20, 15, 33, 16, 25] },
                  ]}
                />
              </ChartCard>
            </div>
          </div>

          <div>
            <ModuleHeader title="外设与链路" subtitle="USB 外设、显示子系统、网络接口和端到端采集链路独立展示" color="#f97316" />
            <div className="grid grid-cols-3 gap-3">
              <DataTable title="外设" columns={['设备名称', 'USB产品名称', 'USB设备速度', '连接状态']} rows={usbRows.slice(0, 5)} />
              <DataTable title="链路" columns={['设备名称', '网卡接口名称', '启用状态', '物理连接状态']} rows={networkRows} />
              <DataTable
                title="链路概览"
                columns={['节点', '耗时/吞吐', '状态']}
                rows={[
                  ['Agent 采集', '30s周期', '正常'],
                  ['本地缓冲', '12.4MB', '正常'],
                  ['接入网关', '8.3s到屏', '正常'],
                  ['流式处理', '156ms', '关注'],
                ]}
              />
            </div>
          </div>

          <div>
            <ModuleHeader title="应用 / 会话" subtitle="启动耗时、请求错误、崩溃、交互体验与业务会话统一呈现" color="#9254de" />
            <div className="grid grid-cols-5 gap-3">
              <MetricCard title="首屏耗时" value="780.36" unit="ms" tone="success" />
              <MetricCard title="操作耗时" value="746.69" unit="ms" />
              <MetricCard title="活跃会话数" value="16" />
              <MetricCard title="请求耗时" value="1,604.03" unit="ms" />
              <MetricCard title="请求错误率" value="7.14" unit="%" />
            </div>
            <div className="mt-3 grid grid-cols-4 gap-3">
              <ChartCard title="请求错误分析">
                <BarLineChart />
              </ChartCard>
              <DataTable
                title="Top 5 Host / IP 错误率"
                columns={['Host / IP', '请求错误率']}
                rows={[
                  ['192.168.5.114', '100%'],
                  ['api.counter.hzbank.local', '14.6%'],
                  ['print-gateway.hzbank.local', '12.8%'],
                  ['auth-gateway.hzbank.local', '6.2%'],
                  ['receipt-api.hzbank.local', '4.9%'],
                ]}
              />
              <ChartCard title="请求耗时分布" wide>
                <ChinaLatencyMap />
              </ChartCard>
              <ChartCard title="应用崩溃分析" stat="计算值：2.04% 环比：13.33% ↗">
                <BarLineChart />
              </ChartCard>
              <DataTable
                title="Top 5 设备崩溃率"
                columns={['设备名称', '崩溃率']}
                rows={[
                  ['OH-XXZX-001', '2.06%'],
                  ['OH-HB-002', '1.42%'],
                  ['OH-XH-003', '1.18%'],
                  ['OH-BJ-001', '0.96%'],
                  ['OH-YH-002', '0.74%'],
                ]}
              />
              <ChartCard title="交互体验分析" stat="75分位值：780.36 ms 环比：0.14% ↘">
                <HorizontalBarChart
                  data={[
                    { label: '操作耗时', value: 0.75, color: '#5ad8a6' },
                    { label: '页面加载耗时', value: 0.78, color: '#5b8ff9' },
                  ]}
                />
              </ChartCard>
              <DataTable
                title="Top 5 页面加载耗时"
                columns={['页面名称', '页面加载耗时']}
                rows={[
                  ['凭条打印页', '832.78 ms'],
                  ['业务审核页', '823.21 ms'],
                  ['电子签名页', '818.4 ms'],
                  ['资料填写页', '813.35 ms'],
                  ['身份核验页', '798.66 ms'],
                ]}
              />
              <div className="col-span-4">
                <ChartCard title="业务流程监控">
                  <BusinessFlowMini />
                </ChartCard>
              </div>
            </div>
          </div>

          <div>
            <ModuleHeader title="日志 / 告警" subtitle="系统日志、外设错误、业务失败会话和待处置告警集中展示" color="#ff4d57" />
            <div className="grid grid-cols-3 gap-3">
              <DataTable
                title="日志"
                columns={['日志类型', '日志文件个数']}
                rows={[
                  ['设备状态日志', '61'],
                  ['远程管控日志', '65'],
                  ['安全审计日志', '62'],
                  ['分布式通信日志', '64'],
                ]}
              />
              <DataTable
                title="最新告警"
                columns={['级别', '对象', '状态']}
                rows={[
                  ['P1', 'OH-XXZX-001 渲染冻结', '处理中'],
                  ['P2', 'USB-C1 打印机缺纸', '待处理'],
                  ['P2', 'hilogd 服务重启', '待处理'],
                ]}
              />
              <DataTable
                title="问题入口"
                columns={['模块', '问题', '建议']}
                rows={[
                  ['外设', '凭条打印失败', '检查 USB-C1 / 纸盒'],
                  ['日志', 'hilogd 重启', '查看系统服务日志'],
                  ['应用', 'S003 会话失败', '回溯打印链路'],
                ]}
              />
            </div>
          </div>
        </div>
      </SectionShell>

      <div className="h-2" />
    </div>
  )
}
