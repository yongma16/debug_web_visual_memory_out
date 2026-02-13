/** 单条后台推送的数据记录 */
export interface DataRecord {
  id: string
  timestamp: number
  /** 设备名称 */
  deviceName: string
  /** 温度 */
  temperature: number
  /** 湿度 */
  humidity: number
  /** CPU 使用率 */
  cpuUsage: number
  /** 内存使用率 */
  memoryUsage: number
  /** 网络流量 (KB/s) */
  networkTraffic: number
  /** 磁盘 IO (MB/s) */
  diskIO: number
  /** 状态：正常 / 告警 / 故障 */
  status: 'normal' | 'warning' | 'error'
  /** 附带的大体积 payload，模拟真实业务中未清理的冗余数据 */
  payload: string
  /** 嵌套的历史快照，模拟深拷贝未释放 */
  historySnapshots: number[]
}

/** 内存监控数据点 */
export interface MemoryDataPoint {
  time: string
  usedJSHeapSize: number   // MB
  totalJSHeapSize: number  // MB
  jsHeapSizeLimit: number  // MB
}

/** 推送速度配置 */
export interface PushConfig {
  /** 每批推送的记录数 */
  batchSize: number
  /** 推送间隔 (ms) */
  interval: number
  /** 每条记录携带的额外 payload 大小 (KB) */
  payloadSizeKB: number
  /** 每条记录的历史快照点数 */
  snapshotPoints: number
}
