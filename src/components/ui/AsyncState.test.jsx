import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AsyncState, DataSourceBadge, EmptyState, ErrorState, LoadingState } from './AsyncState'

describe('LoadingState', () => {
  it('renders the default and custom label', () => {
    const { rerender } = render(<LoadingState />)
    expect(screen.getByText('Loading...')).toBeTruthy()

    rerender(<LoadingState label="Fetching members" />)
    expect(screen.getByText('Fetching members')).toBeTruthy()
  })
})

describe('ErrorState', () => {
  it('shows the message and hides retry without a handler', () => {
    render(<ErrorState message="API unavailable" />)

    expect(screen.getByText('Unable to load data')).toBeTruthy()
    expect(screen.getByText('API unavailable')).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('calls onRetry when the retry button is clicked', () => {
    const onRetry = vi.fn()
    render(<ErrorState message="boom" onRetry={onRetry} />)

    screen.getByRole('button', { name: /try again/i }).click()

    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})

describe('EmptyState', () => {
  it('renders default and custom copy', () => {
    const { rerender } = render(<EmptyState />)
    expect(screen.getByText('No data yet')).toBeTruthy()

    rerender(<EmptyState title="No members" description="Register one to get started" />)
    expect(screen.getByText('No members')).toBeTruthy()
    expect(screen.getByText('Register one to get started')).toBeTruthy()
  })
})

describe('DataSourceBadge', () => {
  it('renders only for the fallback source', () => {
    const { container, rerender } = render(<DataSourceBadge source="api" />)
    expect(container.innerHTML).toBe('')

    rerender(<DataSourceBadge source="fallback" />)
    expect(screen.getByText(/demo data/i)).toBeTruthy()
  })
})

describe('AsyncState', () => {
  it('prefers loading, then error, then empty, then children', () => {
    const { rerender } = render(
      <AsyncState loading error="boom" empty>
        <p>content</p>
      </AsyncState>
    )
    expect(screen.getByText('Loading...')).toBeTruthy()

    rerender(
      <AsyncState error="boom" empty>
        <p>content</p>
      </AsyncState>
    )
    expect(screen.getByText('boom')).toBeTruthy()

    rerender(
      <AsyncState empty>
        <p>content</p>
      </AsyncState>
    )
    expect(screen.getByText('No data yet')).toBeTruthy()

    rerender(
      <AsyncState>
        <p>content</p>
      </AsyncState>
    )
    expect(screen.getByText('content')).toBeTruthy()
  })

  it('uses the provided state components', () => {
    const { rerender } = render(<AsyncState loading loadingComponent={<p>custom loading</p>} />)
    expect(screen.getByText('custom loading')).toBeTruthy()

    rerender(<AsyncState error="boom" errorComponent={<p>custom error</p>} />)
    expect(screen.getByText('custom error')).toBeTruthy()

    rerender(<AsyncState empty emptyComponent={<p>custom empty</p>} />)
    expect(screen.getByText('custom empty')).toBeTruthy()
  })
})
