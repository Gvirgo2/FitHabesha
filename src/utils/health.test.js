import { describe, expect, it } from 'vitest'
import { calculateBMI, getBMICategory } from './health'

describe('calculateBMI', () => {
  it('computes BMI from numeric and string inputs', () => {
    expect(calculateBMI(70, 175)).toBe('22.9')
    expect(calculateBMI('70', '175')).toBe('22.9')
  })

  it('returns null for missing or unparsable values', () => {
    expect(calculateBMI(null, 175)).toBeNull()
    expect(calculateBMI(70, null)).toBeNull()
    expect(calculateBMI('abc', '175')).toBeNull()
    expect(calculateBMI('70', '0')).toBeNull()
  })
})

describe('getBMICategory', () => {
  it('maps BMI values to categories at boundaries', () => {
    expect(getBMICategory(17)).toBe('Underweight')
    expect(getBMICategory(18.5)).toBe('Normal')
    expect(getBMICategory(24.9)).toBe('Normal')
    expect(getBMICategory(25)).toBe('Overweight')
    expect(getBMICategory(29.9)).toBe('Overweight')
    expect(getBMICategory(30)).toBe('Obese')
  })
})
