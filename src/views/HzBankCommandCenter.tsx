import { Card } from '@heroui/react/card'
import { Chip } from '@heroui/react/chip'
import { ThemeProvider } from 'next-themes'
import { Fragment, createContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { registerMap } from 'echarts/core'
import EChart from '../components/EChart'

type Screen = 'overview' | 'device'
type Skin = 'ocean' | 'forest' | 'violet' | 'amber'
type Tone = 'cyan' | 'blue' | 'green' | 'purple' | 'amber' | 'red'

interface SkinContextValue {
  skin: Skin
  setSkin: (skin: Skin) => void
}

export const SkinContext = createContext<SkinContextValue>({
  skin: 'ocean',
  setSkin: () => undefined,
})

const toneColor: Record<Tone, string> = {
  cyan: '#00e7ff',
  blue: '#178bff',
  green: '#20f29a',
  purple: '#985cff',
  amber: '#ffd43b',
  red: '#ff4b55',
}

const weekLabels = ['05-18', '05-19', '05-20', '05-21', '05-22', '05-23', '05-24']
const timeLabels = ['13:35', '13:50', '14:05', '14:20', '14:35']
const hourlyLabels = ['0', '200', '400', '600', '800', '1000', '1200', '1400', '1600']

const overviewMetricCards = [
  { title: '终端在线数', value: '1,258', sub: '在线率 98.3%', delta: '', tone: 'blue' as Tone, data: [20, 21, 20, 22, 24, 28, 35, 31, 38, 36] },
  { title: '近7日平均在线时长', value: '10.6', unit: 'h', sub: '较上周 ↑ 12.8%', tone: 'blue' as Tone, data: [8, 8, 8.5, 9, 9.2, 9.6, 10.5, 10.1, 10.8, 11.2] },
  { title: '平均响应时间', value: '426', unit: 'ms', sub: '较上周 ↓ 8.7%', tone: 'purple' as Tone, data: [360, 370, 385, 372, 398, 410, 438, 420, 460, 452] },
  { title: '交易成功率', value: '99.45', unit: '%', sub: '较上周 ↑ 0.62%', tone: 'green' as Tone, data: [98.7, 98.8, 98.9, 98.95, 99.1, 99.0, 99.2, 99.3, 99.55, 99.45] },
]

const deviceMetrics = [
  { label: '健康度', value: '96', unit: '/100', tone: 'green' as Tone, icon: '✦', data: [88, 90, 91, 93, 92, 94, 96] },
  { label: '运行时长', value: '35', unit: '天 12 时', tone: 'purple' as Tone, icon: '◴', data: [25, 28, 31, 33, 34, 35, 35] },
  { label: 'CPU', value: '28', unit: '%', tone: 'purple' as Tone, icon: '▣', data: [31, 35, 30, 38, 28, 31, 28] },
  { label: '内存', value: '57', unit: '%', tone: 'cyan' as Tone, icon: '▤', data: [52, 53, 55, 54, 56, 58, 57] },
  { label: '存储使用', value: '66', unit: '%', tone: 'blue' as Tone, icon: '▥', data: [61, 64, 63, 65, 66, 65, 66] },
  { label: '网络状态', value: '良好', unit: '', tone: 'green' as Tone, icon: '≋', data: [70, 75, 76, 79, 80, 82, 84] },
  { label: '温度', value: '38', unit: '℃', tone: 'cyan' as Tone, icon: '♨', data: [36, 37, 37, 38, 38, 39, 38] },
  { label: '风扇转速', value: '2100', unit: 'RPM', tone: 'blue' as Tone, icon: '✣', data: [1900, 1980, 2010, 2060, 2080, 2110, 2100] },
]

const services = ['netmanager', 'softbus', 'windowManager', 'input', 'bundleMgr', 'hilogd', 'powerMgr', 'fileDaemon', 'usb_service', 'camera_service', 'audio_service', 'print_service']
const processRows = [
  ['launcher', '8.6%', '152MB', '运行中'],
  ['bank_app', '6.3%', '282MB', '运行中'],
  ['render_service', '4.2%', '96MB', '运行中'],
  ['window_manager', '3.1%', '88MB', '运行中'],
  ['hilogd', '2.8%', '64MB', '运行中'],
]

const peripheralItems = [
  { name: '打印机', value: '99.2%', time: '2s', tone: 'blue' as Tone },
  { name: '读卡器', value: '98.7%', time: '320ms', tone: 'green' as Tone },
  { name: '摄像头', value: '98.0%', time: '310ms', tone: 'purple' as Tone },
  { name: '状态屏', value: '98.6%', time: '280ms', tone: 'cyan' as Tone },
  { name: '扫码枪', value: '99.1%', time: '180ms', tone: 'cyan' as Tone },
  { name: '扫码仪', value: '99.1%', time: '240ms', tone: 'blue' as Tone },
]

const alerts = [
  ['打印机缺纸', '14:21', '提示'],
  ['系统温度升高', '13:47', '提示'],
  ['读卡器连接抖动', '13:35', '一般'],
]

const logRows = [
  ['14:35:41', 'INFO', 'system', '服务 netmanager 心跳正常'],
  ['14:35:40', 'INFO', 'device', '打印机状态正常'],
  ['14:35:38', 'WARN', 'thermal', 'CPU温度达到阈值：38℃'],
  ['14:35:35', 'INFO', 'network', '网络连接稳定'],
  ['14:35:32', 'ERROR', 'device', '读卡器连接抖动'],
]

const districts = [
  ['杭州主城区', 95],
  ['萧山区', 93],
  ['余杭区', 92],
  ['滨江区', 91],
  ['西湖区', 90],
  ['临平区', 88],
  ['上城区', 88],
  ['拱墅区', 87],
]

function Sparkline({ data, color, className = 'h-9 w-full' }: { data: number[]; color: string; className?: string }) {
  return (
    <EChart
      className={className}
      option={{
        grid: { top: 2, right: 2, bottom: 2, left: 2 },
        xAxis: { type: 'category', show: false, data: data.map((_, index) => index) },
        yAxis: { type: 'value', show: false, min: Math.min(...data) - 4, max: Math.max(...data) + 4 },
        series: [{
          type: 'line',
          smooth: true,
          symbol: 'none',
          data,
          lineStyle: { width: 2, color },
          areaStyle: { color: `${color}33` },
        }],
      }}
    />
  )
}

function Panel({
  title,
  children,
  className = '',
  action = true,
}: {
  title: string
  children: ReactNode
  className?: string
  action?: boolean
}) {
  return (
    <Card className={`hud-panel rounded-[6px] border border-cyan-400/25 bg-[#061a3a]/70 shadow-none ${className}`}>
      <Card.Content className="flex h-full flex-col p-0">
        <div className="hud-panel-title flex h-9 shrink-0 items-center justify-between px-3">
          <div className="flex items-center gap-2 text-[13px] font-bold text-[#e8f4ff]">
            <span className="grid h-5 w-5 place-items-center rounded border border-cyan-300/35 text-[12px] text-cyan-300">✥</span>
            {title}
          </div>
          {action && <span className="text-lg leading-none text-[#057dff]">»</span>}
        </div>
        <div className="min-h-0 flex-1 p-3">{children}</div>
      </Card.Content>
    </Card>
  )
}

function RingGauge({
  value,
  title,
  color = '#1df6a7',
  className = 'h-[148px] w-full',
  showTitle = true,
  detailSize = 30,
  radius = '82%',
  progressWidth = 10,
}: {
  value: number
  title: string
  color?: string
  className?: string
  showTitle?: boolean
  detailSize?: number
  radius?: string
  progressWidth?: number
}) {
  return (
    <EChart
      className={className}
      option={{
        series: [{
          type: 'gauge',
          startAngle: 90,
          endAngle: -270,
          center: ['50%', '54%'],
          radius,
          pointer: { show: false },
          progress: { show: true, roundCap: true, width: progressWidth, itemStyle: { color } },
          axisLine: { roundCap: true, lineStyle: { width: progressWidth, color: [[1, 'rgba(32,83,155,.55)']] } },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },
          detail: {
            valueAnimation: true,
            offsetCenter: [0, showTitle ? '-10%' : '0%'],
            color: '#f5f8ff',
            fontSize: detailSize,
            fontWeight: 800,
            formatter: '{value}',
          },
          title: { show: showTitle, offsetCenter: [0, '20%'], color: '#b9d8ff', fontSize: 11 },
          data: [{ value, name: title }],
        }],
      }}
    />
  )
}

