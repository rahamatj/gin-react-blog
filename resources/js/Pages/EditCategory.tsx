import { useState, type FormEvent } from 'react'
import { Head, router } from '@inertiajs/react'
import { Sidebar, Topbar } from './Admin'
import { CategoryFields, type CategoryFormValues } from './NewCategory'

type EditCategoryProps = {
  category: {
    id: number
    title: string
    display_order: number
    created_at: string
  }
  errors?: Record<string, string>
}

export default function EditCategory({ category, errors = {} }: EditCategoryProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [form, setForm] = useState<CategoryFormValues>({
    title: category.title,
    display_order: String(category.display_order),
    created_at: category.created_at.replace(' ', 'T').slice(0, 16),
  })

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    router.put('/edit-category', {
      id: String(category.id),
      ...form,
    }, {
      preserveScroll: true,
    })
  }

  return (
    <div className="admin-app app-shell" style={{ fontSize: '20.16px' }}>
      <Head title="Edit Category — Northstar" />
      <Sidebar mobileOpen={mobileOpen} closeMobile={() => setMobileOpen(false)} />
      <main className="main-area">
        <Topbar onMenu={() => setMobileOpen(true)} />
        <div className="page-content">
          <section className="panel form-panel">
            <div className="panel-header">
              <div><h2>Edit category</h2><p>Update category information.</p></div>
            </div>
            <form className="showcase-form" onSubmit={submit}>
              <CategoryFields form={form} setForm={setForm} errors={errors} />
              <button className="button button-primary" type="submit">Update category</button>
            </form>
          </section>
        </div>
      </main>
    </div>
  )
}
