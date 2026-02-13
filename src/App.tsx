import { useState, useCallback, useRef, useEffect } from 'react'
import { Layout, Typography, ConfigProvider, theme } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import MemoryChart from './components/MemoryChart'
import DataTable from './components/DataTable'
import StatsPanel from './components/StatsPanel'
import ControlPanel from './components/ControlPanel'
import EventLog from './components/EventLog'
import type { LogEntry } from './components/EventLog'
import type { DataRecord, MemoryDataPoint, PushConfig } from './types'
import { generateBatch, estimateBatchSizeMB } from './utils/dataGenerator'
import { getMemorySnapshot, isMemorySupported } from './utils/memoryMonitor'

const { Header, Content } = Layout

const DEFAULT_CONFIG: PushConfig = {
  batchSize: 50,
  interval: 500,
  payloadSizeKB: 20,
  snapshotPoints: 500,
}

/**
 * 核心演示逻辑：
 * - 模拟后台不断推送数据
 * - 所有数据 push 进一个不断增长的数组，永不释放
 * - 大字符串 payload + 大数组 historySnapshots 加速内存膨胀
 * - ~10 分钟后内存从初始几十 MB 增长到 1 GB+
 * - 继续运行约 10 分钟后增长到 4 GB，Chrome tab 崩溃
 */
