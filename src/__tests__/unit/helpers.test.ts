/**
 * Helpers Unit Tests
 * Tests for pure formatting and collection utilities
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  chunk,
  clamp,
  calculatePercentageChange,
  formatNumber,
  formatRelativeTime,
  formatPercentage,
  getInitials,
  groupBy,
  hexToRgba,
  isValidEmail,
  roundTo,
  sanitizeInput,
  sortBy,
} from '@/lib/utils/helpers'

describe('Helpers', () => {
  describe('chunk', () => {
    it('splits an array into groups of the given size', () => {
      expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]])
    })

    it('returns an empty array for empty input', () => {
      expect(chunk([], 3)).toEqual([])
    })

    it('rejects sizes that would never advance (instead of looping forever)', () => {
      expect(() => chunk([1, 2, 3], 0)).toThrow(RangeError)
      expect(() => chunk([1, 2, 3], -1)).toThrow(RangeError)
      expect(() => chunk([1, 2, 3], 1.5)).toThrow(RangeError)
      expect(() => chunk([1, 2, 3], NaN)).toThrow(RangeError)
    })
  })

  describe('hexToRgba', () => {
    it('converts a 6-digit hex color', () => {
      expect(hexToRgba('#10b981')).toBe('rgba(16, 185, 129, 1)')
    })

    it('applies the alpha value', () => {
      expect(hexToRgba('#ffffff', 0.5)).toBe('rgba(255, 255, 255, 0.5)')
    })

    it('expands 3-digit shorthand hex colors', () => {
      expect(hexToRgba('#0f8')).toBe('rgba(0, 255, 136, 1)')
    })

    it('accepts hex without a leading #', () => {
      expect(hexToRgba('3b82f6')).toBe('rgba(59, 130, 246, 1)')
    })
  })

  describe('formatRelativeTime', () => {
    const DAY = 24 * 60 * 60 * 1000
    const now = new Date('2026-06-15T12:00:00Z')

    beforeEach(() => {
      vi.useFakeTimers()
      vi.setSystemTime(now)
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    const ago = (days: number): Date => new Date(now.getTime() - days * DAY)

    it('labels today and yesterday', () => {
      expect(formatRelativeTime(ago(0))).toBe('Today')
      expect(formatRelativeTime(ago(1))).toBe('Yesterday')
    })

    it('uses singular units for a count of one', () => {
      expect(formatRelativeTime(ago(7))).toBe('1 week ago')
      expect(formatRelativeTime(ago(30))).toBe('1 month ago')
      expect(formatRelativeTime(ago(365))).toBe('1 year ago')
    })

    it('uses plural units otherwise', () => {
      expect(formatRelativeTime(ago(3))).toBe('3 days ago')
      expect(formatRelativeTime(ago(14))).toBe('2 weeks ago')
      expect(formatRelativeTime(ago(90))).toBe('3 months ago')
      expect(formatRelativeTime(ago(800))).toBe('2 years ago')
    })

    it('describes future dates instead of negative "days ago"', () => {
      expect(formatRelativeTime(ago(-0.5))).toBe('Today')
      expect(formatRelativeTime(ago(-1))).toBe('Tomorrow')
      expect(formatRelativeTime(ago(-3))).toBe('in 3 days')
      expect(formatRelativeTime(ago(-7))).toBe('in 1 week')
    })

    it('accepts ISO strings', () => {
      expect(formatRelativeTime(ago(2).toISOString())).toBe('2 days ago')
    })
  })

  describe('calculatePercentageChange', () => {
    it('computes an increase and a decrease', () => {
      expect(calculatePercentageChange(150, 100)).toBe(50)
      expect(calculatePercentageChange(75, 100)).toBe(-25)
    })

    it('handles a zero previous value', () => {
      expect(calculatePercentageChange(10, 0)).toBe(100)
      expect(calculatePercentageChange(0, 0)).toBe(0)
    })

    it('rounds to one decimal place', () => {
      expect(calculatePercentageChange(101, 300)).toBe(-66.3)
    })
  })

  describe('number formatting', () => {
    it('formats numbers with separators and decimals', () => {
      expect(formatNumber(1234567)).toBe('1,234,567')
      expect(formatNumber(1234.5, 2)).toBe('1,234.50')
    })

    it('formats percentages', () => {
      expect(formatPercentage(12.345)).toBe('12.3%')
      expect(formatPercentage(5, 0)).toBe('5%')
    })

    it('clamps and rounds', () => {
      expect(clamp(15, 0, 10)).toBe(10)
      expect(clamp(-5, 0, 10)).toBe(0)
      expect(clamp(5, 0, 10)).toBe(5)
      expect(roundTo(3.14159, 2)).toBe(3.14)
    })
  })

  describe('groupBy and sortBy', () => {
    const items = [
      { type: 'a', n: 3 },
      { type: 'b', n: 1 },
      { type: 'a', n: 2 },
    ]

    it('groups items by key', () => {
      const grouped = groupBy(items, 'type')
      expect(Object.keys(grouped)).toEqual(['a', 'b'])
      expect(grouped.a).toHaveLength(2)
    })

    it('sorts ascending and descending without mutating the input', () => {
      expect(sortBy(items, 'n').map((i) => i.n)).toEqual([1, 2, 3])
      expect(sortBy(items, 'n', 'desc').map((i) => i.n)).toEqual([3, 2, 1])
      expect(items.map((i) => i.n)).toEqual([3, 1, 2])
    })
  })

  describe('strings', () => {
    it('gets up to two uppercase initials', () => {
      expect(getInitials('naman rai')).toBe('NR')
      expect(getInitials('Ada Byron Lovelace')).toBe('AB')
      expect(getInitials('')).toBe('')
    })

    it('validates email format', () => {
      expect(isValidEmail('a@b.co')).toBe(true)
      expect(isValidEmail('not-an-email')).toBe(false)
      expect(isValidEmail('a b@c.com')).toBe(false)
    })

    it('sanitizes angle brackets, javascript: URLs and inline handlers', () => {
      expect(sanitizeInput('<b>hi</b>')).toBe('bhi/b')
      expect(sanitizeInput('javascript:alert(1)')).toBe('alert(1)')
      expect(sanitizeInput('  plain  ')).toBe('plain')
      expect(sanitizeInput('')).toBe('')
    })
  })
})
