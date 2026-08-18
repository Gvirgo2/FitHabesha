import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Table } from './Table'

const columns = [
  { key: 'name', header: 'Name' },
  { key: 'visits', header: 'Visits', className: 'text-right' },
  { key: 'actions', header: 'Actions', render: (row) => <button type="button">Edit {row.name}</button> },
]

const data = [
  { id: 1, name: 'Abebe', visits: 12 },
  { id: 2, name: 'Sara', visits: null },
]

describe('Table', () => {
  it('renders headers, cells, and custom renderers', () => {
    render(<Table columns={columns} data={data} />)

    expect(screen.getAllByRole('columnheader').map((th) => th.textContent)).toEqual([
      'Name',
      'Visits',
      'Actions',
    ])
    expect(screen.getByText('Abebe')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Edit Sara' })).toBeTruthy()
  })

  it('stringifies values and renders nullish cells as empty', () => {
    render(<Table columns={columns} data={data} />)

    const rows = screen.getAllByRole('row').slice(1)
    expect(rows[0].children[1].textContent).toBe('12')
    expect(rows[1].children[1].textContent).toBe('')
  })

  it('applies column classes and supports a custom key field', () => {
    render(<Table columns={columns} data={[{ code: 'A1', name: 'Abebe', visits: 1 }]} keyField="code" />)

    expect(screen.getAllByRole('columnheader')[1].className).toContain('text-right')
    expect(screen.getAllByRole('row')).toHaveLength(2)
  })

  it('renders an empty body without rows', () => {
    render(<Table columns={columns} data={[]} />)

    expect(screen.getAllByRole('row')).toHaveLength(1)
  })
})