function LineChart({
  data,
  color,
  secondData,
  secondColor,
}: {
  data: number[]
  color: string
  secondData?: number[]
  secondColor?: string
}) {
  return (
    <EChart
      className="h-full min-h-[112px] w-full"
      option={{
        color: [color, secondColor ?? color],
        tooltip: { trigger: 'axis', backgroundColor: '#061a3a', borderColor: '#1468d7', textStyle: { color: '#dff5ff' } },
        grid: { top: 18, right: 10, bottom: 22, left: 30 },
        xAxis: {
          type: 'category',
          boundaryGap: false,
          data: timeLabels,
          axisTick: { show: false },
          axisLine: { lineStyle: { color: '#174d8f' } },
          axisLabel: { color: '#a7c6ed', fontSize: 10 },
        },
        yAxis: {
          type: 'value',
          min: 0,
          max: 100,
          splitLine: { lineStyle: { color: 'rgba(55,130,220,.16)', type: 'dashed' } },
          axisLabel: { color: '#8fb6e7', fontSize: 10 },
        },
        series: [
          {
            type: 'line',
            smooth: true,
            showSymbol: false,
            data,
            lineStyle: { width: 2, color },
            areaStyle: { color: `${color}2e` },
          },
          ...(secondData ? [{
            type: 'line',
            smooth: true,
            showSymbol: false,
            data: secondData,
            lineStyle: { width: 2, color: secondColor },
          }] : []),
        ],
      }}
    />
  )
}

