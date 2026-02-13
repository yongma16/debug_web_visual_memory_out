import ReactEChartsCore from 'echarts-for-react/lib/core'
import * as echarts from 'echarts/core'
import { LineChart } from 'echarts/charts'
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  MarkLineComponent,
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { MemoryDataPoint } from '../types'
import { formatBytes } from '../utils/memoryMonitor'

echarts.use([LineChart, GridComponent, TooltipComponent, LegendComponent, MarkLineComponent, CanvasRenderer])

interface Props {
  data: MemoryDataPoint[]
}

export default function MemoryChart({ data }: Props) {
  const option = {
    animation: false,
    tooltip: {
      trigger: 'axis',
      formatter: (params: any[]) => {
        let s = `<b>${params[0].axisValue}</b><br/>`
        params.forEach((p: any) => {
          s += `${p.marker} ${p.seriesName}: <b>${formatBytes(p.value)}</b><br/>`
        })
        return s
      },
    },
    legend: {
      data: ['已用堆内存', '总堆内存', '堆内存上限'],
      top: 0,
    },
    grid: {
      top: 35,
      left: 60,
      right: 20,
      bottom: 30,
    },
    xAxis: {
      type: 'category',
      data: data.map(d => d.time),
      axisLabel: { fontSize: 10 },
    },
    yAxis: {
      type: 'value',
      name: 'MB',
      axisLabel: {
        formatter: (val: number) => formatBytes(val),
      },
    },
    series: [
      {
        name: '已用堆内存',
        type: 'line',
        data: data.map(d => d.usedJSHeapSize),
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 2 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(255,77,79,0.4)' },
            { offset: 1, color: 'rgba(255,77,79,0.05)' },
          ]),
        },
        itemStyle: { color: '#ff4d4f' },
        markLine: {
          silent: true,
          data: [
            {
              yAxis: 1024,
              label: { formatter: '1 GB 警戒线', position: 'insideEndTop' },
              lineStyle: { color: '#faad14', type: 'dashed', width: 2 },
            },
            {
              yAxis: 4096,
              label: { formatter: '4 GB 崩溃线', position: 'insideEndTop' },
              lineStyle: { color: '#ff4d4f', type: 'dashed', width: 2 },
            },
          ],
        },
      },
      {
        name: '总堆内存',
        type: 'line',
        data: data.map(d => d.totalJSHeapSize),
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 1.5, type: 'dashed' },
        itemStyle: { color: '#1890ff' },
      },
      {
        name: '堆内存上限',
        type: 'line',
        data: data.map(d => d.jsHeapSizeLimit),
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 1, type: 'dotted' },
        itemStyle: { color: '#999' },
      },
    ],
  }

  return (
    <ReactEChartsCore
      echarts={echarts}
      option={option}
      style={{ height: '100%', width: '100%' }}
      notMerge
      lazyUpdate
    />
  )
}
