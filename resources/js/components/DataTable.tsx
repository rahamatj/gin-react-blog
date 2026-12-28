import { useEffect, useState, type ReactNode } from 'react'
import { router } from '@inertiajs/react'
import {
  ArrowDown,
  ArrowDownUp,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  Search,
  X,
} from 'lucide-react'

export type TableState = {
  pagination: {
    current_page: number
    per_page: number
    last_page: number
    total: number
  }
  filters: {
    search: string
    filter: string
    sort: string
    direction: string
  }
  filterOptions: string[]
}

type Column<Row> = {
  key: keyof Row & string
  label: string
  render?: (row: Row) => ReactNode
}

type DataTableProps<Row> = TableState & {
  title: string
  description: string
  noun: string
  url: string
  filterLabel: string
  columns: Column<Row>[]
  rows: Row[]
  actions: (row: Row) => ReactNode
}

export default function DataTable<Row extends { id: number }>({
  title,
  description,
  noun,
  url,
  filterLabel,
  columns,
  rows,
  actions,
  pagination,
  filters,
  filterOptions,
}: DataTableProps<Row>) {
  const [search, setSearch] = useState(filters.search)

  useEffect(() => {
    if (search === filters.search) return

    const timeout = window.setTimeout(() => {
      router.get(url, {
        search,
        filter: filters.filter,
        sort: filters.sort,
        direction: filters.direction,
        page: 1,
      }, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
      })
    }, 300)

    return () => window.clearTimeout(timeout)
  }, [search, filters, url])

  const visit = (params: Record<string, string | number>) => {
    router.get(url, {
      search: filters.search,
      filter: filters.filter,
      sort: filters.sort,
      direction: filters.direction,
      page: pagination.current_page,
      ...params,
    }, {
      preserveState: true,
      preserveScroll: true,
      replace: true,
    })
  }

  const sortBy = (column: string) => {
    const direction = filters.sort === column && filters.direction !== 'desc' ? 'desc' : 'asc'
    visit({ sort: column, direction, page: 1 })
  }

  const sortIcon = (column: string) => {
    if (filters.sort !== column) return <ArrowDownUp size={13} />
    return filters.direction === 'desc' ? <ArrowDown size={13} /> : <ArrowUp size={13} />
  }

  return (
    <section className="panel customers-panel">
      <div className="panel-header customers-header">
        <div><h2>{title}</h2><p>{description}</p></div>
      </div>
      <div className="table-toolbar">
        <label className="table-search">
          <Search size={16} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={`Search ${noun}...`}
            aria-label={`Search ${noun}`}
          />
          {search && (
            <button onClick={() => setSearch('')} aria-label="Clear search">
              <X size={14} />
            </button>
          )}
        </label>
        <label className="filter-select">
          <Filter size={15} />
          <select
            value={filters.filter}
            onChange={(event) => visit({ filter: event.target.value, page: 1 })}
            aria-label={`Filter ${noun}`}
            style={{padding: '10px'}}
          >
            <option value="" style={{padding: '10px'}}>{filterLabel}</option>
            {filterOptions.map((title) => <option key={title} value={title} style={{padding: '10px'}}>{title}</option>)}
          </select>
          <ChevronDown size={14} />
        </label>
      </div>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map(({ key: column, label }) => (
                <th key={column}>
                  <button className="sort-button" onClick={() => sortBy(column)}>
                    {label}{sortIcon(column)}
                  </button>
                </th>
              ))}
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? rows.map((row) => (
              <tr key={row.id}>
                {columns.map(({ key, render }) => <td key={key}>{render ? render(row) : String(row[key])}</td>)}
                <td>{actions(row)}</td>
              </tr>
            )) : (
              <tr><td className="empty-cell" colSpan={columns.length + 1}>No {noun} match your search.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="table-pagination">
        <span className="pagination-count">
          Showing <strong>{rows.length ? (pagination.current_page - 1) * pagination.per_page + 1 : 0}–{(pagination.current_page - 1) * pagination.per_page + rows.length}</strong> of <strong>{pagination.total}</strong> results
        </span>
        <div className="pagination-controls">
          <button
            className="pagination-button"
            onClick={() => visit({ page: pagination.current_page - 1 })}
            disabled={pagination.current_page <= 1}
            aria-label="Previous page"
          >
            <ChevronLeft size={16} /><span>Previous</span>
          </button>
          <span className="page-number">{pagination.current_page} <span>/</span> {pagination.last_page}</span>
          <button
            className="pagination-button"
            onClick={() => visit({ page: pagination.current_page + 1 })}
            disabled={pagination.current_page >= pagination.last_page}
            aria-label="Next page"
          >
            <span>Next</span><ChevronRight size={16} />
          </button>
        </div>
      </div>
    </section>
  )
}
