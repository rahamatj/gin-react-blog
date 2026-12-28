import { useState, type FormEvent } from 'react'
import { Head, router } from '@inertiajs/react'
import { Sidebar, Topbar } from './Admin'
import { BlogFields, type BlogFormValues, type CategoryOption } from './NewBlog'

type EditBlogProps = {
  id: number
  categories: CategoryOption[]
  values: BlogFormValues
  errors?: Record<string, string>
}

export default function EditBlog({ id, categories, values, errors = {} }: EditBlogProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [form, setForm] = useState<BlogFormValues>(values)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    router.put('/edit-blog', {
      id: String(id),
      ...form,
    }, {
      preserveScroll: true,
    })
  }

  return (
    <div className="admin-app app-shell" style={{ fontSize: '20.16px' }}>
      <Head title="Edit Blog — Northstar" />
      <Sidebar mobileOpen={mobileOpen} closeMobile={() => setMobileOpen(false)} />
      <main className="main-area">
        <Topbar onMenu={() => setMobileOpen(true)} />
        <div className="page-content">
          <section className="panel form-panel">
            <div className="panel-header">
              <div><h2>Edit blog</h2><p>Update blog information.</p></div>
            </div>
            <form className="showcase-form" onSubmit={submit}>
              <BlogFields form={form} setForm={setForm} categories={categories} errors={errors} />
              <button className="button button-primary" type="submit">Update blog</button>
            </form>
          </section>
        </div>
      </main>
    </div>
  )
}
