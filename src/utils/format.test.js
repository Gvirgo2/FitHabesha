import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  FITNESS_GOAL_OPTIONS,
  GENDER_OPTIONS,
  calculateAge,
  formatDateInput,
  formatFitnessGoal,
  getInitials,
} from './format'

afterEach(() => {
  vi.useRealTimers()
})

describe('option lists', () => {
  it('exposes fitness goal and gender values', () => {
    expect(FITNESS_GOAL_OPTIONS.map((option) => option.value)).toEqual([
      'weight_loss',
      'muscle_building',
      'maintenance',
      'general_fitness',
    ])
    expect(GENDER_OPTIONS.map((option) => option.value)).toEqual(['male', 'female'])
  })
})

describe('formatDateInput', () => {
  it('formats parseable dates as yyyy-mm-dd', () => {
    expect(formatDateInput('1990-05-17T10:30:00.000Z')).toBe('1990-05-17')
    expect(formatDateInput(new Date('2020-01-02T00:00:00.000Z'))).toBe('2020-01-02')
  })

  it('returns empty string for empty or invalid values', () => {
    expect(formatDateInput('')).toBe('')
    expect(formatDateInput(null)).toBe('')
    expect(formatDateInput('not-a-date')).toBe('')
  })
})

describe('calculateAge', () => {
  it('counts full years elapsed', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-06-15T12:00:00.000Z'))
    expect(calculateAge('1990-06-15')).toBe('34')
  })

  it('subtracts a year when the birthday has not occurred yet', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-06-14T12:00:00.000Z'))
    expect(calculateAge('1990-06-15')).toBe('33')

    vi.setSystemTime(new Date('2024-05-20T12:00:00.000Z'))
    expect(calculateAge('1990-06-15')).toBe('33')
  })

  it('returns empty string for empty or invalid dates', () => {
    expect(calculateAge('')).toBe('')
    expect(calculateAge('nope')).toBe('')
  })
})

describe('formatFitnessGoal', () => {
  it('maps known goals to labels and falls back otherwise', () => {
    expect(formatFitnessGoal('weight_loss')).toBe('Weight Loss')
    expect(formatFitnessGoal('custom_goal')).toBe('custom_goal')
    expect(formatFitnessGoal('')).toBe('Not set')
  })
})

describe('getInitials', () => {
  it('builds initials from names', () => {
    expect(getInitials('Abebe', 'Bikila')).toBe('AB')
    expect(getInitials('Abebe', '')).toBe('A')
    expect(getInitials('mary jane watson', 'x')).toBe('MJ')
  })

  it('falls back to email then a default', () => {
    expect(getInitials('', '', 'zed@example.com')).toBe('ZE')
    expect(getInitials('', '', '')).toBe('U')
    expect(getInitials()).toBe('U')
  })
})
