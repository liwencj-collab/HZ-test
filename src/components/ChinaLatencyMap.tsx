import { useEffect, useMemo, useRef, useState } from 'react'
import { registerMap } from 'echarts/core'
import EChart from './EChart'

type RegionLevel = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7

interface RegionMetric {
  name: string
  latency: number
  branch: string
  level: RegionLevel
}

const regionMetrics: RegionMetric[] = [
  { name: '新疆', latency: 760, branch: '西北链路', level: 3 },
  { name: '西藏', latency: 690, branch: '青藏链路', level: 3 },
  { name: '青海', latency: 642, branch: '西北骨干', level: 3 },
  { name: '甘肃', latency: 812, branch: '兰州链路', level: 4 },
  { name: '内蒙古', latency: 538, branch: '北方骨干', level: 2 },
  { name: '东北', latency: 456, branch: '沈阳链路', level: 2 },
  { name: '华北', latency: 612, branch: '北京汇聚', level: 3 },
  { name: '华中', latency: 988, branch: '武汉汇聚', level: 4 },
  { name: '西南', latency: 934, branch: '成都链路', level: 4 },
  { name: '华东', latency: 1186, branch: '上海链路', level: 5 },
  { name: '浙江', latency: 1604, branch: '杭州银行生产链路', level: 7 },
  { name: '华南', latency: 843, branch: '广州链路', level: 4 },
  { name: '海南', latency: 498, branch: '海口链路', level: 2 },
  { name: '台湾', latency: 620, branch: '东南链路', level: 3 },
]

const chinaGeoJson = {
  type: 'FeatureCollection',
  features: [
    feature('新疆', [[[73, 49], [79, 45], [84, 46], [88, 43], [91, 45], [96, 43], [96, 39], [91, 37], [88, 35], [82, 36], [78, 39], [74, 40], [73, 49]]]),
    feature('西藏', [[[78, 35], [88, 35], [91, 31], [96, 29], [95, 27], [89, 28], [84, 30], [79, 30], [78, 35]]]),
    feature('青海', [[[91, 37], [96, 39], [101, 37], [101, 33], [96, 31], [91, 31], [88, 35], [91, 37]]]),
    feature('甘肃', [[[96, 43], [101, 42], [105, 40], [104, 36], [101, 33], [101, 37], [96, 39], [96, 43]]]),
    feature('内蒙古', [[[96, 43], [105, 44], [113, 48], [120, 49], [126, 47], [124, 43], [116, 41], [110, 40], [105, 40], [101, 42], [96, 43]]]),
    feature('东北', [[[120, 49], [126, 47], [132, 47], [135, 45], [132, 42], [128, 40], [124, 43], [120, 49]]]),
    feature('华北', [[[105, 40], [110, 40], [116, 41], [119, 38], [116, 35], [111, 35], [106, 36], [104, 36], [105, 40]]]),
    feature('华中', [[[106, 36], [111, 35], [116, 35], [118, 31], [114, 29], [109, 30], [104, 31], [101, 33], [104, 36], [106, 36]]]),
    feature('西南', [[[96, 31], [101, 33], [104, 31], [109, 30], [107, 26], [102, 24], [97, 25], [95, 27], [96, 31]]]),
    feature('华东', [[[118, 31], [116, 35], [119, 38], [123, 36], [123, 33], [121, 30], [119, 29], [118, 31]]]),
    feature('浙江', [[[119, 30], [121, 30], [122.5, 28.5], [121, 27], [119, 27.5], [118.3, 29], [119, 30]]]),
    feature('华南', [[[107, 26], [109, 30], [114, 29], [119, 29], [118.3, 26], [113, 22], [108, 22], [102, 24], [107, 26]]]),
    feature('海南', [[[109, 20], [111, 20.5], [111, 18.5], [109, 18], [108, 19], [109, 20]]]),
    feature('台湾', [[[121, 25.5], [122.5, 24], [122, 22], [120.5, 21.5], [120, 23.5], [121, 25.5]]]),
  ],
}

function feature(name: string, coordinates: number[][][]) {
  return {
    type: 'Feature',
    properties: { name },
    geometry: { type: 'Polygon', coordinates },
  }
}

