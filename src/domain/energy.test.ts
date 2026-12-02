import { describe, expect, it } from 'vitest'
import { bodyFatFactor, calculateBmr, calculateTdee } from './energy'

describe('bodyFatFactor', () => {
  it('uses the three coach bands', () => {
    expect(bodyFatFactor(12)).toBe(1)
    expect(bodyFatFactor(19)).toBe(0.95)
    expect(bodyFatFactor(20)).toBe(0.9)
    expect(bodyFatFactor(28)).toBe(0.9)
  })
})

describe('calculateBmr', () => {
  it('matches the 68.8 kg, 19% body-fat example', () => {
    expect(calculateBmr({ gender: 'male', weightKg: 68.8, bodyFatPercent: 19 })).toBeCloseTo(1568.64)
  })

  it('multiplies a woman by 0.9', () => {
    expect(calculateBmr({ gender: 'female', weightKg: 68.8, bodyFatPercent: 19 })).toBeCloseTo(1411.776)
  })
})

describe('calculateTdee', () => {
  it('adds activity as a share of BMR', () => {
    expect(calculateTdee(1568.64, 'moderate')).toBeCloseTo(2274.528)
  })
})
