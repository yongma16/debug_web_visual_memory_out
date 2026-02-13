import { Card, Statistic, Row, Col, Progress } from 'antd'
import {
  DatabaseOutlined,
  ClockCircleOutlined,
  ThunderboltOutlined,
  WarningOutlined,
} from '@ant-design/icons'
import type { MemoryDataPoint } from '../types'
import { formatBytes } from '../utils/memoryMonitor'

interface Props {
  totalRecords: number
  elapsedSeconds: number
  memorySnapshot: MemoryDataPoint | null
  batchPerSecond: number
}

export default function StatsPanel({ totalRecords, elapsedSeconds, memorySnapshot, batchPerSecond }: Props) {
  const used = memorySnapshot?.usedJSHeapSize ?? 0
  const limit = memorySnapshot?.jsHeapSizeLimit ?? 4096
  const usagePercent = +((used / limit) * 100).toFixed(1)

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m}分${sec.toString().padStart(2, '0')}秒`
  }

  const getMemoryStatus = () => {
    if (used > 4096) return { color: '#ff4d4f', text: '即将崩溃！' }
    if (used > 2048) return { color: '#ff4d4f', text: '极度危险' }
    if (used > 1024) return { color: '#faad14', text: '内存告警' }
    if (used > 512) return { color: '#fa8c16', text: '偏高' }
    return { color: '#52c41a', text: '正常' }
  }

  const memStatus = getMemoryStatus()

  return (
    <Row gutter={[12, 12]}>
      <Col span={6}>
        <Card size="small" style={{ height: '100%' }}>
          <Statistic
            title="累计数据量"
            value={totalRecords}
            prefix={<DatabaseOutlined />}
            valueStyle={{ color: totalRecords > 50000 ? '#ff4d4f' : '#1890ff' }}
            suffix="条"
          />
        </Card>
      </Col>
      <Col span={6}>
        <Card size="small" style={{ height: '100%' }}>
          <Statistic
            title="运行时间"
            value={formatTime(elapsedSeconds)}
            prefix={<ClockCircleOutlined />}
          />
        </Card>
      </Col>
      <Col span={6}>
        <Card size="small" style={{ height: '100%' }}>
          <Statistic
            title="推送速率"
            value={batchPerSecond}
            prefix={<ThunderboltOutlined />}
            suffix="条/秒"
            valueStyle={{ color: '#722ed1' }}
          />
        </Card>
      </Col>
      <Col span={6}>
        <Card size="small" style={{ height: '100%' }}>
          <div style={{ marginBottom: 4, color: '#666', fontSize: 13 }}>
            <WarningOutlined /> 内存使用
          </div>
          <div style={{ fontSize: 20, fontWeight: 'bold', color: memStatus.color }}>
            {formatBytes(used)}
          </div>
          <Progress
            percent={usagePercent}
            status={used > 2048 ? 'exception' : used > 1024 ? 'active' : 'normal'}
            strokeColor={memStatus.color}
            size="small"
          />
          <div style={{ fontSize: 12, color: memStatus.color, marginTop: 2 }}>
            {memStatus.text} ({usagePercent}%)
          </div>
        </Card>
      </Col>
    </Row>
  )
}
