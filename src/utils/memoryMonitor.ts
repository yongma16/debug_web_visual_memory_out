import type { MemoryDataPoint } from '../types'

interface PerformanceMemory {
  usedJSHeapSize: number
  totalJSHeapSize: number
  jsHeapSizeLimit: number
}

interface PerformanceWithMemory extends Performance {
  memory?: PerformanceMemory
}

/** 是否支持 performance.memory (仅 Chromium 浏览器支持) */
export function isMemorySupported(): boolean {
  return !!(performance as PerformanceWithMemory).memory
}

/** 获取当前内存快照 */
export function getMemorySnapshot(): MemoryDataPoint | null {
  const perf = performance as PerformanceWithMemory
  if (!perf.memory) return null

  const now = new Date()
  return {
    time: `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`,
    usedJSHeapSize: +(perf.memory.usedJSHeapSize / 1024 / 1024).toFixed(2),
    totalJSHeapSize: +(perf.memory.totalJSHeapSize / 1024 / 1024).toFixed(2),
    jsHeapSizeLimit: +(perf.memory.jsHeapSizeLimit / 1024 / 1024).toFixed(2),
  }
}

/** 将字节数格式化为人类可读的大小 */
export function formatBytes(mb: number): string {
  if (mb < 1024) return `${mb.toFixed(1)} MB`
  return `${(mb / 1024).toFixed(2)} GB`
}
