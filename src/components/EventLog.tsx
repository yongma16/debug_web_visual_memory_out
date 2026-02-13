import { useEffect, useRef } from 'react'

export interface LogEntry {
  time: string
  type: 'info' | 'warn' | 'error'
  message: string
}

interface Props {
  logs: LogEntry[]
}

const typeStyles: Record<LogEntry['type'], React.CSSProperties> = {
  info: { color: '#1890ff' },
  warn: { color: '#faad14' },
  error: { color: '#ff4d4f', fontWeight: 'bold' },
}

export default function EventLog({ logs }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight
    }
  }, [logs])

  return (
    <div
      ref={containerRef}
      style={{
        height: '100%',
        overflow: 'auto',
        fontFamily: 'Consolas, monospace',
        fontSize: 12,
        lineHeight: 1.6,
        padding: '4px 8px',
        background: '#1e1e1e',
        color: '#d4d4d4',
        borderRadius: 4,
      }}
    >
      {logs.map((log, i) => (
        <div key={i}>
          <span style={{ color: '#888' }}>[{log.time}]</span>{' '}
          <span style={typeStyles[log.type]}>
            [{log.type.toUpperCase()}]
          </span>{' '}
          {log.message}
        </div>
      ))}
      {logs.length === 0 && (
        <div style={{ color: '#666', textAlign: 'center', paddingTop: 20 }}>
          等待开始...
        </div>
      )}
    </div>
  )
}
