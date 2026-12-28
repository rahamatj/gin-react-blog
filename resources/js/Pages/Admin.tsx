import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Head, Link as InertiaLink } from '@inertiajs/react'
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import {
  Activity,
  AlignLeft,
  ArrowDown,
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bell,
  Bold,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  CircleHelp,
  Command,
  CreditCard,
  Ellipsis,
  FileText,
  Filter,
  Heading2,
  Home,
  Inbox,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  LogOut,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Newspaper,
  PanelLeftClose,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Strikethrough,
  Tags,
  Users,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import '../admin.css'

type Customer = {
  name: string
  email: string
  company: string
  plan: string
  amount: number
  status: 'Active' | 'Pending' | 'Churned'
  initials: string
  color: string
}

const customers: Customer[] = [
  { name: 'Olivia Rhye', email: 'olivia@untitledui.com', company: 'Untitled UI', plan: 'Pro', amount: 240, status: 'Active', initials: 'OR', color: 'violet' },
  { name: 'Phoenix Baker', email: 'phoenix@acme.co', company: 'Acme Co.', plan: 'Team', amount: 480, status: 'Active', initials: 'PB', color: 'blue' },
  { name: 'Lana Steiner', email: 'lana@warpspeed.com', company: 'WarpSpeed', plan: 'Starter', amount: 120, status: 'Pending', initials: 'LS', color: 'rose' },
  { name: 'Demi Wilkinson', email: 'demi@launch.com', company: 'Launch', plan: 'Pro', amount: 240, status: 'Active', initials: 'DW', color: 'amber' },
  { name: 'Candice Wu', email: 'candice@layers.com', company: 'Layers', plan: 'Team', amount: 480, status: 'Churned', initials: 'CW', color: 'cyan' },
  { name: 'Natali Craig', email: 'natali@catalog.com', company: 'Catalog', plan: 'Starter', amount: 120, status: 'Active', initials: 'NC', color: 'green' },
  { name: 'Drew Cano', email: 'drew@circooles.com', company: 'Circooles', plan: 'Pro', amount: 240, status: 'Pending', initials: 'DC', color: 'orange' },
  { name: 'Andi Lane', email: 'andi@quotient.com', company: 'Quotient', plan: 'Team', amount: 480, status: 'Active', initials: 'AL', color: 'pink' },
  { name: 'Riley Smith', email: 'riley@layers.com', company: 'Layers', plan: 'Pro', amount: 240, status: 'Active', initials: 'RS', color: 'indigo' },
  { name: 'Taylor Kim', email: 'taylor@acme.co', company: 'Acme Co.', plan: 'Starter', amount: 120, status: 'Churned', initials: 'TK', color: 'teal' },
]

type NavItem = {
  label: string
  icon: LucideIcon
  children?: string[]
  badge?: string
}

const navigation: { title: string; items: NavItem[] }[] = [
  {
    title: 'Workspace',
    items: [
      { label: 'Overview', icon: Home },
      { label: 'Categories', icon: Tags, children: ['All Categories', 'New Category'] },
      { label: 'Blogs', icon: Newspaper, children: ['All Blogs', 'New Blog'] },
    ],
  },
  {
    title: 'Manage',
    items: [
      { label: 'Orders', icon: Inbox, badge: '8' },
      { label: 'Messages', icon: MessageSquare },
      { label: 'Documents', icon: FileText, children: ['All documents', 'Shared with me'] },
    ],
  },
]

const childLinks: Record<string, string> = {
  'All Categories': '/categories',
  'New Category': '/new-category',
  'All Blogs': '/blogs',
  'New Blog': '/new-blog',
}

function Logo() {
  return (
    <div className="brand">
      <div className="brand-mark"><span /><span /><span /><span /></div>
      <span>northstar</span>
    </div>
  )
}

export function Sidebar({ mobileOpen, closeMobile }: { mobileOpen: boolean; closeMobile: () => void }) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({ Customers: true })
  const [active, setActive] = useState('Overview')
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const profileMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!profileMenuOpen) return

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!profileMenuRef.current?.contains(event.target as Node)) {
        setProfileMenuOpen(false)
      }
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setProfileMenuOpen(false)
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [profileMenuOpen])

  return (
    <>
      {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={closeMobile} />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-heading">
          <Logo />
          <button className="icon-button sidebar-collapse" aria-label="Collapse sidebar"><PanelLeftClose size={17} /></button>
        </div>
        <button className="workspace-switcher">
          <div className="workspace-icon">N</div>
          <span className="workspace-copy"><strong>Northstar Studio</strong><small>Pro plan</small></span>
          <ChevronsUpDown size={15} />
        </button>
        <div className="side-search"><Search size={15} /><span>Quick find</span><kbd>⌘ K</kbd></div>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map((group) => (
            <section className="nav-group" key={group.title}>
              <p className="nav-caption">{group.title}</p>
              {group.items.map((item) => {
                const Icon = item.icon
                const isOpen = expanded[item.label]
                const isActive = active === item.label
                return (
                  <div key={item.label}>
                    {item.label === 'Overview' ? (
                      <InertiaLink
                        href="/admin"
                        className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
                        onClick={() => setActive(item.label)}
                      >
                        <Icon size={17} strokeWidth={1.8} />
                        <span>{item.label}</span>
                      </InertiaLink>
                    ) : (
                      <button
                        className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
                        onClick={() => item.children ? setExpanded({ ...expanded, [item.label]: !isOpen }) : setActive(item.label)}
                        aria-expanded={item.children ? Boolean(isOpen) : undefined}
                      >
                        <Icon size={17} strokeWidth={1.8} />
                        <span>{item.label}</span>
                        {item.badge && <span className="nav-badge">{item.badge}</span>}
                        {item.children && <ChevronDown className={`nav-chevron ${isOpen ? 'rotated' : ''}`} size={15} />}
                      </button>
                    )}
                    {item.children && isOpen && (
                      <div className="nav-submenu">
                        {item.children.map((child) => (
                          childLinks[child] ? (
                            <InertiaLink
                              key={child}
                              href={childLinks[child]}
                              className={`nav-subitem ${active === child ? 'nav-subitem-active' : ''}`}
                              onClick={() => setActive(child)}
                            >
                              <span className="subitem-dot" />{child}
                            </InertiaLink>
                          ) : (
                            <button key={child} className={`nav-subitem ${active === child ? 'nav-subitem-active' : ''}`} onClick={() => setActive(child)}>
                              <span className="subitem-dot" />{child}
                            </button>
                          )
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </section>
          ))}
          <div className="nav-group">
            <p className="nav-caption">Account</p>
            <button className={`nav-item ${active === 'Settings' ? 'nav-item-active' : ''}`} onClick={() => setActive('Settings')}><Settings size={17} strokeWidth={1.8} /><span>Settings</span><ChevronDown size={15} className="nav-chevron" /></button>
            <button className={`nav-item ${active === 'Help center' ? 'nav-item-active' : ''}`} onClick={() => setActive('Help center')}><CircleHelp size={17} strokeWidth={1.8} /><span>Help center</span></button>
          </div>
        </nav>
        <div className="sidebar-bottom">
          <div className="profile-menu-wrap" ref={profileMenuRef}>
            <div className="profile-switch">
            <div className="profile-avatar">JD</div>
            <span className="profile-copy"><strong>Jordan devis</strong></span>
              <button
                className="icon-button profile-menu-trigger"
                type="button"
                aria-label="Open profile menu"
                aria-haspopup="menu"
                aria-expanded={profileMenuOpen}
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              >
                <MoreHorizontal size={17} />
              </button>
            </div>
            {profileMenuOpen && (
              <div className="account-dropdown profile-dropdown" role="menu" aria-label="Profile menu">
                <div className="account-menu-profile">
                  <strong>Jordan devis</strong>
                  <span>jordan@northstar.io</span>
                </div>
                <form action="/logout" method="post">
                  <button className="account-menu-item" type="submit" role="menuitem">
                    <LogOut size={15} />
                    Log out
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  )
}

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const accountMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!accountMenuOpen) return

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!accountMenuRef.current?.contains(event.target as Node)) {
        setAccountMenuOpen(false)
      }
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAccountMenuOpen(false)
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [accountMenuOpen])

  return (
    <header className="topbar">
      <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={onMenu}><Menu size={19} /></button>
      <div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><strong>Overview</strong></div>
      <div className="topbar-actions">
        <button className="top-search"><Search size={16} /><span>Search anything...</span><kbd>⌘ K</kbd></button>
        <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><i /></button>
        <div className="account-menu" ref={accountMenuRef}>
          <button
            className="top-avatar"
            type="button"
            aria-label="Open account menu"
            aria-haspopup="menu"
            aria-expanded={accountMenuOpen}
            onClick={() => setAccountMenuOpen(!accountMenuOpen)}
          >
            JD
          </button>
          {accountMenuOpen && (
            <div className="account-dropdown" role="menu" aria-label="Account menu">
              <div className="account-menu-profile">
                <strong>Jordan devis</strong>
                <span>jordan@northstar.io</span>
              </div>
              <form action="/logout" method="post">
                <button className="account-menu-item" type="submit" role="menuitem">
                  <LogOut size={15} />
                  Log out
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

function MetricCard({ label, value, change, tone, icon: Icon, sparkline }: { label: string; value: string; change: string; tone: string; icon: LucideIcon; sparkline: string }) {
  return (
    <article className="metric-card">
      <div className="metric-top">
        <span className="metric-label">{label}</span>
        <span className={`metric-icon ${tone}`}><Icon size={17} /></span>
      </div>
      <div className="metric-value">{value}</div>
      <div className="metric-footer">
        <span className="trend-positive"><ArrowUp size={13} />{change}</span>
        <span className="metric-period">vs last month</span>
        <svg className="sparkline" viewBox="0 0 94 28" aria-hidden="true"><path d={sparkline} /></svg>
      </div>
    </article>
  )
}

function RevenueChart() {
  const bars = [37, 52, 43, 61, 48, 73, 56, 68, 51, 82, 63, 91]
  return (
    <section className="panel revenue-panel">
      <div className="panel-header">
        <div><h2>Revenue over time</h2><p>Track your business performance</p></div>
        <button className="select-button">Last 12 months <ChevronDown size={14} /></button>
      </div>
      <div className="chart-summary"><strong>$48,294</strong><span className="trend-positive"><ArrowUp size={13} />12.8%</span><small>vs. previous year</small></div>
      <div className="chart-area">
        <div className="chart-y-labels"><span>$50k</span><span>$40k</span><span>$30k</span><span>$20k</span><span>$10k</span></div>
        <div className="chart-grid">
          {[0, 1, 2, 3, 4].map((line) => <div className="grid-line" key={line} />)}
          <div className="chart-bars">
            {bars.map((height, index) => <div className="bar-column" key={index}><span className={index === 9 ? 'bar-highlight' : ''} style={{ height: `${height}%` }} /></div>)}
          </div>
          <div className="chart-x-labels">{['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month) => <span key={month}>{month}</span>)}</div>
          <div className="chart-tooltip"><strong>$8,492</strong><span>October</span></div>
        </div>
      </div>
    </section>
  )
}

function StatusBadge({ status }: { status: Customer['status'] }) {
  return <span className={`status-badge status-${status.toLowerCase()}`}><i />{status}</span>
}

function CustomersTable() {
  const [globalFilter, setGlobalFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('All status')
  const columns = useMemo<ColumnDef<Customer>[]>(() => [
    {
      id: 'customer',
      header: 'Customer',
      accessorFn: (row) => `${row.name} ${row.email}`,
      cell: ({ row }) => (
        <div className="customer-cell">
          <span className={`customer-avatar avatar-${row.original.color}`}>{row.original.initials}</span>
          <span><strong>{row.original.name}</strong><small>{row.original.email}</small></span>
        </div>
      ),
    },
    { accessorKey: 'company', header: 'Company', cell: ({ getValue }) => <span className="company-cell">{getValue<string>()}</span> },
    { accessorKey: 'plan', header: 'Plan', cell: ({ getValue }) => <span className="plan-tag">{getValue<string>()}</span> },
    { accessorKey: 'amount', header: 'Amount', cell: ({ getValue }) => <span className="amount-cell">${getValue<number>()}.00</span> },
    { accessorKey: 'status', header: 'Status', cell: ({ getValue }) => <StatusBadge status={getValue<Customer['status']>()} /> },
    {
      id: 'actions',
      header: '',
      enableSorting: false,
      cell: () => <button className="icon-button row-action" aria-label="More customer actions"><Ellipsis size={18} /></button>,
    },
  ], [])
  const filteredCustomers = useMemo(() => statusFilter === 'All status' ? customers : customers.filter((customer) => customer.status === statusFilter), [statusFilter])
  const table = useReactTable({
    data: filteredCustomers,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: 'includesString',
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 5 } },
  })

  return (
    <section className="panel customers-panel">
      <div className="panel-header customers-header">
        <div><h2>Recent customers</h2><p>A list of your recent customers and their details.</p></div>
        <button className="button button-outline export-button"><ArrowDown size={15} /> Export</button>
      </div>
      <div className="table-toolbar">
        <label className="table-search"><Search size={16} /><input value={globalFilter} onChange={(event) => setGlobalFilter(event.target.value)} placeholder="Search customers..." aria-label="Search customers" />{globalFilter && <button onClick={() => setGlobalFilter('')} aria-label="Clear search"><X size={14} /></button>}</label>
        <label className="filter-select"><Filter size={15} /><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status"><option>All status</option><option>Active</option><option>Pending</option><option>Churned</option></select><ChevronDown size={14} /></label>
        <button className="button button-outline filter-button"><SlidersHorizontal size={15} /><span>Filters</span></button>
      </div>
      <div className="table-scroll">
        <table className="data-table">
          <thead><tr>{table.getHeaderGroups().map((headerGroup) => headerGroup.headers.map((header) => (
            <th key={header.id}>
              {header.isPlaceholder ? null : header.column.getCanSort() ? (
                <button className="sort-button" onClick={header.column.getToggleSortingHandler()}>
                  {flexRender(header.column.columnDef.header, header.getContext())}
                  {header.column.getIsSorted() === 'asc' ? <ArrowUp size={13} /> : header.column.getIsSorted() === 'desc' ? <ArrowDown size={13} /> : <ArrowDownUp size={13} />}
                </button>
              ) : flexRender(header.column.columnDef.header, header.getContext())}
            </th>
          )))}</tr></thead>
          <tbody>
            {table.getRowModel().rows.length ? table.getRowModel().rows.map((row) => (
              <tr key={row.id}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>)}</tr>
            )) : <tr><td className="empty-cell" colSpan={columns.length}>No customers match your search.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="table-pagination">
        <span className="pagination-count">Showing <strong>{table.getRowModel().rows.length ? table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1 : 0}–{table.getState().pagination.pageIndex * table.getState().pagination.pageSize + table.getRowModel().rows.length}</strong> of <strong>{table.getFilteredRowModel().rows.length}</strong> results</span>
        <div className="pagination-controls">
          <button className="pagination-button" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} aria-label="Previous page"><ChevronLeft size={16} /><span>Previous</span></button>
          <span className="page-number">{table.getState().pagination.pageIndex + 1} <span>/</span> {Math.max(table.getPageCount(), 1)}</span>
          <button className="pagination-button" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} aria-label="Next page"><span>Next</span><ChevronRight size={16} /></button>
        </div>
      </div>
    </section>
  )
}

function FormShowcase() {
  const [saved, setSaved] = useState(false)
  const [notifications, setNotifications] = useState(true)
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2400)
  }
  return (
    <section className="panel form-panel">
      <div className="panel-header"><div><h2>Form elements</h2><p>Clean inputs for your settings and workflows.</p></div><button className="icon-button panel-more" aria-label="Form options"><Ellipsis size={18} /></button></div>
      <form className="showcase-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label className="field"><span>Full name <b>*</b></span><input required defaultValue="Jordan devis" placeholder="Enter your name" /></label>
          <label className="field"><span>Email address <b>*</b></span><input required type="email" defaultValue="jordan@northstar.io" placeholder="you@company.com" /></label>
        </div>
        <label className="field"><span>Company</span><div className="input-with-icon"><Users size={16} /><input defaultValue="Northstar Studio" placeholder="Your company" /></div></label>
        <div className="form-grid">
          <label className="field"><span>Role</span><div className="select-wrap"><select defaultValue="Product designer"><option>Product designer</option><option>Product manager</option><option>Engineer</option><option>Founder</option></select><ChevronDown size={15} /></div></label>
          <label className="field"><span>Start date</span><div className="input-with-icon input-trailing"><CalendarDays size={16} /><input type="date" defaultValue="2025-09-16" /></div></label>
        </div>
        <label className="field"><span>About</span><textarea rows={3} placeholder="A few words about you..." defaultValue="Building thoughtful products with a small, curious team." /></label>
        <div className="form-bottom">
          <label className="switch-row"><button type="button" className={`switch ${notifications ? 'switch-on' : ''}`} role="switch" aria-checked={notifications} onClick={() => setNotifications(!notifications)}><span /></button><span><strong>Email notifications</strong><small>Get updates about your workspace.</small></span></label>
          <button className="button button-primary save-button" type="submit">{saved ? <Check size={15} /> : <Plus size={15} />}{saved ? 'Saved!' : 'Save changes'}</button>
        </div>
      </form>
    </section>
  )
}

function RichTextEditor() {
  const editor = useEditor({
    extensions: [StarterKit.configure({ link: false }), Link.configure({ openOnClick: false })],
    content: '<p>We’re excited to share a few updates from the team. This month, we focused on making your workspace <strong>faster, clearer, and easier to use.</strong></p><p>Here’s what’s new:</p><ul><li>A refreshed analytics dashboard</li><li>Smarter team notifications</li><li>More ways to customize your workspace</li></ul><p>As always, we’d love to hear what you think.</p>',
    editorProps: { attributes: { 'aria-label': 'Announcement content', class: 'editor-content' } },
  })
  const addLink = () => {
    if (!editor) return
    const url = window.prompt('Enter a URL')
    if (url) editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }
  const controls = [
    { label: 'Bold', icon: Bold, action: () => editor?.chain().focus().toggleBold().run(), active: editor?.isActive('bold') },
    { label: 'Italic', icon: Italic, action: () => editor?.chain().focus().toggleItalic().run(), active: editor?.isActive('italic') },
    { label: 'Strikethrough', icon: Strikethrough, action: () => editor?.chain().focus().toggleStrike().run(), active: editor?.isActive('strike') },
    { label: 'Heading', icon: Heading2, action: () => editor?.chain().focus().toggleHeading({ level: 2 }).run(), active: editor?.isActive('heading', { level: 2 }) },
    { label: 'Bulleted list', icon: List, action: () => editor?.chain().focus().toggleBulletList().run(), active: editor?.isActive('bulletList') },
    { label: 'Numbered list', icon: ListOrdered, action: () => editor?.chain().focus().toggleOrderedList().run(), active: editor?.isActive('orderedList') },
  ]
  return (
    <section className="panel editor-panel">
      <div className="panel-header"><div><h2>Rich text editor</h2><p>Compose a product update with formatting.</p></div><button className="button button-outline preview-button"><ArrowLeft size={14} /> Preview</button></div>
      <div className="editor-meta"><span>Announcement</span><span className="draft-badge"><i />Draft</span></div>
      <input className="editor-title" aria-label="Announcement title" defaultValue="What’s new at Northstar" />
      <div className="editor-toolbar" role="toolbar" aria-label="Text formatting">
        <button className="editor-tool" aria-label="Paragraph style" title="Paragraph" onClick={() => editor?.chain().focus().setParagraph().run()}><AlignLeft size={16} /><ChevronDown size={12} /></button>
        <span className="toolbar-divider" />
        {controls.map(({ label, icon: Icon, action, active }) => <button key={label} className={`editor-tool ${active ? 'editor-tool-active' : ''}`} aria-label={label} title={label} onClick={action}><Icon size={16} /></button>)}
        <span className="toolbar-divider" />
        <button className="editor-tool" aria-label="Add link" title="Add link" onClick={addLink}><LinkIcon size={16} /></button>
      </div>
      <EditorContent editor={editor} />
      <div className="editor-footer"><span><Sparkles size={14} /> Make your writing shine</span><span>{editor?.getText().length ?? 0} characters</span></div>
    </section>
  )
}

function App() {
  const [mobileOpen, setMobileOpen] = useState(false)
  return (
    <div className="admin-app app-shell" style={{ fontSize: '20.16px' }}>
      <Head title="Northstar Admin" />
      <Sidebar mobileOpen={mobileOpen} closeMobile={() => setMobileOpen(false)} />
      <main className="main-area">
        <Topbar onMenu={() => setMobileOpen(true)} />
        <div className="page-content">
          <div className="page-heading">
            <div><div className="eyebrow"><span className="eyebrow-dot" />MONDAY, SEPTEMBER 16, 2025</div><h1>Good morning, Jordan <span>✦</span></h1><p>Here’s what’s happening with your workspace today.</p></div>
            <button className="button button-primary"><Plus size={16} /> Create new</button>
          </div>
          <div className="metrics-grid">
            <MetricCard label="Total revenue" value="$48,294" change="12.8%" tone="purple" icon={CreditCard} sparkline="M2 22 C13 19 13 23 23 15 S37 20 47 12 59 17 70 8 81 13 92 3" />
            <MetricCard label="Active customers" value="2,420" change="8.2%" tone="green" icon={Users} sparkline="M2 20 C12 22 17 11 27 16 S40 19 49 9 59 15 69 11 80 7 92 3" />
            <MetricCard label="New sign ups" value="186" change="4.6%" tone="orange" icon={Sparkles} sparkline="M2 19 C12 20 15 16 24 18 S38 8 47 14 60 17 68 8 81 12 92 3" />
            <MetricCard label="Conversion rate" value="3.24%" change="1.2%" tone="blue" icon={Activity} sparkline="M2 22 C12 15 17 20 26 13 S39 16 48 10 60 17 70 9 81 13 92 3" />
          </div>
          <div className="dashboard-grid"><RevenueChart /><section className="panel activity-panel">
            <div className="panel-header"><div><h2>Recent activity</h2><p>What’s happening around you</p></div><button className="icon-button panel-more" aria-label="Activity options"><Ellipsis size={18} /></button></div>
            <div className="activity-list">
              <div className="activity-item"><span className="activity-icon activity-purple"><Users size={15} /></span><div><p><strong>Olivia Rhye</strong> joined the workspace</p><small>10 minutes ago</small></div></div>
              <div className="activity-item"><span className="activity-icon activity-blue"><FileText size={15} /></span><div><p><strong>Phoenix Baker</strong> shared a new document</p><small>1 hour ago</small></div></div>
              <div className="activity-item"><span className="activity-icon activity-orange"><CreditCard size={15} /></span><div><p><strong>Lana Steiner</strong> upgraded to Pro</p><small>3 hours ago</small></div></div>
              <div className="activity-item"><span className="activity-icon activity-green"><ShieldCheck size={15} /></span><div><p>Your weekly report is ready</p><small>Yesterday at 4:32 PM</small></div></div>
            </div>
            <button className="activity-link">View all activity <ArrowRight size={14} /></button>
          </section></div>
          <CustomersTable />
          <div className="showcase-grid"><FormShowcase /><RichTextEditor /></div>
          <footer className="page-footer"><span>© 2025 Northstar Studio</span><div><a href="#support">Support</a><a href="#privacy">Privacy</a><a href="#status"><span className="online-dot" />All systems operational</a></div></footer>
        </div>
      </main>
    </div>
  )
}

export default App
