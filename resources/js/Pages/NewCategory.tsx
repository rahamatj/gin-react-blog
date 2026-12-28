import { useEffect, useState, type Dispatch, type FormEvent, type SetStateAction } from 'react'
import { Head, router } from '@inertiajs/react'
import { Sidebar, Topbar } from './Admin'

export type CategoryFormValues = {
  title: string
  display_order: string
  created_at: string
}

type NewCategoryProps = {
  errors?: Record<string, string>
  values?: CategoryFormValues
}

export function CategoryFields({
  form,
  setForm,
  errors = {},
}: {
  form: CategoryFormValues
  setForm: Dispatch<SetStateAction<CategoryFormValues>>
  errors?: Record<string, string>
}) {
  return (
    <>
      <label className="field">
        <span>Title <b>*</b></span>
        <input
          type="text"
          value={form.title}
          onChange={(event) => setForm({ ...form, title: event.target.value })}
          aria-invalid={Boolean(errors.title)}
          placeholder="Enter a category title"
        />
        {errors.title && <small className="field-error">{errors.title}</small>}
      </label>
      <label className="field">
        <span>Display order <b>*</b></span>
        <input
          type="number"
          min="0"
          step="1"
          value={form.display_order}
          onChange={(event) => setForm({ ...form, display_order: event.target.value })}
          aria-invalid={Boolean(errors.display_order)}
          placeholder="Enter a display order"
        />
        {errors.display_order && <small className="field-error">{errors.display_order}</small>}
      </label>
      <label className="field">
        <span>Created at <b>*</b></span>
        <input
          type="datetime-local"
          value={form.created_at}
          onChange={(event) => setForm({ ...form, created_at: event.target.value })}
          aria-invalid={Boolean(errors.created_at)}
        />
        {errors.created_at && <small className="field-error">{errors.created_at}</small>}
      </label>
    </>
  )
}

export default function NewCategory({ errors = {}, values }: NewCategoryProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [form, setForm] = useState({
    title: values?.title ?? '',
    display_order: values?.display_order ?? '',
    created_at: values?.created_at ?? '',
  })

  useEffect(() => {
    if (values) {
      setForm(values)
    }
  }, [values])

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    router.post('/new-category', form, {
      preserveScroll: true,
    })
  }

  return (
    <div className="admin-app app-shell" style={{ fontSize: '20.16px' }}>
      <Head title="New Category — Northstar" />
      <Sidebar mobileOpen={mobileOpen} closeMobile={() => setMobileOpen(false)} />
      <main className="main-area">
        <Topbar onMenu={() => setMobileOpen(true)} />
        <div className="page-content">
          <section className="panel form-panel">
            <div className="panel-header">
              <div><h2>Create category</h2><p>Add a category to your workspace.</p></div>
            </div>
            <form className="showcase-form" onSubmit={submit}>
              <CategoryFields form={form} setForm={setForm} errors={errors} />
              <button className="button button-primary" type="submit">Create category</button>
            </form>
          </section>
        </div>
      </main>
    </div>
  )
}
