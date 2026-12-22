<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Chart } from 'chart.js'
import { formatMonthDay, formatSlash } from '@/domain/dates'
import { roundTo } from '@/domain/format'
import { registerChart } from './registerChart'

const props = withDefaults(defineProps<{
  points: Array<{ date: string; weightKg: number }>
  height?: number
}>(), { height: 240 })

const canvas = ref<HTMLCanvasElement | null>(null)
let chart: Chart | null = null

function render() {
  const element = canvas.value
  if (!element || props.points.length === 0) return
  registerChart()
  const styles = getComputedStyle(document.documentElement)
  const accent = styles.getPropertyValue('--accent').trim() || '#1d1d1f'
  const ink = styles.getPropertyValue('--ink-soft').trim() || '#6e6e73'
  const line = styles.getPropertyValue('--line').trim() || 'rgba(60, 60, 67, 0.12)'
  const font = styles.getPropertyValue('--font').trim() || 'sans-serif'
  const weights = props.points.map((point) => point.weightKg)
  const lowest = Math.min(...weights)
  const highest = Math.max(...weights)
  const pad = Math.max(0.4, (highest - lowest) * 0.35)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  chart?.destroy()
  chart = new Chart(element, {
    type: 'line',
    data: {
      labels: props.points.map((point) => formatSlash(point.date)),
      datasets: [
        {
          data: weights,
          borderColor: accent,
          backgroundColor: /^#[0-9a-fA-F]{6}$/.test(accent) ? `${accent}22` : accent,
          fill: true,
          tension: 0.3,
          borderWidth: 2,
          pointRadius: weights.length > 40 ? 0 : 3,
          pointBackgroundColor: accent,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: reduceMotion ? false : { duration: 450 },
      plugins: {
        tooltip: {
          backgroundColor: styles.getPropertyValue('--ink').trim() || '#1d1d1f',
          titleColor: styles.getPropertyValue('--bg').trim() || '#f5f5f7',
          bodyColor: styles.getPropertyValue('--bg').trim() || '#f5f5f7',
          titleFont: { family: font },
          bodyFont: { family: font },
          callbacks: {
            title(items) {
              const index = items[0]?.dataIndex ?? 0
              const date = props.points[index]?.date
              return date ? formatMonthDay(date) : ''
            },
            label(item) {
              return `${item.parsed.y} kg`
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: ink, font: { family: font }, maxRotation: 0, autoSkipPadding: 16 },
        },
        y: {
          min: roundTo(lowest - pad, 1),
          max: roundTo(highest + pad, 1),
          grid: { color: line },
          ticks: { color: ink, font: { family: font } },
        },
      },
    },
  })
}

onMounted(() => {
  render()
  window.addEventListener('lea-theme', render)
})
watch(() => props.points.map((point) => `${point.date}:${point.weightKg}`).join('|'), render)
onBeforeUnmount(() => {
  window.removeEventListener('lea-theme', render)
  chart?.destroy()
})
</script>

<template>
  <div class="chart-frame" :style="{ height: `${height}px` }">
    <canvas ref="canvas" role="img" aria-label="体重趋势折线图"></canvas>
  </div>
</template>
