import type { Profile } from './types'

export function asText(value: unknown): string {
  if (value === null || value === undefined) return ''
  return String(value).trim()
}

export function roundTo(value: number, digits: number): number {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

export function formatNumber(value: number, digits = 0): string {
  return new Intl.NumberFormat('zh-CN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value)
}

export function formatAdjustment(value: number): string {
  if (value > 0) return `+${formatNumber(value, 0)}`
  return formatNumber(value, 0)
}

export function formatSignedKg(value: number): string {
  const rounded = roundTo(value, 1)
  const body = formatNumber(Math.abs(rounded), 1)
  if (rounded > 0) return `+${body} kg`
  if (rounded < 0) return `-${body} kg`
  return '0.0 kg'
}

export function weightGapText(currentKg: number, targetKg: number): string {
  const delta = roundTo(currentKg - targetKg, 1)
  if (Math.abs(delta) < 0.1) return '已达到目标体重'
  if (delta > 0) return `比目标重 ${formatNumber(delta, 1)} kg`
  return `比目标轻 ${formatNumber(Math.abs(delta), 1)} kg`
}

export function remainingText(eatenKcal: number, targetKcal: number): string {
  const diff = Math.round(targetKcal - eatenKcal)
  if (diff > 0) return `少吃了 ${formatNumber(diff)} 千卡`
  if (diff === 0) return '刚好到一天的上限'
  return `已经超出 ${formatNumber(Math.abs(diff))} 千卡`
}

export function greetingForHour(hour: number): string {
  if (hour < 5) return '夜深了'
  if (hour < 11) return '早上好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
}

export function percent(part: number, total: number): number {
  if (total <= 0) return 0
  return Math.round((part / total) * 100)
}

export function profileSummary(profile: Profile): string {
  const gender = profile.gender === 'male' ? '男' : '女'
  return `${gender}，${profile.age} 岁，${profile.heightCm} cm，${formatNumber(profile.weightKg, 1)} kg`
}