export default function App() {
  // --- 数据存储 (故意不清理，就是为了演示内存泄露) ---
  const allDataRef = useRef<DataRecord[]>([])

  // --- 状态 ---
  const [displayData, setDisplayData] = useState<DataRecord[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [memoryHistory, setMemoryHistory] = useState<MemoryDataPoint[]>([])
  const [config, setConfig] = useState<PushConfig>(DEFAULT_CONFIG)
  const [running, setRunning] = useState(false)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [logs, setLogs] = useState<LogEntry[]>([])

  // --- Refs ---
  const pushTimerRef = useRef<ReturnType<typeof setInterval>>()
  const memoryTimerRef = useRef<ReturnType<typeof setInterval>>()
  const elapsedTimerRef = useRef<ReturnType<typeof setInterval>>()
  const configRef = useRef(config)
  configRef.current = config

  const getNow = () => {
    const now = new Date()
    return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`
  }

  const addLog = useCallback((type: LogEntry['type'], message: string) => {
    setLogs(prev => {
      const next = [...prev, { time: getNow(), type, message }]
      // 保留最近 500 条日志
      return next.length > 500 ? next.slice(-500) : next
    })
  }, [])

  /** 执行一次推送 */
  const doPush = useCallback(() => {
    const cfg = configRef.current
    const batch = generateBatch(cfg)

    // 故意不释放！所有数据堆积在 allDataRef 中
    allDataRef.current.push(...batch)

    const total = allDataRef.current.length
    // 只取最新 200 条用于表格显示
    const recent = allDataRef.current.slice(-200)

    setDisplayData(recent)
    setTotalCount(total)

    // 内存里程碑日志
    const sizeMB = estimateBatchSizeMB(cfg)
    if (total % 1000 === 0) {
      addLog('info', `已累计接收 ${total.toLocaleString()} 条数据，本批 ~${sizeMB.toFixed(1)} MB`)
    }
  }, [addLog])

  /** 采集内存快照 */
  const sampleMemory = useCallback(() => {
    const snap = getMemorySnapshot()
    if (!snap) return

    setMemoryHistory(prev => {
      const next = [...prev, snap]
      return next.length > 300 ? next.slice(-300) : next
    })

    // 内存告警
    if (snap.usedJSHeapSize > 3500) {
      addLog('error', `内存已达 ${(snap.usedJSHeapSize / 1024).toFixed(2)} GB — 页面即将崩溃！`)
    } else if (snap.usedJSHeapSize > 2048) {
      addLog('error', `内存已达 ${(snap.usedJSHeapSize / 1024).toFixed(2)} GB — 极度危险！`)
    } else if (snap.usedJSHeapSize > 1024) {
      addLog('warn', `内存已超过 1 GB (${(snap.usedJSHeapSize / 1024).toFixed(2)} GB)`)
    }
  }, [addLog])

  /** 开始推送 */
  const handleStart = useCallback(() => {
    setRunning(true)
    addLog('info', '开始模拟后台数据推送...')
    addLog('info', `配置：每 ${config.interval}ms 推送 ${config.batchSize} 条，Payload ${config.payloadSizeKB}KB/条`)

    // 立即执行一次
    doPush()
    sampleMemory()

    // 定时推送数据
    pushTimerRef.current = setInterval(doPush, config.interval)

    // 定时采集内存
    memoryTimerRef.current = setInterval(sampleMemory, 2000)

    // 计时器
    elapsedTimerRef.current = setInterval(() => {
      setElapsedSeconds(prev => prev + 1)
    }, 1000)
  }, [config, doPush, sampleMemory, addLog])

  /** 暂停推送 */
  const handlePause = useCallback(() => {
    setRunning(false)
    clearInterval(pushTimerRef.current)
    clearInterval(memoryTimerRef.current)
    clearInterval(elapsedTimerRef.current)
    addLog('warn', `推送已暂停，内存中持有 ${allDataRef.current.length.toLocaleString()} 条数据`)
  }, [addLog])

  /** 重置 */
  const handleReset = useCallback(() => {
    handlePause()
    allDataRef.current = []
    setDisplayData([])
    setTotalCount(0)
    setMemoryHistory([])
    setElapsedSeconds(0)
    setLogs([])
    addLog('info', '已重置。注意：已分配的内存需要等待 GC 回收，可能不会立即下降。')
  }, [handlePause, addLog])

  const handleConfigChange = useCallback((partial: Partial<PushConfig>) => {
    setConfig(prev => ({ ...prev, ...partial }))
  }, [])

  // 清理定时器
  useEffect(() => {
    return () => {
      clearInterval(pushTimerRef.current)
      clearInterval(memoryTimerRef.current)
      clearInterval(elapsedTimerRef.current)
    }
  }, [])

  const batchPerSecond = running
    ? Math.round(config.batchSize * (1000 / config.interval))
    : 0

  const lastMemory = memoryHistory.length > 0 ? memoryHistory[memoryHistory.length - 1] : null

  return (
    <ConfigProvider locale={zhCN} theme={{ algorithm: theme.defaultAlgorithm }}>
      <Layout style={{ minHeight: '100vh' }}>
        <Header
          style={{
            background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            height: 56,
          }}
        >
          <Typography.Title level={4} style={{ margin: 0, color: '#fff' }}>
            前端大数据性能问题演示
          </Typography.Title>
          <Typography.Text style={{ color: 'rgba(255,255,255,0.65)', fontSize: 13 }}>
            模拟后台持续推送数据 → 内存持续增长 → 页面崩溃
            {!isMemorySupported() && (
              <span style={{ color: '#ff4d4f', marginLeft: 12 }}>
                (当前浏览器不支持 performance.memory，请使用 Chrome)
              </span>
            )}
          </Typography.Text>
        </Header>

        <Content style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* 顶部统计 */}
          <StatsPanel
            totalRecords={totalCount}
            elapsedSeconds={elapsedSeconds}
            memorySnapshot={lastMemory}
            batchPerSecond={batchPerSecond}
          />

          {/* 主体区域 */}
          <div style={{ display: 'flex', gap: 12, flex: 1, minHeight: 0 }}>
            {/* 左侧控制面板 */}
            <div style={{ width: 300, flexShrink: 0 }}>
              <ControlPanel
                config={config}
                onConfigChange={handleConfigChange}
                running={running}
                onStart={handleStart}
                onPause={handlePause}
                onReset={handleReset}
              />
            </div>

            {/* 右侧内容区 */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
              {/* 内存图表 */}
              <div
                style={{
                  height: 280,
                  background: '#fff',
                  borderRadius: 8,
                  padding: '12px 12px 4px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                }}
              >
                <Typography.Text strong style={{ fontSize: 13 }}>
                  内存使用趋势 (实时)
                </Typography.Text>
                <div style={{ height: 'calc(100% - 24px)' }}>
                  <MemoryChart data={memoryHistory} />
                </div>
              </div>

              {/* 数据表格 */}
              <div
                style={{
                  flex: 1,
                  background: '#fff',
                  borderRadius: 8,
                  padding: 12,
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  minHeight: 300,
                }}
              >
                <Typography.Text strong style={{ fontSize: 13 }}>
                  实时数据流 (后台推送)
                </Typography.Text>
                <DataTable data={displayData} totalCount={totalCount} />
              </div>

              {/* 事件日志 */}
              <div
                style={{
                  height: 160,
                  background: '#fff',
                  borderRadius: 8,
                  padding: 12,
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                }}
              >
                <Typography.Text strong style={{ fontSize: 13 }}>
                  事件日志
                </Typography.Text>
                <div style={{ height: 'calc(100% - 24px)', marginTop: 4 }}>
                  <EventLog logs={logs} />
                </div>
              </div>
            </div>
          </div>
        </Content>
      </Layout>
    </ConfigProvider>
  )
}
