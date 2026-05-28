import { useState, Fragment } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card } from '@heroui/react/card'
import { Chip } from '@heroui/react/chip'
import { pipelineNodes, pipelineEdges, pipelineStats } from '../data/pipelineData'
import type { PipelineNode } from '../data/pipelineData'

const layerOrder = ['device', 'collection', 'transport', 'process', 'storage', 'application'] as const

const layerLabel: Record<string, string> = {
  device: '设备层',
  collection: '采集层',
  transport: '传输层',
  process: '处理层',
  storage: '存储层',
  application: '应用层',
}

const layerColor: Record<string, string> = {
  device: 'border-blue-600 bg-blue-50',
  collection: 'border-indigo-600 bg-indigo-50',
  transport: 'border-purple-600 bg-purple-50',
  process: 'border-orange-600 bg-orange-50',
  storage: 'border-cyan-600 bg-cyan-50',
  application: 'border-green-600 bg-green-50',
}

const layerBadge: Record<string, string> = {
  device: 'bg-blue-100 text-blue-700',
  collection: 'bg-indigo-100 text-indigo-700',
  transport: 'bg-purple-100 text-purple-700',
  process: 'bg-orange-100 text-orange-700',
  storage: 'bg-cyan-100 text-cyan-700',
  application: 'bg-green-100 text-green-700',
}

const statusDot: Record<string, string> = {
  healthy: 'bg-green-400',
  degraded: 'bg-orange-400 animate-pulse',
  error: 'bg-red-500 animate-pulse',
}

const statusLabel: Record<string, string> = {
  healthy: '正常',
  degraded: '降级',
  error: '故障',
}

const statusChipColor: Record<string, 'success' | 'warning' | 'danger'> = {
  healthy: 'success',
  degraded: 'warning',
  error: 'danger',
}

// Group nodes by layer
const nodesByLayer: Record<string, typeof pipelineNodes> = {}
for (const layer of layerOrder) {
  nodesByLayer[layer] = pipelineNodes.filter((n) => n.layer === layer)
}

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.28, ease: 'easeOut' as const } },
}