function BarChart({ data, color = '#00d7ff', stacked = false }: { data: number[]; color?: string; stacked?: boolean }) {
  return (
    <EChart
      className="h-full min-h-[120px] w-full"
      option={{
        grid: { top: 18, right: 12, bottom: 24, left: 32 },
        xAxis: {
          type: 'category',
          data: weekLabels,
          axisTick: { show: false },
          axisLine: { lineStyle: { color: '#174d8f' } },
          axisLabel: { color: '#a7c6ed', fontSize: 10 },
        },
        yAxis: {
          type: 'value',
          axisLabel: { color: '#a7c6ed', fontSize: 10 },
          splitLine: { lineStyle: { color: 'rgba(55,130,220,.16)' } },
        },
        series: stacked
          ? [
              { type: 'bar', stack: 'total', data: data.map(v => Math.round(v * 0.34)), itemStyle: { color: '#18c989' }, barWidth: 20 },
              { type: 'bar', stack: 'total', data: data.map(v => Math.round(v * 0.25)), itemStyle: { color: '#0e84ff' } },
              { type: 'bar', stack: 'total', data: data.map(v => Math.round(v * 0.24)), itemStyle: { color: '#ffbd24' } },
              { type: 'bar', stack: 'total', data: data.map(v => Math.round(v * 0.17)), itemStyle: { color: '#ff4b55' } },
            ]
          : [{ type: 'bar', data, barWidth: 22, itemStyle: { color } }],
      }}
    />
  )
}

function KpiTile({ item }: { item: (typeof overviewMetricCards)[number] }) {
  return (
    <div className="hud-tile flex min-h-[132px] min-w-0 items-center gap-3 rounded-[6px] border border-cyan-400/20 bg-[#061a3a]/70 p-3">
      <div className="hud-icon" style={{ '--tone': toneColor[item.tone] } as React.CSSProperties}>▣</div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-[#dcecff]">{item.title}</div>
        <div className="mt-2 flex items-end gap-1 font-mono text-[34px] font-black leading-none text-white">
          {item.value}<span className="pb-1 text-sm font-semibold text-[#d1e6ff]">{item.unit}</span>
        </div>
        <div className="mt-2 text-[12px] font-bold text-[#32f39c]">{item.sub}</div>
        <Sparkline data={item.data} color={toneColor[item.tone]} className="mt-1 h-8 w-full" />
      </div>
    </div>
  )
}

function OverviewHealthScore() {
  return (
    <div className="hud-score flex flex-col items-center justify-center rounded-[6px] border border-cyan-400/20 bg-[#061a3a]/65 py-3">
      <div className="mb-2 text-center text-sm font-black tracking-wide text-white">总体健康度评分</div>
      <div className="relative grid h-[76px] w-[76px] place-items-center">
        <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="39" fill="none" stroke="rgba(32,83,155,.55)" strokeWidth="10" />
          <circle
            cx="50"
            cy="50"
            r="39"
            fill="none"
            stroke="#32f39c"
            strokeLinecap="round"
            strokeWidth="10"
            strokeDasharray={`${2 * Math.PI * 39 * 0.92} ${2 * Math.PI * 39}`}
          />
        </svg>
        <div className="relative text-center">
          <div className="font-mono text-[24px] font-black leading-none text-white">92</div>
          <div className="mt-0.5 font-mono text-[11px] leading-none text-[#b9d8ff]">/100</div>
        </div>
      </div>
    </div>
  )
}

function Header({
  screen,
  setScreen,
}: {
  screen: Screen
  setScreen: (screen: Screen) => void
}) {
  return (
    <header className="relative z-10 flex h-[70px] items-center justify-between px-5">
      <div className="flex items-center gap-3">
        <div className="rounded-[5px] border border-[#0879ff]/60 bg-[#051a38]/70 px-4 py-2 text-sm font-bold text-white shadow-[0_0_18px_rgba(0,119,255,.22)]">
          <span className="mr-2 text-cyan-300">⌖</span>地区： 杭州地区
        </div>
        <div className="hidden gap-1 lg:flex">
          {(['overview', 'device'] as Screen[]).map(item => (
            <button
              key={item}
              onClick={() => setScreen(item)}
              className={`rounded-[4px] border px-3 py-2 text-xs font-bold transition ${
                screen === item
                  ? 'border-cyan-300 bg-cyan-300/16 text-cyan-100 shadow-[0_0_16px_rgba(0,231,255,.25)]'
                  : 'border-blue-400/20 bg-blue-950/30 text-blue-100/70 hover:border-cyan-300/50'
              }`}
            >
              {item === 'overview' ? '汇总看板' : '单台设备'}
            </button>
          ))}
        </div>
      </div>

      <div className="hud-title pointer-events-none absolute left-1/2 top-2 h-[62px] w-[620px] -translate-x-1/2 text-center">
        <div className="pt-2 text-[30px] font-black tracking-[.16em] text-white">银行厅堂性能监测平台</div>
      </div>

      <div className="flex items-center gap-3 text-xs text-[#d7e9ff]">
        <div className="hidden rounded-[4px] border border-blue-400/30 bg-[#061a3a]/80 px-3 py-2 md:block">2024-05-24 ~ 2024-05-30</div>
        <button className="rounded-[4px] border border-blue-400/30 bg-[#061a3a]/80 px-3 py-2">刷新 5s ↻</button>
      </div>
    </header>
  )
}

function HangzhouMap() {
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let alive = true
    fetch('/hangzhou.geojson')
      .then(response => response.json())
      .then(geoJson => {
        if (!alive) return
        registerMap('hangzhou', geoJson)
        setLoaded(true)
      })
      .catch(() => setLoaded(false))
    return () => {
      alive = false
    }
  }, [])

  if (!loaded) {
    return <div className="grid h-full place-items-center rounded-[5px] border border-blue-400/20 bg-blue-950/25 text-xs text-[#8fb6e7]">地图加载中</div>
  }

  return (
    <EChart
      className="h-full min-h-[230px] w-full"
      option={{
        tooltip: {
          trigger: 'item',
          backgroundColor: '#061a3a',
          borderColor: '#1468d7',
          textStyle: { color: '#dff5ff' },
          formatter: '{b}<br/>健康度：{c}',
        },
        visualMap: {
          show: false,
          min: 84,
          max: 96,
          inRange: { color: ['#07346c', '#0e84ff', '#20f29a'] },
        },
        series: [{
          type: 'map',
          map: 'hangzhou',
          roam: false,
          selectedMode: false,
          zoom: 1.12,
          top: 8,
          bottom: 0,
          label: { show: true, color: '#dff5ff', fontSize: 10 },
          itemStyle: {
            areaColor: '#0b5fb8',
            borderColor: '#58d8ff',
            borderWidth: 1,
            shadowColor: 'rgba(0, 215, 255, 0.42)',
            shadowBlur: 12,
          },
          emphasis: {
            label: { show: true, color: '#ffffff', fontWeight: 700 },
            itemStyle: { areaColor: '#20f29a', borderColor: '#dffcff' },
          },
          data: [
            { name: '上城区', value: 88 },
            { name: '拱墅区', value: 87 },
            { name: '西湖区', value: 90 },
            { name: '滨江区', value: 91 },
            { name: '萧山区', value: 93 },
            { name: '余杭区', value: 92 },
            { name: '临平区', value: 88 },
            { name: '钱塘区', value: 89 },
            { name: '富阳区', value: 86 },
            { name: '临安区', value: 85 },
            { name: '桐庐县', value: 84 },
            { name: '淳安县', value: 84 },
            { name: '建德市', value: 85 },
          ],
        }],
      }}
    />
  )
}

