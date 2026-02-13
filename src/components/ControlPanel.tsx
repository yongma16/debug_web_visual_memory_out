import { Card, Button, InputNumber, Space, Slider, Tooltip, Divider, Typography, Alert } from 'antd'
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  ReloadOutlined,
  RocketOutlined,
} from '@ant-design/icons'
import type { PushConfig } from '../types'

const { Text } = Typography

interface Props {
  config: PushConfig
  onConfigChange: (c: Partial<PushConfig>) => void
  running: boolean
  onStart: () => void
  onPause: () => void
  onReset: () => void
}

/** 预设场景 */
const PRESETS: { label: string; desc: string; config: PushConfig }[] = [
  {
    label: '慢速 (演示)',
    desc: '小批量推送，便于观察',
    config: { batchSize: 10, interval: 2000, payloadSizeKB: 5, snapshotPoints: 100 },
  },
  {
    label: '中速 (典型问题)',
    desc: '~10分钟内存超 1 GB',
    config: { batchSize: 50, interval: 500, payloadSizeKB: 20, snapshotPoints: 500 },
  },
  {
    label: '快速 (极端)',
    desc: '几分钟即崩溃',
    config: { batchSize: 200, interval: 200, payloadSizeKB: 50, snapshotPoints: 1000 },
  },
]

export default function ControlPanel({
  config,
  onConfigChange,
  running,
  onStart,
  onPause,
  onReset,
}: Props) {
  return (
    <Card
      title="控制面板"
      size="small"
      style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
      styles={{ body: { flex: 1, overflow: 'auto' } }}
    >
      {/* 场景预设 */}
      <div style={{ marginBottom: 12 }}>
        <Text type="secondary" style={{ fontSize: 12 }}>场景预设</Text>
        <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
          {PRESETS.map(p => (
            <Tooltip key={p.label} title={p.desc}>
              <Button
                size="small"
                icon={<RocketOutlined />}
                onClick={() => onConfigChange(p.config)}
                disabled={running}
              >
                {p.label}
              </Button>
            </Tooltip>
          ))}
        </div>
      </div>

      <Divider style={{ margin: '8px 0' }} />

      {/* 参数调整 */}
      <div style={{ marginBottom: 8 }}>
        <Text type="secondary" style={{ fontSize: 12 }}>每批推送数量</Text>
        <Slider
          min={1}
          max={500}
          value={config.batchSize}
          onChange={v => onConfigChange({ batchSize: v })}
          disabled={running}
        />
        <InputNumber
          size="small"
          min={1}
          max={500}
          value={config.batchSize}
          onChange={v => v && onConfigChange({ batchSize: v })}
          disabled={running}
          style={{ width: '100%' }}
          addonAfter="条"
        />
      </div>

      <div style={{ marginBottom: 8 }}>
        <Text type="secondary" style={{ fontSize: 12 }}>推送间隔</Text>
        <Slider
          min={100}
          max={5000}
          step={100}
          value={config.interval}
          onChange={v => onConfigChange({ interval: v })}
          disabled={running}
        />
        <InputNumber
          size="small"
          min={100}
          max={5000}
          step={100}
          value={config.interval}
          onChange={v => v && onConfigChange({ interval: v })}
          disabled={running}
          style={{ width: '100%' }}
          addonAfter="ms"
        />
      </div>

      <div style={{ marginBottom: 8 }}>
        <Text type="secondary" style={{ fontSize: 12 }}>Payload 大小</Text>
        <Slider
          min={1}
          max={200}
          value={config.payloadSizeKB}
          onChange={v => onConfigChange({ payloadSizeKB: v })}
          disabled={running}
        />
        <InputNumber
          size="small"
          min={1}
          max={200}
          value={config.payloadSizeKB}
          onChange={v => v && onConfigChange({ payloadSizeKB: v })}
          disabled={running}
          style={{ width: '100%' }}
          addonAfter="KB/条"
        />
      </div>

      <div style={{ marginBottom: 12 }}>
        <Text type="secondary" style={{ fontSize: 12 }}>历史快照点数</Text>
        <Slider
          min={10}
          max={5000}
          step={10}
          value={config.snapshotPoints}
          onChange={v => onConfigChange({ snapshotPoints: v })}
          disabled={running}
        />
        <InputNumber
          size="small"
          min={10}
          max={5000}
          step={10}
          value={config.snapshotPoints}
          onChange={v => v && onConfigChange({ snapshotPoints: v })}
          disabled={running}
          style={{ width: '100%' }}
          addonAfter="点"
        />
      </div>

      <Divider style={{ margin: '8px 0' }} />

      {/* 操作按钮 */}
      <Space style={{ width: '100%', justifyContent: 'center' }}>
        {!running ? (
          <Button type="primary" icon={<PlayCircleOutlined />} onClick={onStart} size="large">
            开始推送
          </Button>
        ) : (
          <Button danger icon={<PauseCircleOutlined />} onClick={onPause} size="large">
            暂停
          </Button>
        )}
        <Button icon={<ReloadOutlined />} onClick={onReset} size="large">
          重置
        </Button>
      </Space>

      <Alert
        message="注意"
        description="此演示会持续分配内存直到页面崩溃，请在非生产环境中使用。"
        type="warning"
        showIcon
        style={{ marginTop: 12, fontSize: 12 }}
      />
    </Card>
  )
}
