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

type Blog = {
  id: number
  title: string
  category: string
  created_at: string
}

type BlogsProps = TableState & {
  blogs: Blog[]
}

export default function Blogs({ blogs, ...table }: BlogsProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const confirmDelete = async (blog: Blog) => {
    const result = await ReactSwal.fire({
      title: 'Delete blog?',
      text: `Are you sure you want to delete "${blog.title}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#d33',
      reverseButtons: true,
    })

    if (result.isConfirmed) {
      router.delete('/delete-blog', {
        data: { id: blog.id },
        preserveScroll: true,
      })
    }
  }

  return (
    <div className="admin-app app-shell" style={{ fontSize: '20.16px' }}>
      <Head title="Blogs — Northstar" />
      <Sidebar mobileOpen={mobileOpen} closeMobile={() => setMobileOpen(false)} />
      <main className="main-area">
        <Topbar onMenu={() => setMobileOpen(true)} />
        <div className="page-content">
          <DataTable
            {...table}
            title="Blogs"
            description="Browse and organize your blog posts."
            noun="blogs"
            url="/blogs"
            filterLabel="All categories"
            columns={[
              { key: 'id', label: 'ID' },
              { key: 'title', label: 'Title' },
              { key: 'category', label: 'Category', render: (blog) => blog.category || 'Uncategorized' },
              { key: 'created_at', label: 'Created at', render: (blog) => formatDateTime(blog.created_at) },
            ]}
            rows={blogs}
            actions={(blog) => (
              <>
                <InertiaLink
                  href="/edit-blog"
                  method="post"
                  data={{ id: blog.id }}
                  className="icon-button row-action"
                  aria-label={`Edit ${blog.title}`}
                  title="Edit blog"
                >
                  <Pencil size={15} />
                </InertiaLink>
                <button
                  className="icon-button row-action"
                  type="button"
                  aria-label={`Delete ${blog.title}`}
                  title="Delete blog"
                  onClick={() => confirmDelete(blog)}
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
