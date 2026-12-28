import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Undo2,
} from 'lucide-react'

type RichTextEditorProps = {
  value: string
  onChange: (html: string) => void
  labelledBy: string
  invalid?: boolean
}

export default function RichTextEditor({ value, onChange, labelledBy, invalid = false }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false } })],
    content: value,
    // An empty editor still holds "<p></p>", so report it as blank for validation.
    onUpdate: ({ editor }) => onChange(editor.getText().trim() ? editor.getHTML() : ''),
    // Keeps the toolbar's active buttons in step with the cursor.
    shouldRerenderOnTransaction: true,
    editorProps: {
      attributes: { class: 'editor-content', role: 'textbox', 'aria-multiline': 'true', 'aria-labelledby': labelledBy },
    },
  })

  if (!editor) return null

  const editLink = () => {
    const url = window.prompt('Enter a URL (leave empty to remove the link)', editor.getAttributes('link').href ?? '')
    if (url === null) return
    const chain = editor.chain().focus().extendMarkRange('link')
    if (url.trim()) chain.setLink({ href: url.trim() }).run()
    else chain.unsetLink().run()
  }

  const groups = [
    [
      { label: 'Bold', icon: Bold, active: editor.isActive('bold'), action: () => editor.chain().focus().toggleBold().run() },
      { label: 'Italic', icon: Italic, active: editor.isActive('italic'), action: () => editor.chain().focus().toggleItalic().run() },
      { label: 'Strikethrough', icon: Strikethrough, active: editor.isActive('strike'), action: () => editor.chain().focus().toggleStrike().run() },
      { label: 'Link', icon: LinkIcon, active: editor.isActive('link'), action: editLink },
    ],
    [
      { label: 'Heading', icon: Heading2, active: editor.isActive('heading', { level: 2 }), action: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
      { label: 'Subheading', icon: Heading3, active: editor.isActive('heading', { level: 3 }), action: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
      { label: 'Bulleted list', icon: List, active: editor.isActive('bulletList'), action: () => editor.chain().focus().toggleBulletList().run() },
      { label: 'Numbered list', icon: ListOrdered, active: editor.isActive('orderedList'), action: () => editor.chain().focus().toggleOrderedList().run() },
      { label: 'Quote', icon: Quote, active: editor.isActive('blockquote'), action: () => editor.chain().focus().toggleBlockquote().run() },
    ],
    [
      { label: 'Undo', icon: Undo2, disabled: !editor.can().undo(), action: () => editor.chain().focus().undo().run() },
      { label: 'Redo', icon: Redo2, disabled: !editor.can().redo(), action: () => editor.chain().focus().redo().run() },
    ],
  ]

  return (
    <div className={`rich-text-editor ${invalid ? 'rich-text-editor-invalid' : ''}`}>
      <div className="editor-toolbar" role="toolbar" aria-label="Text formatting">
        {groups.map((group, index) => (
          <div className="editor-tool-group" key={index}>
            {group.map(({ label, icon: Icon, action, ...state }) => {
              const active = 'active' in state ? state.active : undefined
              return (
                <button
                  key={label}
                  className={`editor-tool ${active ? 'editor-tool-active' : ''}`}
                  type="button"
                  aria-label={label}
                  aria-pressed={active}
                  title={label}
                  disabled={'disabled' in state ? state.disabled : false}
                  // Keep the cursor in the editor while using the toolbar.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={action}
                >
                  <Icon size={16} />
                </button>
              )
            })}
          </div>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}
