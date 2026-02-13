import { Table, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import type { DataRecord } from '../types'

interface Props {
  data: DataRecord[]
  totalCount: number
}

const statusMap = {
  normal: { color: 'green', text: '正常' },
  warning: { color: 'orange', text: '告警' },
  error: { color: 'red', text: '故障' },
}

const columns: ColumnsType<DataRecord> = [
  {
    title: '#',
    width: 60,
    render: (_v, _r, i) => i + 1,
    fixed: 'left',
  },
  {
    title: '设备名称',
    dataIndex: 'deviceName',
    width: 130,
    fixed: 'left',
  },
  {
    title: '状态',
    dataIndex: 'status',
    width: 80,
    render: (s: DataRecord['status']) => (
      <Tag color={statusMap[s].color}>{statusMap[s].text}</Tag>
    ),
  },
  {
    title: '温度 (°C)',
    dataIndex: 'temperature',
    width: 100,
    render: (v: number) => <span style={{ color: v > 60 ? '#ff4d4f' : undefined }}>{v}</span>,
  },
  {
    title: '湿度 (%)',
    dataIndex: 'humidity',
    width: 90,
  },
  {
    title: 'CPU (%)',
    dataIndex: 'cpuUsage',
    width: 90,
    render: (v: number) => <span style={{ color: v > 80 ? '#ff4d4f' : undefined }}>{v}</span>,
  },
  {
    title: '内存 (%)',
    dataIndex: 'memoryUsage',
    width: 90,
    render: (v: number) => <span style={{ color: v > 80 ? '#ff4d4f' : undefined }}>{v}</span>,
  },
  {
    title: '网络 (KB/s)',
    dataIndex: 'networkTraffic',
    width: 120,
  },
  {
    title: '磁盘 IO (MB/s)',
    dataIndex: 'diskIO',
    width: 130,
  },
  {
    title: '时间',
    dataIndex: 'timestamp',
    width: 180,
    render: (t: number) => new Date(t).toLocaleString('zh-CN'),
  },
  {
    title: 'Payload 大小',
    dataIndex: 'payload',
    width: 120,
    render: (p: string) => `${(p.length / 1024).toFixed(0)} KB`,
  },
  {
    title: '快照点数',
    dataIndex: 'historySnapshots',
    width: 100,
    render: (arr: number[]) => arr.length,
  },
]

export default function DataTable({ data, totalCount }: Props) {
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '8px 0', color: '#666', fontSize: 13 }}>
        表格显示最近 200 条（内存中共持有 <b style={{ color: '#ff4d4f' }}>{totalCount.toLocaleString()}</b> 条未释放）
      </div>
      <div style={{ flex: 1, overflow: 'hidden' }}>
        <Table<DataRecord>
          columns={columns}
          dataSource={data}
          rowKey="id"
          size="small"
          pagination={false}
          scroll={{ x: 1300, y: 320 }}
          sticky
        />
      </div>
    </div>
  )
}