export default function ChinaLatencyMap() {
  const registeredRef = useRef(false)
  const [selectedName, setSelectedName] = useState('浙江')
  const selected = useMemo(
    () => regionMetrics.find(region => region.name === selectedName) ?? regionMetrics[0],
    [selectedName]
  )

  useEffect(() => {
    if (registeredRef.current) return
    registerMap('hzbank-china', chinaGeoJson as never)
    registeredRef.current = true
  }, [])

  const option = useMemo(
    () => ({
      tooltip: {
        trigger: 'item',
        formatter: (params: { name?: string; value?: number }) => {
          const metric = regionMetrics.find(region => region.name === params.name)
          if (!metric) return params.name
          return `${metric.name}<br/>请求耗时：${metric.latency} ms<br/>链路：${metric.branch}`
        },
      },
      visualMap: {
        min: 0,
        max: 1605,
        left: 16,
        bottom: 14,
        itemWidth: 10,
        itemHeight: 10,
        textStyle: { color: '#6f7782', fontSize: 10 },
        pieces: [
          { min: 1404.375, max: 1605, color: '#ef4444', label: '1404.375 - 1605.000' },
          { min: 1203.75, max: 1404.375, color: '#f97316', label: '1203.750 - 1404.375' },
          { min: 1003.125, max: 1203.75, color: '#f59e0b', label: '1003.125 - 1203.750' },
          { min: 802.5, max: 1003.125, color: '#eab308', label: '802.500 - 1003.125' },
          { min: 601.875, max: 802.5, color: '#84cc16', label: '601.875 - 802.500' },
          { min: 401.25, max: 601.875, color: '#22c55e', label: '401.250 - 601.875' },
          { min: 200.625, max: 401.25, color: '#16a34a', label: '200.625 - 401.250' },
          { min: 0, max: 200.625, color: '#15803d', label: '0.000 - 200.625' },
        ],
      },
      series: [
        {
          type: 'map',
          map: 'hzbank-china',
          roam: false,
          selectedMode: 'single',
          zoom: 1.14,
          top: 18,
          bottom: 12,
          left: 120,
          right: 150,
          label: {
            show: true,
            color: '#6f7782',
            fontSize: 10,
          },
          itemStyle: {
            borderColor: '#c7c7c7',
            borderWidth: 1,
            areaColor: '#f1f1f1',
          },
          emphasis: {
            label: { show: true, color: '#172634', fontWeight: 700 },
            itemStyle: { borderColor: '#1677ff', borderWidth: 2 },
          },
          select: {
            label: { show: true, color: '#ef4444', fontWeight: 700 },
            itemStyle: { borderColor: '#dc2626', borderWidth: 2 },
          },
          data: regionMetrics.map(region => ({
            name: region.name,
            value: region.latency,
            selected: region.name === selectedName,
          })),
        },
      ],
    }),
    [selectedName]
  )

  return (
    <div className="relative h-[300px] rounded bg-[#fbfbfb] text-[#6f7782]">
      <EChart
        option={option}
        className="h-full w-full"
        onClick={(params) => {
          const name = (params as { name?: string }).name
          if (name && regionMetrics.some(region => region.name === name)) setSelectedName(name)
        }}
      />
      <div className="absolute right-5 top-5 z-10 w-52 rounded border border-[rgba(174,174,174,0.34)] bg-white/95 p-3 shadow-sm">
        <div className="text-xs font-bold text-[#172634]">{selected.name}</div>
        <div className="mt-2 grid grid-cols-2 gap-2 text-[10px]">
          <div className="rounded bg-[#f5f7fb] px-2 py-1.5">
            <div className="text-[#a7b1be]">请求耗时</div>
            <div className={`mt-1 font-bold ${selected.level >= 6 ? 'text-red-500' : 'text-[#172634]'}`}>{selected.latency} ms</div>
          </div>
          <div className="rounded bg-[#f5f7fb] px-2 py-1.5">
            <div className="text-[#a7b1be]">链路</div>
            <div className="mt-1 truncate font-bold text-[#172634]">{selected.branch}</div>
          </div>
        </div>
        <div className="mt-2 text-[10px] leading-relaxed text-[#6f7782]">
          {selected.name === '浙江' ? '浙江区域请求耗时最高，建议联动杭州银行网点链路继续下钻。' : '点击地图区域可切换查看对应链路耗时。'}
        </div>
      </div>
    </div>
  )
}