function NodeCard({ node, selected, onClick }: { node: PipelineNode; selected: boolean; onClick: () => void }) {
  return (
    <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.15 }}>
      <button onClick={onClick} className="w-full text-left">
        <Card
          className={`border-2 ${layerColor[node.layer]} ${
            selected
              ? 'ring-2 ring-skin-primary ring-offset-2 ring-offset-white'
              : ''
          }`}
        >
          <Card.Content className="p-3">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-bold text-[#172634] leading-tight">{node.name}</span>
              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${statusDot[node.status]}`}></span>
            </div>
            <div className="text-xs text-[#6f7782]">{node.nameEn}</div>
            <div className="mt-1.5">
              <Chip size="sm" color={statusChipColor[node.status]} variant="soft">
                {statusLabel[node.status]}
              </Chip>
            </div>
          </Card.Content>
        </Card>
      </button>
    </motion.div>
  )
}

function Arrow({ protocol, latencyMs, status }: { label?: string; protocol: string; latencyMs: number; status: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-0.5 flex-shrink-0">
      <div className="flex items-center gap-1">
        <div className={`h-px w-8 ${status === 'healthy' ? 'bg-[rgba(174,174,174,0.45)]' : 'bg-orange-500'}`}></div>
        <div className={`text-base leading-none ${status === 'healthy' ? 'text-[#6f7782]' : 'text-orange-500'}`}>▶</div>
      </div>
      <div className="text-center">
        <div className="text-xs text-[#6f7782] whitespace-nowrap">{protocol}</div>
        <div className={`text-xs whitespace-nowrap ${latencyMs > 100 ? 'text-orange-400' : 'text-[#6f7782]'}`}>
          {latencyMs}ms
        </div>
      </div>
    </div>
  )
}

export default function PipelineView() {
  const [selectedNode, setSelectedNode] = useState<PipelineNode | null>(null)

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-[#172634]">数据采集链路</h1>
        <p className="text-sm text-[#6f7782] mt-0.5">端到端全链路拓扑：OpenHarmony 终端 → Agent+RUM → 本地缓冲 → 接入网关(mTLS) → 流式处理 / 告警引擎 → 存储 → 运维大屏</p>
      </div>

      {/* E2E stats */}
      <motion.div
        className="grid grid-cols-4 gap-4"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        <motion.div variants={itemVariants}>
          <Card className="bg-white border border-[rgba(174,174,174,0.45)]">
            <Card.Content className="p-4">
              <div className="text-xs text-[#6f7782] mb-1">端到端延迟</div>
              <div className="text-2xl font-bold text-[#172634]">
                {pipelineStats.e2eLatencyMs}
                <span className="text-sm font-normal text-[#6f7782] ml-1">ms</span>
              </div>
              <div className="text-xs text-[#a7b1be] mt-1">设备采集 → 大屏展示</div>
            </Card.Content>
          </Card>
        </motion.div>
        <motion.div variants={itemVariants}>
          <Card className="bg-white border border-[rgba(174,174,174,0.45)]">
            <Card.Content className="p-4">
              <div className="text-xs text-[#6f7782] mb-1">数据丢失率</div>
              <div className="text-2xl font-bold text-green-500">
                {pipelineStats.dataLossRate.toFixed(2)}
                <span className="text-sm font-normal text-[#6f7782] ml-1">%</span>
              </div>
              <div className="text-xs text-[#a7b1be] mt-1">过去 24h</div>
            </Card.Content>
          </Card>
        </motion.div>
        <motion.div variants={itemVariants}>
          <Card className="bg-white border border-[rgba(174,174,174,0.45)]">
            <Card.Content className="p-4">
              <div className="text-xs text-[#6f7782] mb-1">平台可用率</div>
              <div className="text-2xl font-bold text-green-500">
                {pipelineStats.uptimePct}
                <span className="text-sm font-normal text-[#6f7782] ml-1">%</span>
              </div>
              <div className="text-xs text-[#a7b1be] mt-1">近 30 天 SLA</div>
            </Card.Content>
          </Card>
        </motion.div>
        <motion.div variants={itemVariants}>
          <Card className="bg-white border border-[rgba(174,174,174,0.45)]">
            <Card.Content className="p-4">
              <div className="text-xs text-[#6f7782] mb-1">今日数据点</div>
              <div className="text-2xl font-bold text-[#172634]">
                {(pipelineStats.dailyDataPoints / 10000).toFixed(0)}
                <span className="text-sm font-normal text-[#6f7782] ml-1">万</span>
              </div>
              <div className="text-xs text-[#a7b1be] mt-1">写入时序数据库</div>
            </Card.Content>
          </Card>
        </motion.div>
      </motion.div>

      {/* Pipeline topology */}
      <Card className="bg-white border border-[rgba(174,174,174,0.45)]">
        <Card.Content className="p-5">
          <div className="flex items-start w-full">
            {layerOrder.map((layer, li) => {
              const isLast = li === layerOrder.length - 1
              const nextLayer = isLast ? null : layerOrder[li + 1]
              const edge = nextLayer
                ? pipelineEdges.find((e) =>
                    nodesByLayer[layer].map((n) => n.id).includes(e.from) &&
                    nodesByLayer[nextLayer].map((n) => n.id).includes(e.to)
                  )
                : null
              return (
                <Fragment key={layer}>
                  {/* Layer column */}
                  <div className="flex flex-col gap-2 flex-1 min-w-0">
                    <div className={`text-xs font-semibold px-2 py-0.5 rounded text-center ${layerBadge[layer]}`}>
                      {layerLabel[layer]}
                    </div>
                    <div className="flex flex-col gap-2">
                      {nodesByLayer[layer].map((node) => (
                        <NodeCard
                          key={node.id}
                          node={node}
                          selected={selectedNode?.id === node.id}
                          onClick={() => setSelectedNode(selectedNode?.id === node.id ? null : node)}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Layer arrow */}
                  {!isLast && (
                    <div className="flex-shrink-0 flex items-start pt-6">
                      {edge ? (
                        <Arrow
                          label={edge.throughput}
                          protocol={edge.protocol}
                          latencyMs={edge.latencyMs}
                          status={edge.status}
                        />
                      ) : (
                        <div className="w-10" />
                      )}
                    </div>
                  )}
                </Fragment>
              )
            })}
          </div>
        </Card.Content>
      </Card>

      {/* Node detail panel */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div
            key={selectedNode.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Card className={`border-2 ${layerColor[selectedNode.layer]}`}>
              <Card.Content className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-bold text-[#172634]">{selectedNode.name}</h2>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${layerBadge[selectedNode.layer]}`}>
                        {layerLabel[selectedNode.layer]}
                      </span>
                      <Chip size="sm" color={statusChipColor[selectedNode.status]} variant="soft">
                        {statusLabel[selectedNode.status]}
                      </Chip>
                    </div>
                    <p className="text-sm text-[#6f7782] mt-1 max-w-2xl">{selectedNode.description}</p>
                  </div>
                  <button
                    onClick={() => setSelectedNode(null)}
                    aria-label="关闭"
                    className="text-[#6f7782] hover:text-[#172634] ml-4 flex-shrink-0 p-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1677ff]"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-3">
                  {selectedNode.metrics.map((m) => (
                    <div key={m.label} className="bg-[#FAFAFA] rounded-lg p-3">
                      <div className="text-xs text-[#a7b1be] mb-1">{m.label}</div>
                      <div className={`text-xl font-bold ${m.warn ? 'text-orange-400' : 'text-[#172634]'}`}>
                        {m.value}
                        {m.unit && <span className="text-xs font-normal text-[#6f7782] ml-1">{m.unit}</span>}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Related edges */}
                <div className="mt-3">
                  <div className="text-xs text-[#a7b1be] mb-2">关联链路</div>
                  <div className="flex flex-wrap gap-2">
                    {pipelineEdges
                      .filter((e) => e.from === selectedNode.id || e.to === selectedNode.id)
                      .map((e) => {
                        const fromNode = pipelineNodes.find((n) => n.id === e.from)
                        const toNode = pipelineNodes.find((n) => n.id === e.to)
                        return (
                          <div
                            key={`${e.from}→${e.to}`}
                            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border ${
                              e.status === 'healthy'
                                ? 'border-[rgba(174,174,174,0.45)] bg-[#FAFAFA] text-[#172634]'
                                : 'border-orange-300 bg-orange-50 text-orange-700'
                            }`}
                          >
                            <span className="text-[#6f7782]">{fromNode?.name}</span>
                            <span className="text-[#a7b1be]">→</span>
                            <span className="text-[#6f7782]">{toNode?.name}</span>
                            <span className="text-[#a7b1be] ml-1">·</span>
                            <span>{e.protocol}</span>
                            <span className="text-[#a7b1be]">·</span>
                            <span className={e.latencyMs > 100 ? 'text-orange-400' : 'text-green-400'}>{e.latencyMs}ms</span>
                          </div>
                        )
                      })}
                  </div>
                </div>
              </Card.Content>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edge table */}
      <Card className="bg-white border border-[rgba(174,174,174,0.45)] overflow-hidden">
        <Card.Content className="p-0">
          <div className="px-5 py-3 border-b border-[rgba(174,174,174,0.45)]">
            <span className="text-sm font-semibold text-[#172634]">链路明细</span>
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="text-[#6f7782] border-b border-[rgba(174,174,174,0.45)] bg-[#FAFAFA]">
                <th className="px-5 py-2 text-left font-normal">上游节点</th>
                <th className="px-3 py-2 text-left font-normal">下游节点</th>
                <th className="px-3 py-2 text-left font-normal">协议</th>
                <th className="px-3 py-2 text-left font-normal">吞吐量</th>
                <th className="px-3 py-2 text-left font-normal">延迟</th>
                <th className="px-3 py-2 text-left font-normal">状态</th>
              </tr>
            </thead>
            <tbody>
              {pipelineEdges.map((e) => {
                const fromNode = pipelineNodes.find((n) => n.id === e.from)
                const toNode = pipelineNodes.find((n) => n.id === e.to)
                return (
                  <tr key={`${e.from}→${e.to}`} className="border-b border-[rgba(174,174,174,0.25)]">
                    <td className="px-5 py-2.5 text-[#172634]">{fromNode?.name}</td>
                    <td className="px-3 py-2.5 text-[#172634]">{toNode?.name}</td>
                    <td className="px-3 py-2.5 text-[#6f7782] font-mono">{e.protocol}</td>
                    <td className="px-3 py-2.5 text-[#6f7782]">{e.throughput}</td>
                    <td className={`px-3 py-2.5 font-mono ${e.latencyMs > 100 ? 'text-orange-400' : 'text-[#6f7782]'}`}>
                      {e.latencyMs}ms
                    </td>
                    <td className="px-3 py-2.5">
                      <Chip
                        size="sm"
                        color={e.status === 'healthy' ? 'success' : 'warning'}
                        variant="soft"
                      >
                        {e.status === 'healthy' ? '正常' : '降级'}
                      </Chip>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Card.Content>
      </Card>
    </div>
  )
}
