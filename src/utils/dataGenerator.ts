import type { DataRecord, PushConfig } from '../types'

const DEVICE_NAMES = [
  '服务器-A01', '服务器-A02', '服务器-B01', '服务器-B02',
  '网关-GW01', '网关-GW02', '数据库-DB01', '数据库-DB02',
  '缓存-RD01', '缓存-RD02', '负载均衡-LB01', '存储-ST01',
]

const STATUSES: DataRecord['status'][] = ['normal', 'normal', 'normal', 'warning', 'error']

let idCounter = 0

/** 生成一条随机的监控数据记录 */
function generateSingleRecord(payloadSizeKB: number, snapshotPoints: number): DataRecord {
  idCounter++
  const status = STATUSES[Math.floor(Math.random() * STATUSES.length)]

  return {
    id: `REC-${Date.now()}-${idCounter}`,
    timestamp: Date.now(),
    deviceName: DEVICE_NAMES[Math.floor(Math.random() * DEVICE_NAMES.length)],
    temperature: +(20 + Math.random() * 60).toFixed(1),
    humidity: +(30 + Math.random() * 50).toFixed(1),
    cpuUsage: +(Math.random() * 100).toFixed(1),
    memoryUsage: +(Math.random() * 100).toFixed(1),
    networkTraffic: +(Math.random() * 10000).toFixed(2),
    diskIO: +(Math.random() * 500).toFixed(2),
    status,
    // 故意生成大字符串，模拟后台返回的冗余 payload，不断堆积
    payload: generateLargePayload(payloadSizeKB),
    // 故意生成大数组，模拟历史快照深拷贝
    historySnapshots: Array.from({ length: snapshotPoints }, () => Math.random() * 1000),
  }
}

/** 生成指定大小的字符串 payload */
function generateLargePayload(sizeKB: number): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  const targetLength = sizeKB * 1024
  let result = ''
  // 用循环拼接，避免一次性分配
  const block = chars.repeat(100) // ~6200 chars
  while (result.length < targetLength) {
    result += block
  }
  return result.slice(0, targetLength)
}

/** 批量生成数据 */
export function generateBatch(config: PushConfig): DataRecord[] {
  const batch: DataRecord[] = []
  for (let i = 0; i < config.batchSize; i++) {
    batch.push(generateSingleRecord(config.payloadSizeKB, config.snapshotPoints))
  }
  return batch
}

/** 估算单批数据的近似大小 (MB) */
export function estimateBatchSizeMB(config: PushConfig): number {
  const perRecord = config.payloadSizeKB + (config.snapshotPoints * 8) / 1024 + 0.5 // KB
  return (perRecord * config.batchSize) / 1024
}
