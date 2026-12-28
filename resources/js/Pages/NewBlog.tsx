import { useEffect, useState, type Dispatch, type FormEvent, type SetStateAction } from 'react'
import { Head, router } from '@inertiajs/react'
import { ChevronDown } from 'lucide-react'
import RichTextEditor from '../components/RichTextEditor'
import { Sidebar, Topbar } from './Admin'

export type BlogFormValues = {
  title: string
  subtitle: string
  category_id: string
  image: string
  content: string
}

export type CategoryOption = {
  id: number
  title: string
}

type NewBlogProps = {
  categories: CategoryOption[]
  errors?: Record<string, string>
  values?: BlogFormValues
}

export function BlogFields({
  form,
  setForm,
  categories,
  errors = {},
}: {
  form: BlogFormValues
  setForm: Dispatch<SetStateAction<BlogFormValues>>
  categories: CategoryOption[]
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
          placeholder="Enter a blog title"
        />
        {errors.title && <small className="field-error">{errors.title}</small>}
      </label>
      <label className="field">
        <span>Subtitle <b>*</b></span>
        <input
          type="text"
          value={form.subtitle}
          onChange={(event) => setForm({ ...form, subtitle: event.target.value })}
          aria-invalid={Boolean(errors.subtitle)}
          placeholder="Enter a blog subtitle"
        />
        {errors.subtitle && <small className="field-error">{errors.subtitle}</small>}
      </label>
      <label className="field">
        <span>Category <b>*</b></span>
        <div className="select-wrap">
          <select
            value={form.category_id}
            onChange={(event) => setForm({ ...form, category_id: event.target.value })}
            aria-invalid={Boolean(errors.category_id)}
          >
            <option value="">Select a category</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.title}</option>)}
          </select>
          <ChevronDown size={14} />
        </div>
        {errors.category_id && <small className="field-error">{errors.category_id}</small>}
      </label>
      <label className="field">
        <span>Image URL <b>*</b></span>
        <input
          type="text"
          value={form.image}
          onChange={(event) => setForm({ ...form, image: event.target.value })}
          aria-invalid={Boolean(errors.image)}
          placeholder="https://example.com/image.jpg"
        />
        {errors.image && <small className="field-error">{errors.image}</small>}
      </label>
      <div className="field">
        <span id="blog-content-label">Content <b>*</b></span>
        <RichTextEditor
          value={form.content}
          onChange={(content) => setForm((current) => ({ ...current, content }))}
          labelledBy="blog-content-label"
          invalid={Boolean(errors.content)}
        />
        {errors.content && <small className="field-error">{errors.content}</small>}
      </div>
    </>
  )
}

export default function NewBlog({ categories, errors = {}, values }: NewBlogProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [form, setForm] = useState({
    title: values?.title ?? '',
    subtitle: values?.subtitle ?? '',
    category_id: values?.category_id ?? '',
    image: values?.image ?? '',
    content: values?.content ?? '',
  })

  useEffect(() => {
    if (values) {
      setForm(values)
    }
  }, [values])

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    router.post('/new-blog', form, {
      preserveScroll: true,
    })
  }

  return (
    <div className="admin-app app-shell" style={{ fontSize: '20.16px' }}>
      <Head title="New Blog — Northstar" />
      <Sidebar mobileOpen={mobileOpen} closeMobile={() => setMobileOpen(false)} />
      <main className="main-area">
        <Topbar onMenu={() => setMobileOpen(true)} />
        <div className="page-content">
          <section className="panel form-panel">
            <div className="panel-header">
              <div><h2>Create blog</h2><p>Add a blog post to your workspace.</p></div>
            </div>
            <form className="showcase-form" onSubmit={submit}>
              <BlogFields form={form} setForm={setForm} categories={categories} errors={errors} />
              <button className="button button-primary" type="submit">Create blog</button>
            </form>
          </section>
        </div>
      </main>
    </div>
  )
}
