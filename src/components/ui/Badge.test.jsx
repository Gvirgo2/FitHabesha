import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Badge, statusBadge } from './Badge'

describe('Badge', () => {
  it('renders children with the default variant', () => {
    render(<Badge>Active</Badge>)

    const badge = screen.getByText('Active')
    expect(badge.className).toContain('bg-subtle')
  })

  it('applies the requested variant and extra classes', () => {
    render(
      <Badge variant="danger" className="ml-2">
        Expired
      </Badge>
    )

    const badge = screen.getByText('Expired')
    expect(badge.className).toContain('bg-red-50')
    expect(badge.className).toContain('ml-2')
  })
})

describe('statusBadge', () => {
  it('maps statuses to variants', () => {
    expect(statusBadge('active')).toBe('success')
    expect(statusBadge('checked-in')).toBe('success')
    expect(statusBadge('occupied')).toBe('info')
    expect(statusBadge('maintenance')).toBe('warning')
    expect(statusBadge('broken')).toBe('danger')
    expect(statusBadge('inactive')).toBe('default')
  })

  it('falls back to default for unknown statuses', () => {
    expect(statusBadge('unknown')).toBe('default')
    expect(statusBadge(undefined)).toBe('default')
  })
})