function OverviewScreen() {
  return (
    <main className="relative z-10 grid min-h-[1080px] grid-cols-12 grid-rows-[132px_310px_288px_320px] gap-3 px-4 pb-5">
      <section className="col-span-12 grid grid-cols-[1fr_1fr_240px_1fr_1fr] gap-3">
        {overviewMetricCards.slice(0, 2).map(item => <KpiTile key={item.title} item={item} />)}
        <OverviewHealthScore />
        {overviewMetricCards.slice(2).map(item => <KpiTile key={item.title} item={item} />)}
      </section>

      <Panel title="硬件健康概览" className="col-span-5">
        <div className="grid h-full grid-cols-[1.45fr_1fr] gap-4">
          <div>
            <div className="text-xs font-bold text-[#cce6ff]">整机健康度评分（近7日）</div>
            <BarChart data={[88, 90, 91, 93, 92, 91, 92]} color="#08d5ca" />
          </div>
          <div className="grid min-h-0 grid-cols-2 gap-2">
            {[
              ['CPU', '42%', 'blue'],
              ['内存', '61%', 'green'],
              ['存储', '35%', 'cyan'],
              ['网络丢包', '0.12%', 'purple'],
            ].map(([name, value, tone]) => (
              <div key={name} className="flex min-h-0 min-w-0 flex-col justify-between rounded-[5px] border border-blue-400/20 bg-blue-950/25 p-2">
                <div className="text-xs font-bold text-[#b9d8ff]">{name}</div>
                <RingGauge value={Number.parseFloat(value)} title="" color={toneColor[tone as Tone]} className="mx-auto h-[82px] w-[88px]" showTitle={false} detailSize={22} radius="76%" progressWidth={8} />
                <div className="text-center font-mono text-base font-bold text-white">{value}</div>
              </div>
            ))}
          </div>
        </div>
      </Panel>

      <Panel title="系统健康概览" className="col-span-7">
        <div className="grid h-full grid-cols-[210px_1fr] gap-4">
          <div className="flex flex-col items-center justify-center">
            <RingGauge value={94} title="/100" color="#22f2a5" className="h-[142px] w-full" detailSize={28} radius="80%" progressWidth={10} />
            <div className="font-mono text-sm font-bold text-[#23f6a7]">较上周 ↑ 3.1</div>
          </div>
          <div className="grid grid-rows-[1fr_66px] gap-3">
            <LineChart data={[68, 73, 80, 72, 82, 76, 77, 86, 84, 87, 79, 74, 75, 89, 94, 86, 92, 98]} color="#14e9c4" />
            <div className="grid min-h-0 grid-cols-4 gap-3">
              {[
                ['系统启动平均耗时', '32.45 s', '↓ 6.2%'],
                ['系统服务可用率', '99.23%', '↑ 0.8%'],
                ['CPU平均使用率', '48%', ''],
                ['内存平均使用率', '63%', ''],
              ].map(([title, value, delta]) => (
                <div key={title} className="rounded-[5px] border border-blue-400/20 bg-blue-950/35 px-4 py-2">
                  <div className="text-xs text-[#b9d8ff]">{title}</div>
                  <div className="mt-0.5 font-mono text-xl font-bold leading-none text-white">{value}</div>
                  {delta && <div className="text-[11px] font-bold text-[#22f2a5]">{delta}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Panel>

      <Panel title="外设概览（近7日）" className="col-span-5">
        <div className="grid h-full grid-cols-[210px_1fr] gap-4">
          <div className="flex flex-col items-center justify-center">
            <RingGauge value={98.41} title="整体成功率" color="#42e4ae" className="h-[178px] w-full" />
          </div>
          <div className="grid grid-cols-[120px_1fr] gap-4">
            <div className="space-y-3 pt-4 text-xs">
              {['打印机 99.24%', '读卡器 98.71%', '摄像头 98.03%', '凭条机 99.12%', '身份证读卡器 98.66%'].map((item, index) => (
                <div key={item} className="flex items-center gap-2 text-[#d7e9ff]">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: ['#ff4b55', '#ffbd24', '#6be83d', '#16f3c7', '#178bff'][index] }} />
                  {item}
                </div>
              ))}
            </div>
            <div>
              <div className="mb-2 text-xs font-bold text-[#cce6ff]">外设调用耗时（平均）</div>
              {[
                ['打印机', 520],
                ['读卡器', 340],
                ['身份证读卡器', 280],
                ['扫码枪', 310],
                ['摄像头', 240],
              ].map(([name, value]) => (
                <div key={name} className="mb-3 grid grid-cols-[80px_1fr_48px] items-center gap-2 text-xs text-[#cfe8ff]">
                  <span>{name}</span>
                  <span className="h-3 rounded bg-blue-950"><span className="block h-3 rounded bg-gradient-to-r from-[#0f76ff] to-[#00d7ff]" style={{ width: `${Number(value) / 6}%` }} /></span>
                  <span>{value}ms</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Panel>

      <Panel title="链路概览（近7日）" className="col-span-4">
        <div className="grid h-full grid-rows-[78px_1fr] gap-3">
          <div className="grid grid-cols-3 gap-3">
            {[
              ['会话时长', '6.35', 'min'],
              ['交易耗时', '1.28', 's'],
              ['交易总量', '68,421', ''],
            ].map(([title, value, unit]) => (
              <div key={title} className="rounded-[5px] border border-blue-400/20 bg-blue-950/35 p-3">
                <div className="text-xs text-[#b9d8ff]">{title}</div>
                <div className="font-mono text-2xl font-bold text-white">{value}<span className="text-sm">{unit}</span></div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <TopList compact />
            <FlowLine />
          </div>
        </div>
      </Panel>

      <Panel title="告警概览" className="col-span-3">
        <div className="grid h-full grid-cols-[128px_minmax(0,1fr)] gap-3">
          <RingGauge value={328} title="事件总数" color="#ffcc24" className="h-[150px] w-full" detailSize={26} />
          <div className="space-y-3 text-xs">
            {[
              ['打印机卡纸（网点：钱江支行）', '09:21', '严重'],
              ['系统卡顿（CPU使用率>90%）', '08:46', '重要'],
              ['读卡器连接异常', '08:35', '一般'],
              ['内核异常重启（Watchdog）', '07:52', '严重'],
              ['网点丢包率升高（>2%）', '07:31', '一般'],
            ].map(([title, time, level]) => (
              <div key={title} className="grid grid-cols-[minmax(0,1fr)_36px_30px] items-center gap-1 rounded bg-blue-950/30 px-2 py-2 text-[#dbeeff]">
                <span className="truncate">{title}</span><span>{time}</span><span className={level === '严重' ? 'text-[#ff4b55]' : level === '重要' ? 'text-[#ffbd24]' : 'text-[#20a0ff]'}>{level}</span>
              </div>
            ))}
          </div>
        </div>
      </Panel>

      <Panel title="地区网点健康度排行（近7日）" className="col-span-5">
        <div className="grid h-full grid-cols-[190px_1fr] gap-4">
          <div className="space-y-2">
            {districts.map(([name, score]) => (
              <div key={name} className="grid grid-cols-[74px_1fr_30px] items-center gap-2 text-xs text-[#d7e9ff]">
                <span>{name}</span>
                <span className="h-2 rounded bg-blue-950"><span className="block h-2 rounded bg-gradient-to-r from-[#1bd7ff] to-[#24f09b]" style={{ width: `${score}%` }} /></span>
                <span className="font-mono font-bold text-[#caff3d]">{score}</span>
              </div>
            ))}
          </div>
          <div className="relative overflow-hidden rounded-[5px] border border-blue-400/20 bg-[radial-gradient(circle_at_center,#0b62bc_0,#062552_52%,#031227_100%)]">
            <HangzhouMap />
            <div className="absolute bottom-7 right-6 rounded border border-blue-400/30 bg-[#051a38]/85 p-3 text-xs text-[#d7e9ff]">
              <div>滨江区</div><div>网点数 <b className="text-[#ffbd24]">128</b></div><div>在线率 <b className="text-[#22f2a5]">98.6%</b></div><div>健康度 <b className="text-[#d7ff37]">91</b></div>
            </div>
          </div>
        </div>
      </Panel>

      <Panel title="告警趋势（近7日）" className="col-span-7">
        <BarChart data={[98, 86, 84, 82, 78, 95, 84, 86]} stacked />
      </Panel>
    </main>
  )
}

function TopList({ compact = false }: { compact?: boolean }) {
  const rows = [
    ['开户流程', '2.88s'],
    ['转账汇款', '2.35s'],
    ['账户查询', '1.65s'],
    ['打印凭条', '1.23s'],
    ['取款预约', '1.12s'],
  ]
  return (
    <div className="rounded-[5px] border border-blue-400/20 bg-blue-950/25 p-3">
      {!compact && <div className="mb-3 text-xs font-bold text-[#cce6ff]">交易耗时 TOP5（实时）</div>}
      {rows.map(([name, value], index) => (
        <div key={name} className="mb-3 grid grid-cols-[18px_1fr_48px] items-center gap-2 text-xs text-[#d7e9ff]">
          <b className="font-mono text-lg text-white">{index + 1}</b>
          <span>
            <span className="block">{name}</span>
            <span className="mt-1 block h-2 rounded bg-blue-950">
              <span className="block h-2 rounded bg-gradient-to-r from-[#0e84ff] to-[#8d5cff]" style={{ width: `${90 - index * 12}%` }} />
            </span>
          </span>
          <span className="font-mono">{value}</span>
        </div>
      ))}
    </div>
  )
}

function FlowLine() {
  const nodes = ['客户端', '网关', '鉴权服务', '核心服务', '数据库']
  return (
    <div className="rounded-[5px] border border-blue-400/20 bg-blue-950/25 p-3">
      <div className="mb-5 text-xs font-bold text-[#cce6ff]">典型链路（成功率最高）</div>
      <div className="flex items-center justify-between">
        {nodes.map((node, index) => (
          <div key={node} className="flex flex-1 items-center">
            <div className="text-center">
              <div className="mx-auto grid h-9 w-9 place-items-center rounded-[5px] border border-cyan-300/45 bg-cyan-300/10 text-cyan-200">▣</div>
              <div className="mt-2 text-[11px] text-[#d7e9ff]">{node}</div>
              <div className="mt-1 font-mono text-xs text-[#20f29a]">{[320, 120, 260, 430, 150][index]}ms</div>
            </div>
            {index < nodes.length - 1 && <div className="mx-2 h-px flex-1 bg-gradient-to-r from-cyan-300 to-blue-500" />}
          </div>
        ))}
      </div>
    </div>
  )
}

function DeviceMetricTile({ item }: { item: (typeof deviceMetrics)[number] }) {
  return (
    <div className="hud-tile grid min-h-[88px] min-w-0 grid-cols-[44px_minmax(0,1fr)] gap-2 rounded-[6px] border border-cyan-400/20 bg-[#061a3a]/72 p-3">
      <div className="hud-icon hud-icon-sm" style={{ '--tone': toneColor[item.tone] } as React.CSSProperties}>{item.icon}</div>
      <div className="min-w-0">
        <div className="text-xs font-bold text-[#d7e9ff]">{item.label}</div>
        <div className="mt-1 flex min-w-0 items-baseline gap-1 whitespace-nowrap font-mono text-[21px] font-black leading-none text-white">
          <span style={{ color: toneColor[item.tone] }}>{item.value}</span>
          <span className="min-w-0 text-[10px] leading-tight text-[#d7e9ff]">{item.unit}</span>
        </div>
        <Sparkline data={item.data} color={toneColor[item.tone]} className="mt-1 h-6 w-full" />
      </div>
    </div>
  )
}

function DeviceScreen() {
  return (
    <main className="relative z-10 grid min-h-[1320px] grid-cols-12 grid-rows-[88px_220px_220px_240px_300px] gap-3 px-4 pb-5">
      <section className="col-span-12 grid grid-cols-8 gap-3">
        {deviceMetrics.map(item => <DeviceMetricTile key={item.label} item={item} />)}
      </section>

      <Panel title="硬件状态（实时）" className="col-span-3 row-span-2">
        <div className="device-hero relative h-full overflow-hidden rounded-[5px]">
          <div className="absolute left-1/2 top-[54%] h-[190px] w-[190px] -translate-x-1/2 -translate-y-1/2 rounded-[18px] border border-cyan-300/40 bg-gradient-to-br from-[#0d6dff] to-[#02112b] shadow-[0_0_45px_rgba(0,214,255,.55)]">
            <div className="absolute inset-5 rounded-[10px] border border-white/20 bg-[#020914]/75" />
            <div className="absolute bottom-4 left-1/2 h-8 w-[230px] -translate-x-1/2 rounded-[50%] border border-cyan-300/50 bg-cyan-300/15 blur-[1px]" />
          </div>
          {[
            ['CPU', '28%', '53%', '14%', 'cyan'],
            ['内存', '57%', '77%', '22%', 'green'],
            ['存储', '66%', '79%', '62%', 'green'],
            ['电池/温度', '38℃', '15%', '42%', 'purple'],
            ['风扇转速', '2100 RPM', '20%', '72%', 'cyan'],
          ].map(([label, value, left, top, tone]) => (
            <div key={label} className="absolute h-[86px] w-[86px] rounded-full border bg-[#041834]/80 p-3 text-center shadow-[0_0_24px_rgba(0,231,255,.22)]" style={{ left, top, borderColor: toneColor[tone as Tone] }}>
              <div className="mt-3 text-xs text-[#d7e9ff]">{label}</div>
              <div className="font-mono text-lg font-black" style={{ color: toneColor[tone as Tone] }}>{value}</div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="性能趋势（最近1小时）" className="col-span-4 row-span-2">
        <div className="grid h-full grid-cols-2 grid-rows-2 gap-3">
          <MiniTrend title="CPU 使用率（%）" value="28%" color="#00d7ff" data={[35, 50, 45, 61, 55, 72, 60, 68, 63, 70]} />
          <MiniTrend title="内存使用率（%）" value="57%" color="#20f29a" data={[38, 45, 50, 57, 54, 66, 62, 75, 70, 78]} />
          <MiniTrend title="网络吞吐（Mbps）" value="↑32.6 / ↓18.4" color="#21e6c1" data={[55, 62, 68, 75, 65, 73, 70, 80, 76, 78]} secondData={[34, 42, 38, 48, 45, 52, 47, 55, 51, 58]} secondColor="#b15cff" />
          <MiniTrend title="磁盘 IO（MB/s）" value="读25.3 / 写18.7" color="#a65cff" data={[45, 51, 55, 48, 60, 58, 66, 61, 70, 68]} secondData={[36, 42, 40, 51, 46, 55, 50, 58, 53, 60]} secondColor="#ff9c1a" />
        </div>
      </Panel>

      <Panel title="系统服务状态" className="col-span-2">
        <div className="grid grid-cols-2 gap-2">
          {services.map(item => (
            <div key={item} className="flex min-w-0 items-center gap-1.5 rounded-[4px] border border-blue-400/20 bg-blue-950/35 px-2 py-2 text-[9px] text-[#d7e9ff]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#14f0b2]" />
              <span className="truncate">{item}</span>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="启动链路耗时" className="col-span-3">
        <div className="grid h-full grid-rows-[42px_1fr] gap-3">
          <div className="grid grid-cols-4 gap-2">
            {['AppLauncher', '银行控件校验', '桌面图', '底屏'].map(item => (
              <Chip key={item} variant="soft" color="success" size="sm" className="min-w-0 justify-center px-1 text-[9px]">
                <span className="truncate">{item}</span>
              </Chip>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <div className="font-mono text-2xl font-bold text-white">32.45s</div>
            <div className="text-sm font-bold text-[#22f2a5]">↓ 6.2%</div>
            <div className="h-2 flex-1 rounded bg-gradient-to-r from-cyan-300 via-[#f2d640] to-[#9f5cff]" />
            <div className="text-[#b85cff]">优秀</div>
          </div>
        </div>
      </Panel>

      <Panel title="外设状态（实时）" className="col-span-5">
        <div className="grid grid-cols-4 gap-2">
          {peripheralItems.map(item => (
            <div key={item.name} className="rounded-[5px] border border-blue-400/20 bg-blue-950/35 p-2">
              <div className="mb-2 flex items-center justify-between text-xs text-[#d7e9ff]"><span>{item.name}</span><span className="text-[#22f2a5]">正常</span></div>
              <div className="grid grid-cols-2 gap-x-2 text-[10px] text-[#a7c6ed]">
                <span>成功率</span><b className="text-right text-white">{item.value}</b>
                <span>耗时</span><b className="text-right text-white">{item.time}</b>
              </div>
            </div>
          ))}
          <div className="grid place-items-center rounded-[5px] border border-blue-400/20 bg-blue-950/35 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-full border border-cyan-300/60 text-2xl text-cyan-200">＋</div>
            <div className="text-xs text-[#d7e9ff]">12个设备</div>
          </div>
        </div>
      </Panel>

      <Panel title="告警（实时）" className="col-span-3">
        <div className="grid h-full grid-cols-[1fr_1.15fr] gap-4">
          <div className="flex flex-col items-center justify-center">
            <RingGauge value={100} title="当前无严重告警" color="#14f0b2" className="h-[132px] w-full" />
          </div>
          <div className="rounded-[5px] border border-blue-400/20 bg-blue-950/35 p-3">
            <div className="mb-2 text-xs font-bold text-[#cce6ff]">最近告警</div>
            {alerts.map(([title, time, level], index) => (
              <div key={title} className="grid grid-cols-[1fr_42px_34px] gap-2 border-b border-blue-400/10 py-2 text-xs text-[#d7e9ff]">
                <span className="truncate"><span style={{ color: [toneColor.blue, toneColor.red, toneColor.amber][index] }}>●</span> {title}</span>
                <span>{time}</span>
                <span className="text-cyan-300">{level}</span>
              </div>
            ))}
          </div>
        </div>
      </Panel>

      <Panel title="资源使用（实时）" className="col-span-3">
        <div className="grid h-full grid-cols-3 gap-3">
          {[
            ['CPU 使用率', 28, '#178bff'],
            ['内存使用率', 57, '#20f29a'],
            ['存储使用率', 66, '#985cff'],
          ].map(([title, value, color]) => (
            <div key={title as string} className="rounded-[5px] border border-blue-400/20 bg-blue-950/35 p-2">
              <div className="text-center text-[10px] font-bold text-[#b9d8ff]">{title}</div>
              <RingGauge value={value as number} title="" color={color as string} className="h-[82px] w-full" showTitle={false} detailSize={24} radius="76%" progressWidth={8} />
              <Sparkline data={[20, 28, 24, 31, 26, 36, value as number]} color={color as string} className="h-8 w-full" />
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="进程 TOP5（按CPU）" className="col-span-3">
        <table className="w-full text-xs">
          <thead className="text-[#8fb6e7]"><tr><th className="py-2 text-left">进程名</th><th>CPU</th><th>内存</th><th>状态</th></tr></thead>
          <tbody>
            {processRows.map(row => (
              <tr key={row[0]} className="border-t border-blue-400/10 text-[#d7e9ff]">
                {row.map((cell, index) => <td key={cell} className={`py-2 ${index === 3 ? 'font-bold text-[#22f2a5]' : ''}`}>{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>

      <Panel title="链路监控（实时会话）" className="col-span-3">
        <div className="mb-3 grid grid-cols-4 rounded-[5px] border border-blue-400/20 bg-blue-950/35 text-center">
          {[
            ['总耗时', '2.18s'],
            ['前端耗时', '0.52s'],
            ['后端耗时', '1.66s'],
            ['状态', '正常'],
          ].map(([title, value]) => (
            <div key={title} className="border-r border-blue-400/10 p-3 last:border-r-0">
              <div className="text-xs text-[#b9d8ff]">{title}</div>
              <div className="font-mono text-xl font-bold text-white">{value}</div>
            </div>
          ))}
        </div>
        <FlowLine />
      </Panel>

      <Panel title="交易耗时 TOP5（实时）" className="col-span-2">
        <TopList compact />
      </Panel>

      <Panel title="链路追踪（典型交易）" className="col-span-4">
        <FlowLine />
        <EChart
          className="mt-4 h-[118px] w-full"
          option={{
            grid: { top: 10, right: 10, bottom: 20, left: 36 },
            xAxis: { type: 'category', data: hourlyLabels, axisLabel: { color: '#a7c6ed', fontSize: 10 }, axisTick: { show: false } },
            yAxis: { type: 'category', data: [''], axisLabel: { show: false }, axisTick: { show: false } },
            series: [
              { type: 'bar', data: [0, 180, 240, 360, 720, 960, 1220, 1410, 1540], barWidth: 8, itemStyle: { color: '#1a8cff' } },
              { type: 'bar', data: [0, 0, 120, 300, 520, 810, 1120, 1290, 1450], barWidth: 8, itemStyle: { color: '#19d2c3' } },
              { type: 'bar', data: [0, 0, 0, 210, 460, 790, 1170, 1330, 1600], barWidth: 8, itemStyle: { color: '#935cff' } },
            ],
          }}
        />
      </Panel>

      <Panel title="系统信息" className="col-span-2">
        <div className="grid grid-cols-[72px_1fr] gap-y-2 text-xs text-[#d7e9ff]">
          {[
            ['设备型号', 'HT-A800'],
            ['设备窗口', 'A800-023'],
            ['系统版本', 'HarmonyOS 4.1.2'],
            ['OpenHarmony', '5.0.3'],
            ['设备类型', '智能终端'],
            ['IP地址', '10.10.20.23'],
            ['运行时长', '35天12小时45分'],
            ['最后启动', '2024-05-24 08:15:32'],
          ].map(([key, value]) => (
            <Fragment key={key}>
              <span className="text-[#8fb6e7]">{key}</span>
              <b className="font-mono font-medium">{value}</b>
            </Fragment>
          ))}
        </div>
      </Panel>

      <Panel title="日志关键事件（实时）" className="col-span-4">
        <table className="w-full text-xs">
          <tbody>
            {logRows.map(row => (
              <tr key={`${row[0]}-${row[3]}`} className="border-b border-blue-400/10 text-[#d7e9ff]">
                <td className="py-2 font-mono text-[#8fb6e7]">{row[0]}</td>
                <td className={`font-bold ${row[1] === 'ERROR' ? 'text-[#ff4b55]' : row[1] === 'WARN' ? 'text-[#ffbd24]' : 'text-[#b9d8ff]'}`}>{row[1]}</td>
                <td>{row[2]}</td>
                <td>{row[3]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </main>
  )
}

function MiniTrend({
  title,
  value,
  color,
  data,
  secondData,
  secondColor,
}: {
  title: string
  value: string
  color: string
  data: number[]
  secondData?: number[]
  secondColor?: string
}) {
  return (
    <div className="rounded-[5px] border border-blue-400/20 bg-blue-950/25 p-2">
      <div className="flex items-center justify-between px-1 text-xs">
        <span className="font-bold text-[#cce6ff]">{title}</span>
        <span className="font-mono font-bold" style={{ color }}>{value}</span>
      </div>
      <LineChart data={data} color={color} secondData={secondData} secondColor={secondColor} />
    </div>
  )
}

function CommandCenterApp() {
  const [screen, setScreen] = useState<Screen>('overview')
  const [skin, setSkin] = useState<Skin>('ocean')
  const skinValue = useMemo(() => ({ skin, setSkin }), [skin])

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" forcedTheme="dark">
      <SkinContext.Provider value={skinValue}>
        <div className={`hz-command-center skin-${skin}`}>
          <div className="hud-grid-bg" />
          <Header screen={screen} setScreen={setScreen} />
          {screen === 'overview' ? <OverviewScreen /> : <DeviceScreen />}
        </div>
      </SkinContext.Provider>
    </ThemeProvider>
  )
}

export default CommandCenterApp
