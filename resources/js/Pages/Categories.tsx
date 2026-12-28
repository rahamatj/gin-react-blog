import { useEffect, useState } from 'react'
import { Head, Link as InertiaLink, router } from '@inertiajs/react'
import Swal from 'sweetalert2'
import withReactContent from 'sweetalert2-react-content'
import {
  ArrowDown,
  ArrowDownUp,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  Pencil,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { Sidebar, Topbar } from './Admin'
import 'sweetalert2/dist/sweetalert2.min.css'

const ReactSwal = withReactContent(Swal)

type Category = {
  id: number
  title: string
  display_order: number
  created_at: string
}

type CategoriesProps = {
  categories: Category[]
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

export default function Categories({
  categories,
  pagination,
  filters,
  filterOptions,
}: CategoriesProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [search, setSearch] = useState(filters.search)

  useEffect(() => {
    if (search === filters.search) return

    const timeout = window.setTimeout(() => {
      router.get('/categories', {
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
  }, [search, filters])

  const visit = (params: Record<string, string | number>) => {
    router.get('/categories', {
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

  const confirmDelete = async (category: Category) => {
    const result = await ReactSwal.fire({
      title: 'Delete category?',
      text: `Are you sure you want to delete "${category.title}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#d33',
      reverseButtons: true,
    })

    if (result.isConfirmed) {
      router.delete('/delete-category', {
        data: { id: category.id },
        preserveScroll: true,
      })
    }
  }

  return (
    <div className="admin-app app-shell" style={{ fontSize: '20.16px' }}>
      <Head title="Categories — Northstar" />
      <Sidebar mobileOpen={mobileOpen} closeMobile={() => setMobileOpen(false)} />
      <main className="main-area">
        <Topbar onMenu={() => setMobileOpen(true)} />
        <div className="page-content">
          <section className="panel customers-panel">
            <div className="panel-header customers-header">
              <div><h2>Categories</h2><p>Browse and organize your category list.</p></div>
            </div>
            <div className="table-toolbar">
              <label className="table-search">
                <Search size={16} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search categories..."
                  aria-label="Search categories"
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
                  aria-label="Filter categories"
                  style={{padding: '10px'}}
                >
                  <option value="" style={{padding: '10px'}}>All categories</option>
                  {filterOptions.map((title) => <option key={title} value={title} style={{padding: '10px'}}>{title}</option>)}
                </select>
                <ChevronDown size={14} />
              </label>
            </div>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    {[
                      ['id', 'ID'],
                      ['title', 'Title'],
                      ['display_order', 'Display order'],
                      ['created_at', 'Created at'],
                    ].map(([column, label]) => (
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
                  {categories.length ? categories.map((category) => (
                    <tr key={category.id}>
                      <td>{category.id}</td>
                      <td>{category.title}</td>
                      <td>{category.display_order}</td>
                      <td>{category.created_at}</td>
                      <td>
                        <InertiaLink
                          href="/edit-category"
                          method="post"
                          data={{ id: category.id }}
                          className="icon-button row-action"
                          aria-label={`Edit ${category.title}`}
                          title="Edit category"
                        >
                          <Pencil size={15} />
                        </InertiaLink>
                        <button
                          className="icon-button row-action"
                          type="button"
                          aria-label={`Delete ${category.title}`}
                          title="Delete category"
                          onClick={() => confirmDelete(category)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  )) : (
                    <tr><td className="empty-cell" colSpan={5}>No categories match your search.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="table-pagination">
              <span className="pagination-count">
                Showing <strong>{categories.length ? (pagination.current_page - 1) * pagination.per_page + 1 : 0}–{(pagination.current_page - 1) * pagination.per_page + categories.length}</strong> of <strong>{pagination.total}</strong> results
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
        </div>
      </main>
    </div>
  )
}
