import { useState } from 'react'
import { Head, Link as InertiaLink, router } from '@inertiajs/react'
import Swal from 'sweetalert2'
import withReactContent from 'sweetalert2-react-content'
import { Pencil, Trash2 } from 'lucide-react'
import DataTable, { type TableState } from '../components/DataTable'
import { formatDateTime } from '../formatDateTime'
import { Sidebar, Topbar } from './Admin'
import 'sweetalert2/dist/sweetalert2.min.css'

const ReactSwal = withReactContent(Swal)

type Category = {
  id: number
  title: string
  display_order: number
  created_at: string
}

type CategoriesProps = TableState & {
  categories: Category[]
}

export default function Categories({ categories, ...table }: CategoriesProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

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
          <DataTable
            {...table}
            title="Categories"
            description="Browse and organize your category list."
            noun="categories"
            url="/categories"
            filterLabel="All categories"
            columns={[
              { key: 'id', label: 'ID' },
              { key: 'title', label: 'Title' },
              { key: 'display_order', label: 'Display order' },
              { key: 'created_at', label: 'Created at', render: (category) => formatDateTime(category.created_at) },
            ]}
            rows={categories}
            actions={(category) => (
              <>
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
              </>
            )}
          />
        </div>
      </main>
    </div>
  )
}
